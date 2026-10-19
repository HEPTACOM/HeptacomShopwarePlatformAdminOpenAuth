<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\OpenAuth;

use Heptacom\AdminOpenAuth\Contract\LoginInterface;
use Heptacom\AdminOpenAuth\Database\LoginEntity;
use Heptacom\AdminOpenAuth\Service\LoginBrowserBinding;
use League\OAuth2\Server\Entities\ClientEntityInterface;
use League\OAuth2\Server\Entities\UserEntityInterface;
use League\OAuth2\Server\Exception\OAuthServerException;
use League\OAuth2\Server\Grant\PasswordGrant;
use League\OAuth2\Server\Repositories\RefreshTokenRepositoryInterface;
use League\OAuth2\Server\Repositories\UserRepositoryInterface;
use League\OAuth2\Server\RequestEvent;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Log\LoggerInterface;
use Shopware\Core\Framework\Api\OAuth\User\User;
use Shopware\Core\Framework\Context;

final class OneTimeTokenGrant extends PasswordGrant
{
    /**
     * Error code of the token response, when the one-time token is redeemed in a different browser than the one that started the login.
     */
    public const ERROR_CODE_DIFFERENT_BROWSER = 1795629378;

    /**
     * Error code of the token response, when the one-time token is redeemed on a different host than the one that started the login.
     *
     * Returns the origin of the host that started the login (scheme, host and port) as error detail.
     */
    public const ERROR_CODE_DIFFERENT_HOST = 1795701277;

    public function __construct(
        UserRepositoryInterface $userRepository,
        RefreshTokenRepositoryInterface $refreshTokenRepository,
        private readonly LoginInterface $login,
        private readonly LoginBrowserBinding $loginBrowserBinding,
        private readonly LoggerInterface $logger,
    ) {
        parent::__construct($userRepository, $refreshTokenRepository);
    }

    public function getIdentifier()
    {
        return 'heptacom_admin_open_auth_one_time_token';
    }

    protected function validateUser(ServerRequestInterface $request, ClientEntityInterface $client)
    {
        $otp = $this->getRequestParameter('one_time_token', $request);

        if (empty($otp)) {
            throw OAuthServerException::invalidRequest('one_time_token');
        }

        $loginState = $this->login->pop($otp, Context::createDefaultContext());

        if (
            !$loginState instanceof LoginEntity
            || !\in_array($loginState->type, ['login', 'confirm'], true)
            || $loginState->completedAt === null
            || $loginState->userId === null
            || ($loginState->expectedUserId !== null && $loginState->expectedUserId !== $loginState->userId)
        ) {
            throw OAuthServerException::invalidRequest('one_time_token', 'Expired');
        }

        // Shopware rejects an inactive user on every API request, so a token would only leave the administration blank
        if ($loginState->user?->getActive() !== true) {
            throw OAuthServerException::invalidCredentials();
        }

        $this->verifyHost($request, $loginState);

        $bindingSecret = $request->getCookieParams()[LoginBrowserBinding::COOKIE_NAME] ?? null;

        if (!$this->loginBrowserBinding->verify($loginState->browserBindingHash, $bindingSecret)) {
            throw new OAuthServerException('The login was started in a different browser', self::ERROR_CODE_DIFFERENT_BROWSER, 'invalid_request', 400, 'Restart the login in this browser');
        }

        $scopes = \explode(self::SCOPE_DELIMITER_STRING, (string) $this->getRequestParameter('scope', $request, ''));

        if ($loginState->type !== 'confirm' && \in_array('user-verified', $scopes, true)) {
            throw OAuthServerException::invalidScope('user-verified');
        }

        $user = new User($loginState->userId);

        if (!$user instanceof UserEntityInterface) {
            $this->getEmitter()->emit(new RequestEvent(RequestEvent::USER_AUTHENTICATION_FAILED, $request));

            throw OAuthServerException::invalidCredentials();
        }

        return $user;
    }

    /**
     * Rejects a one-time token that is redeemed on a different host than the one that started the login, as the browser binding cookie never reaches that host.
     *
     * Throws an {@see OAuthServerException} with {@see self::ERROR_CODE_DIFFERENT_HOST} and the origin of the starting host as hint.
     * Side effect: logs a warning with both hosts.
     */
    private function verifyHost(ServerRequestInterface $request, LoginEntity $loginState): void
    {
        $originUrl = $loginState->payload['originUrl'] ?? null;

        if (!\is_string($originUrl)) {
            return;
        }

        $originUrlParts = \parse_url($originUrl);
        $originHost = \is_array($originUrlParts) ? ($originUrlParts['host'] ?? '') : '';
        $requestHost = $request->getUri()->getHost();

        if ($originHost === '' || \strcasecmp($originHost, $requestHost) === 0) {
            return;
        }

        $origin = ($originUrlParts['scheme'] ?? 'https') . '://' . $originHost
            . (\array_key_exists('port', $originUrlParts) ? ':' . $originUrlParts['port'] : '');

        $this->logger->warning(
            'One-time token was redeemed on a different host than the one that started the login',
            [
                'log_code' => self::ERROR_CODE_DIFFERENT_HOST,
                'login' => $loginState->getId(),
                'user' => $loginState->userId,
                'origin_host' => $originHost,
                'request_host' => $requestHost,
            ]
        );

        throw new OAuthServerException('The login was started on a different host', self::ERROR_CODE_DIFFERENT_HOST, 'invalid_request', 400, $origin);
    }
}
