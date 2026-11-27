<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\OpenAuth;

use Heptacom\AdminOpenAuth\KskHeptacomAdminOpenAuth;
use League\OAuth2\Server\AuthorizationServer as LeagueAuthorizationServer;
use League\OAuth2\Server\Grant\GrantTypeInterface;
use League\OAuth2\Server\Grant\RefreshTokenGrant;
use League\OAuth2\Server\RequestTypes\AuthorizationRequest;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Shopware\Core\System\SystemConfig\SystemConfigService;

class AuthorizationServer extends LeagueAuthorizationServer
{
    private LeagueAuthorizationServer $decorated;

    private SystemConfigService $systemConfigService;

    private SsoSessionTracker $ssoSessionTracker;

    public function setDecorated(LeagueAuthorizationServer $decorated): void
    {
        $this->decorated = $decorated;
    }

    public function setSystemConfigService(SystemConfigService $systemConfigService): void
    {
        $this->systemConfigService = $systemConfigService;
    }

    public function setSsoSessionTracker(SsoSessionTracker $ssoSessionTracker): void
    {
        $this->ssoSessionTracker = $ssoSessionTracker;
    }

    public function enableGrantType(GrantTypeInterface $grantType, ?\DateInterval $accessTokenTTL = null): void
    {
        if ($this->systemConfigService->getBool(KskHeptacomAdminOpenAuth::CONFIG_DENY_PASSWORD_LOGIN) && $grantType->getIdentifier() === 'password') {
            return;
        }

        if ($grantType instanceof RefreshTokenGrant) {
            $grantType->setRefreshTokenRepository($this->ssoSessionTracker->createRefreshTokenRepository(false));
        }

        $this->decorated->enableGrantType($grantType, $accessTokenTTL);
    }

    public function validateAuthorizationRequest(ServerRequestInterface $request)
    {
        return $this->decorated->validateAuthorizationRequest($request);
    }

    public function completeAuthorizationRequest(AuthorizationRequest $authRequest, ResponseInterface $response)
    {
        return $this->decorated->completeAuthorizationRequest($authRequest, $response);
    }

    public function respondToAccessTokenRequest(ServerRequestInterface $request, ResponseInterface $response)
    {
        return $this->decorated->respondToAccessTokenRequest($request, $response);
    }

    public function setDefaultScope($defaultScope): void
    {
        $this->decorated->setDefaultScope($defaultScope);
    }

    public function revokeRefreshTokens(bool $revokeRefreshTokens): void
    {
        $this->decorated->revokeRefreshTokens($revokeRefreshTokens);
    }

    protected function getResponseType()
    {
        return $this->decorated->getResponseType();
    }
}
