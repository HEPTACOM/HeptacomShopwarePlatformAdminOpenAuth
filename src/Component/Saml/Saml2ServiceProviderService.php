<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\Saml;

use GuzzleHttp\Psr7\Request;
use GuzzleHttp\Psr7\Uri;
use OneLogin\Saml2\Auth;
use OneLogin\Saml2\AuthnRequest;
use OneLogin\Saml2\Constants;
use OneLogin\Saml2\Error as OneLoginSaml2Error;
use OneLogin\Saml2\Settings;
use OneLogin\Saml2\Utils;
use Psr\Cache\CacheItemPoolInterface;
use Psr\Http\Client\ClientExceptionInterface;
use Psr\Http\Client\ClientInterface;
use Psr\Log\LoggerInterface;

class Saml2ServiceProviderService
{
    public const ID_PREFIX = 'saml2_provider_';
    private const METADATA_CACHE_TTL = 900;
    private const REPLAY_CACHE_MIN_TTL = 780;
    private const REPLAY_CACHE_MAX_TTL = 86400;

    /**
     * @var array{request: array, get: array, post: array}|null
     */
    private static ?array $superGlobals = null;

    private Saml2ServiceProviderConfiguration $config;

    public function __construct(
        private readonly ClientInterface $samlHttpClient,
        private readonly LoggerInterface $logger,
        private readonly CacheItemPoolInterface $cache
    ) {
        $this->config = new Saml2ServiceProviderConfiguration();
    }

    public function createWithConfig(Saml2ServiceProviderConfiguration $config): self
    {
        $service = clone $this;
        $service->setConfig($config);

        return $service;
    }

    public function discoverIdpMetadata(): bool
    {
        $idpMetadataXmlUrl = $this->config->getIdentityProviderMetadataUrl();

        if ($idpMetadataXmlUrl === '' || $this->config->getIdentityProviderMetadataXml() !== '') {
            return true;
        }

        $cacheKey = \sprintf(
            'heptacom-admin-open-auth_metadata_%s',
            \md5($idpMetadataXmlUrl),
        );
        $cachedMetadata = $this->cache->getItem($cacheKey);

        if (!$cachedMetadata->isHit()) {
            try {
                $uri = new Uri($idpMetadataXmlUrl);

                $request = Saml2RequestHelper::prepareRequest(new Request('GET', $uri));
                $response = $this->samlHttpClient->sendRequest($request);

                Saml2RequestHelper::verifyRequestSuccess($request, $response);

                $cachedMetadata->set((string) $response->getBody());

                $cachedMetadata->expiresAfter(self::METADATA_CACHE_TTL);
                $this->cache->save($cachedMetadata);
            } catch (ClientExceptionInterface $e) {
                $message = \sprintf(
                    'Could not discover SAML metadata from %s. %s',
                    $idpMetadataXmlUrl,
                    $e->getMessage()
                );
                $this->logger->warning($message, ['exception' => $e]);

                return false;
            }
        }

        $this->config->setIdentityProviderMetadataXml((string) $cachedMetadata->get());

        return true;
    }

    /**
     * @return string|null The URL the user should be redirected to
     *
     * @throws Saml2Exception
     */
    public function getAuthnRequestRedirectUri(?string $relayState): string
    {
        try {
            $parameters = [];

            $settings = $this->getSaml2Settings();
            $auth = new Auth($this->config->getOneLoginSettings());
            $authnRequest = new AuthnRequest($settings);

            // replace request id
            $samlRequest = $this->decodeRequest($authnRequest->getRequest());

            if ($relayState !== null) {
                $samlRequest = \preg_replace('/ID="[^"]+"/', 'ID="' . self::ID_PREFIX . $relayState . '"', $samlRequest, 1);
            }
            $samlRequest = $this->encodeRequest($samlRequest);

            $parameters['SAMLRequest'] = $samlRequest;
            $parameters['RelayState'] = $relayState;

            $security = $settings->getSecurityData();
            if (isset($security['authnRequestsSigned']) && $security['authnRequestsSigned']) {
                $signature = $auth->buildRequestSignature($samlRequest, $relayState, $security['signatureAlgorithm']);
                $parameters['SigAlg'] = $security['signatureAlgorithm'];
                $parameters['Signature'] = $signature;
            }

            $uri = new Uri((string) $settings->getIdPSSOUrl());
            $uri = $uri->withQuery(\http_build_query($parameters));

            return (string) $uri;
        } catch (\Exception $e) {
            $message = 'Could not build redirect URL';

            if ($e instanceof Saml2Exception) {
                $message .= ': ' . $e->getMessage();
            }

            $this->logger->error($message, ['exception' => $e]);

            throw new Saml2Exception($message);
        }
    }

