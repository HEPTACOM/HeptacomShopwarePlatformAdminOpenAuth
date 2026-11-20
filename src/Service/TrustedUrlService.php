<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service;

use Heptacom\AdminOpenAuth\KskHeptacomAdminOpenAuth;
use Shopware\Core\System\SystemConfig\SystemConfigService;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Routing\RequestContext;
use Symfony\Component\Routing\RouterInterface;

class TrustedUrlService
{
    public function __construct(
        private readonly SystemConfigService $systemConfigService,
        private readonly RouterInterface $router,
        private readonly RequestStack $requestStack,
        private readonly string $appUrl,
    ) {
    }

    /**
     * @param array<string, mixed> $parameters
     */
    public function generateUrl(string $route, array $parameters = []): string
    {
        return $this->generateWithBase($this->getUserBaseUrl(), $route, $parameters);
    }

    /**
     * @param array<string, mixed> $parameters
     */
    public function generateIdpUrl(string $route, array $parameters = []): string
    {
        return $this->generateWithBase($this->getBaseUrl(), $route, $parameters);
    }

    /**
     * @param array<string, mixed> $parameters
     */
    private function generateWithBase(string $baseUrl, string $route, array $parameters): string
    {
        $requestContext = $this->router->getContext();
        $baseContext = RequestContext::fromUri($baseUrl);

        $modifiedContext = clone $requestContext;
        $modifiedContext->setHost($baseContext->getHost());
        $modifiedContext->setScheme($baseContext->getScheme());

        if ($modifiedContext->isSecure()) {
            $modifiedContext->setHttpsPort($baseContext->getHttpsPort());
        } else {
            $modifiedContext->setHttpPort($baseContext->getHttpPort());
        }

        $this->router->setContext($modifiedContext);

        try {
            return $this->router->generate($route, $parameters, UrlGeneratorInterface::ABSOLUTE_URL);
        } finally {
            $this->router->setContext($requestContext);
        }
    }

    public function getBaseUrl(): string
    {
        return $this->getUserBaseUrl();
    }

    public function getUserBaseUrl(): string
    {
        try {
            $requestUrl = $this->requestStack->getMainRequest()?->getUriForPath('/');
        } catch (\Throwable) {
            $requestUrl = null;
        }

        if ($requestUrl !== null && $this->isTrustedUrl($requestUrl)) {
            return $requestUrl;
        }

        return $this->appUrl;
    }

    public function isTrustedUrl(?string $url): bool
    {
        $parts = \parse_url($url ?? '');

        if (!\is_array($parts)
            || !\in_array(\strtolower($parts['scheme'] ?? ''), ['http', 'https'], true)
            || !\is_string($parts['host'] ?? null)
        ) {
            return false;
        }

        $host = \strtolower($parts['host']);
        $port = $parts['port'] ?? (\strtolower($parts['scheme']) === 'https' ? 443 : 80);

        foreach ($this->getTrustedHosts() as $trusted) {
            if ($trusted['host'] === $host && \in_array($port, $trusted['ports'], true)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Entries with an explicit port only match that port, entries without a port match the default ports 80 and 443.
     *
     * @return list<array{host: string, ports: list<int>}>
     */
    private function getTrustedHosts(): array
    {
        $entries = [
            $this->appUrl,
            ...\preg_split(
                '/[\s,]+/',
                $this->systemConfigService->getString(KskHeptacomAdminOpenAuth::CONFIG_ADDITIONAL_ALLOWED_HOSTS),
                -1,
                \PREG_SPLIT_NO_EMPTY
            ),
        ];

        $hosts = [];

        foreach ($entries as $entry) {
            $parts = \parse_url(\str_contains($entry, '://') ? $entry : 'https://' . $entry);

            if (!\is_array($parts) || !\is_string($parts['host'] ?? null) || $parts['host'] === '') {
                continue;
            }

            $port = $parts['port'] ?? null;

            $hosts[] = [
                'host' => \strtolower($parts['host']),
                'ports' => $port === null ? [80, 443] : [$port],
            ];
        }

        return $hosts;
    }
}
