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
use Shopware\Core\Framework\Api\OAuth\User\User;
use Shopware\Core\Framework\Context;

final class OneTimeTokenGrant extends PasswordGrant
{
    /**
     * Error code of the token response, when the one-time token is redeemed in a different browser than the one that started the login.
     */
    public const ERROR_CODE_DIFFERENT_BROWSER = 1795629378;

    public function __construct(
        UserRepositoryInterface $userRepository,
        RefreshTokenRepositoryInterface $refreshTokenRepository,
        private readonly LoginInterface $login,
        private readonly LoginBrowserBinding $loginBrowserBinding,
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

        if (!$loginState instanceof LoginEntity || $loginState->type !== 'login' || $loginState->userId === null) {
            throw OAuthServerException::invalidRequest('one_time_token', 'Expired');
        }

        $bindingSecret = $request->getCookieParams()[LoginBrowserBinding::COOKIE_NAME] ?? null;

        if (!$this->loginBrowserBinding->verify($loginState->browserBindingHash, $bindingSecret)) {
            throw new OAuthServerException('The login was started in a different browser', self::ERROR_CODE_DIFFERENT_BROWSER, 'invalid_request', 400, 'Restart the login in this browser');
        }

        $user = new User($loginState->userId);

        if (!$user instanceof UserEntityInterface) {
            $this->getEmitter()->emit(new RequestEvent(RequestEvent::USER_AUTHENTICATION_FAILED, $request));

            throw OAuthServerException::invalidCredentials();
        }

        return $user;
    }
}