    /**
     * Creates the SAML Service Provider Metadata XML.
     *
     * @throws Saml2Exception
     */
    public function getServiceProviderMetadata(): string
    {
        try {
            $settings = $this->getSaml2Settings();
            $metadata = $settings->getSPMetadata();
            $errors = $settings->validateMetadata($metadata);

            if (\count($errors) > 0) {
                $errorMessage = \sprintf('Invalid SP metadata: %s', \implode(', ', $errors));

                throw new OneLoginSaml2Error($errorMessage, OneLoginSaml2Error::METADATA_SP_INVALID);
            }

            return $metadata;
        } catch (\Exception $e) {
            $message = 'Could not retrieve SP metadata';
            $this->logger->critical($message . ': ' . $e->getMessage(), ['exception' => $e]);

            throw new Saml2Exception($message, $e);
        }
    }

    /**
     * Parse and verify incoming SAMLResponse.
     *
     * @throws Saml2Exception
     */
    public function validateLoginConfirmData(string $samlResponse, string $relayState): Auth
    {
        $this->prepareSuperGlobals($samlResponse, $relayState);
        $responseException = null;

        try {
            $this->pinSelfUrlToAssertionUrl();
            $auth = new Auth($this->config->getOneLoginSettings());
            $auth->processResponse(self::ID_PREFIX . $relayState);
            $errors = $auth->getErrors();

            if (\count($errors) > 0) {
                // the error list only names the failed checks, the underlying cause is kept separately
                $responseException = $auth->getLastErrorException();

                throw new OneLoginSaml2Error('Invalid response: ' . \implode(', ', $errors));
            }

            $this->rejectReplay($auth);
            $this->assertAuthnContext($auth);

            return $auth;
        } catch (\Exception $e) {
            $message = \sprintf('Could not verify SAMLResponse: %s', $e->getMessage());
            $this->logger->error($message, [
                'exception' => $responseException ?? $e,
                'responseError' => $responseException?->getMessage(),
            ]);

            throw new Saml2Exception($message, $e);
        } finally {
            Utils::setBaseURL('');
            $this->restoreSuperGlobals();
        }
    }

    public function getConfig(): Saml2ServiceProviderConfiguration
    {
        return $this->config;
    }

    public function setConfig(Saml2ServiceProviderConfiguration $config): void
    {
        $this->config = $config;
    }

    /**
     * @throws OneLoginSaml2Error
     */
    protected function rejectReplay(Auth $auth): void
    {
        /** @var string|null $assertionId */
        $assertionId = $auth->getLastAssertionId();

        if (!\is_string($assertionId) || $assertionId === '') {
            throw new OneLoginSaml2Error('Invalid response: assertion has no ID');
        }

        // php-saml accepts the assertion until NotOnOrAfter plus its clock drift, the entry has to outlive that window
        /** @var int|null $notOnOrAfter */
        $notOnOrAfter = $auth->getLastAssertionNotOnOrAfter();
        $ttl = $notOnOrAfter === null
            ? self::REPLAY_CACHE_MAX_TTL
            : $notOnOrAfter - \time() + Constants::ALLOWED_CLOCK_DRIFT;

        if ($ttl > self::REPLAY_CACHE_MAX_TTL) {
            throw new OneLoginSaml2Error('Invalid response: assertion is valid for too long');
        }

        $ttl = \max(self::REPLAY_CACHE_MIN_TTL, $ttl);

        $item = $this->cache->getItem(\sprintf(
            'heptacom-admin-open-auth_saml_assertion_%s',
            \hash('sha256', $this->config->getServiceProviderEntityId() . '|' . $assertionId)
        ));

        if ($item->isHit()) {
            throw new OneLoginSaml2Error('Invalid response: assertion was already used');
        }

        $item->set(true);
        $item->expiresAfter($ttl);

        if (!$this->cache->save($item)) {
            throw new OneLoginSaml2Error('Invalid response: assertion could not be marked as used');
        }
    }

