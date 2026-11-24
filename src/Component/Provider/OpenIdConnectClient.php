<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\Provider;

use Heptacom\AdminOpenAuth\Component\OpenIdConnect\OpenIdConnectService;
use Heptacom\AdminOpenAuth\Contract\Client\ClientContract;
use Heptacom\AdminOpenAuth\Contract\Client\RefreshTokenContract;
use Heptacom\AdminOpenAuth\Contract\Client\RequestHostRestrictionContract;
use Heptacom\AdminOpenAuth\Contract\Client\StandaloneClientContract;
use Heptacom\AdminOpenAuth\Contract\RedirectBehaviour;
use Heptacom\AdminOpenAuth\Contract\TokenPair;
use Heptacom\AdminOpenAuth\Contract\User;
use Heptacom\AdminOpenAuth\Service\TokenPairFactoryContract;
use Psr\Http\Message\RequestInterface;

final class OpenIdConnectClient extends ClientContract implements StandaloneClientContract, RefreshTokenContract, RequestHostRestrictionContract
{
    public function __construct(
        private readonly TokenPairFactoryContract $tokenPairFactory,
        private readonly OpenIdConnectService $openIdConnectService,
        private readonly array $additionalAllowedRequestHosts = [],
    ) {
    }

    public function getLoginUrl(?string $state, RedirectBehaviour $behaviour): string
    {
        $state ??= '';
        $params = [];

        if (\is_string($behaviour->redirectUri)) {
            $params['redirect_uri'] = $behaviour->redirectUri;
        }

        if ($state !== '') {
            $params[$behaviour->stateKey] = $state;
        }

        return $this->getInnerClient()->getAuthorizationUrl($params);
    }

    public function refreshToken(string $refreshToken): TokenPair
    {
        return $this->tokenPairFactory->fromOpenIdConnectToken($this->getInnerClient()->getAccessToken('refresh_token', [
            'refresh_token' => $refreshToken,
        ]));
    }

    public function getClientToken(?array $scopes = null): TokenPair
    {
        $additionalParams = [];

        $scopes ??= $this->getInnerClient()->getConfig()->getScopes();
        if ($scopes !== null && $scopes !== []) {
            $additionalParams['scope'] = \implode(' ', $scopes);
        }

        $oauthToken = $this->getInnerClient()->getAccessToken('client_credentials', $additionalParams);

        return $this->tokenPairFactory->fromOpenIdConnectToken($oauthToken);
    }

    public function getUser(string $state, string $code, RedirectBehaviour $behaviour): User
    {
        $options = [$behaviour->codeKey => $code];

        if (\is_string($behaviour->redirectUri)) {
            $options['redirect_uri'] = $behaviour->redirectUri;
        }

        $token = $this->getInnerClient()->getAccessToken('authorization_code', $options);
        $user = $this->getInnerClient()->getUserInfo($token);

        $name = $user->getName() ?? \sprintf('%s %s', $user->getGivenName() ?? '', $user->getFamilyName() ?? '');
        if (empty(\trim($name))) {
            $name = $user->getNickname() ?? $user->getPreferredUsername() ?? $user->getEmail();
        }

        $result = new User();
        $result->primaryKey = $user->getSub();
        $result->tokenPair = $this->tokenPairFactory->fromOpenIdConnectToken($token);
        $result->firstName = $user->getGivenName() ?? '';
        $result->lastName = $user->getFamilyName() ?? '';
        $result->displayName = $name;

        if ($this->openIdConnectService->getConfig()->isFetchPicture()) {
            $pictureHost = \parse_url((string) $user->getPicture(), \PHP_URL_HOST);

            if (\is_string($pictureHost) && \in_array(\mb_strtolower($pictureHost), \array_map('mb_strtolower', $this->getAllowedRequestHosts()), true)) {
                $result->picture = $this->getInnerClient()->getUserPicture($user->getPicture(), $token);
            }
        }

        $result->primaryEmail = $user->getEmail() ?? '';
        $result->emails = \array_filter([$user->getEmail()]);
        $result->emailVerified = $this->getEmailVerified($user->getEmailVerified(), $user->getEmail(), $token->getIdTokenPayload());
        $result->timezone = $user->getZoneinfo();

        if ($user->getLocale() !== null) {
            $result->locale = \str_replace('_', '-', $user->getLocale());
        }

        $result->addArrayExtension('oidcData', [
            'idTokenPayload' => $token->getIdTokenPayload(),
        ]);

        return $result;
    }

    public function authorizeRequest(RequestInterface $request, TokenPair $token): RequestInterface
    {
        return $request->withAddedHeader('Authorization', 'Bearer ' . $token->accessToken);
    }

    public function getAllowedRequestHosts(): array
    {
        $config = $this->openIdConnectService->getConfig();
        $hosts = $this->additionalAllowedRequestHosts;

        foreach ([
            $config->getIssuer(),
            $config->getDiscoveryDocumentUrl(),
            $config->getAuthorizationEndpoint(),
            $config->getTokenEndpoint(),
            $config->getUserinfoEndpoint(),
        ] as $url) {
            $host = \parse_url((string) $url, \PHP_URL_HOST);

            if (\is_string($host) && $host !== '') {
                $hosts[] = $host;
            }
        }

        return \array_values(\array_unique($hosts));
    }

    public function getInnerClient(): OpenIdConnectService
    {
        return $this->openIdConnectService;
    }

    private function getEmailVerified(?bool $userInfoVerified, ?string $email, ?array $idTokenPayload): ?bool
    {
        if ($userInfoVerified !== null) {
            return $userInfoVerified;
        }

        $idTokenVerified = $idTokenPayload['email_verified'] ?? null;

        if (!\is_bool($idTokenVerified) || ($idTokenPayload['email'] ?? null) !== $email) {
            return null;
        }

        return $idTokenVerified;
    }
}