    /**
     * @throws OneLoginSaml2Error
     */
    protected function assertAuthnContext(Auth $auth): void
    {
        $requested = \array_values(\array_filter(
            $this->config->getRequestedAuthnContext(),
            static fn (mixed $context): bool => \is_string($context) && $context !== ''
        ));

        if ($requested === []) {
            return;
        }

        $responseXml = $auth->getLastResponseXML();

        if (!\is_string($responseXml) || $responseXml === '') {
            throw new OneLoginSaml2Error('Invalid response: authentication context could not be determined');
        }

        $document = new \DOMDocument();

        if (!$document->loadXML($responseXml, \LIBXML_NONET)) {
            throw new OneLoginSaml2Error('Invalid response: authentication context could not be determined');
        }

        $xpath = new \DOMXPath($document);
        $xpath->registerNamespace('samlp', 'urn:oasis:names:tc:SAML:2.0:protocol');
        $xpath->registerNamespace('saml', 'urn:oasis:names:tc:SAML:2.0:assertion');

        $statements = $xpath->query('/samlp:Response/saml:Assertion/saml:AuthnStatement');

        if ($statements === false || $statements->length === 0) {
            throw new OneLoginSaml2Error('Invalid response: missing authentication statement');
        }

        foreach ($statements as $statement) {
            $classRefs = $xpath->query('./saml:AuthnContext/saml:AuthnContextClassRef', $statement);
            $classRef = $classRefs !== false && $classRefs->length === 1 ? \trim((string) $classRefs->item(0)?->textContent) : '';

            if (!\in_array($classRef, $requested, true)) {
                throw new OneLoginSaml2Error(\sprintf(
                    'Invalid response: authentication context "%s" does not match the requested ones (%s)',
                    $classRef,
                    \implode(', ', $requested)
                ));
            }
        }
    }

    protected function getSaml2Settings(): Settings
    {
        try {
            return new Settings($this->config->getOneLoginSettings(), true);
        } catch (\Exception $e) {
            $message = \sprintf('Could not retrieve SAML settings: %s', $e->getMessage());
            $this->logger->critical($message, ['exception' => $e]);

            throw new Saml2Exception($message, $e);
        }
    }

    protected function decodeRequest(string $payload): string
    {
        $encodedPayload = \base64_decode($payload, true);

        $inflatedPayload = \gzinflate($encodedPayload);

        return !$inflatedPayload ? $encodedPayload : $inflatedPayload;
    }

    protected function encodeRequest(string $payload): string
    {
        if ($this->getSaml2Settings()->shouldCompressRequests()) {
            $payload = \gzdeflate($payload);
        }

        return \base64_encode($payload);
    }

    /**
     * SAML library relies on super globals, so we need to set them.
     *
     * @throws \Exception if super globals are already set
     */
    protected function prepareSuperGlobals(string $samlResponse, string $relayState): void
    {
        if (self::$superGlobals !== null) {
            throw new \Exception('Super globals are already set. You cannot declare them multiple times.');
        }

        self::$superGlobals = [
            'request' => $_REQUEST,
            'get' => $_GET,
            'post' => $_POST,
        ];

        $_GET = [];
        $_POST = [
            'SAMLResponse' => $samlResponse,
            'RelayState' => $relayState,
        ];

        $_REQUEST = [...$_GET, ...$_POST];
    }

    /**
     * Destination and Recipient are compared with the URL php-saml derives from the request, so it must not follow the Host header.
     */
    protected function pinSelfUrlToAssertionUrl(): void
    {
        $assertionUrl = \parse_url($this->config->getServiceProviderAssertionUrl());

        if (!\is_array($assertionUrl) || !isset($assertionUrl['scheme'], $assertionUrl['host'])) {
            throw new Saml2Exception('Service provider assertion URL is invalid');
        }

        $https = \strtolower($assertionUrl['scheme']) === 'https';

        Utils::setSelfProtocol($https ? 'https' : 'http');
        Utils::setSelfHost($assertionUrl['host']);
        Utils::setSelfPort((int) ($assertionUrl['port'] ?? ($https ? 443 : 80)));
    }

    /**
     * When we are done with super globals, we want to reset them to their original contents.
     */
    protected function restoreSuperGlobals(): void
    {
        if (self::$superGlobals === null) {
            return;
        }

        $_REQUEST = self::$superGlobals['request'];
        $_GET = self::$superGlobals['get'];
        $_POST = self::$superGlobals['post'];

        self::$superGlobals = null;
    }
}
