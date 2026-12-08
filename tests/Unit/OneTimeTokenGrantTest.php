<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Test\Unit;

use Heptacom\AdminOpenAuth\Component\OpenAuth\OneTimeTokenGrant;
use Heptacom\AdminOpenAuth\Contract\LoginInterface;
use Heptacom\AdminOpenAuth\Database\LoginEntity;
use Heptacom\AdminOpenAuth\Service\LoginBrowserBinding;
use League\OAuth2\Server\Entities\ClientEntityInterface;
use League\OAuth2\Server\Exception\OAuthServerException;
use League\OAuth2\Server\Repositories\RefreshTokenRepositoryInterface;
use League\OAuth2\Server\Repositories\UserRepositoryInterface;
use Nyholm\Psr7\ServerRequest;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Log\NullLogger;
use Shopware\Core\System\User\UserEntity;
use Symfony\Component\HttpFoundation\RequestStack;

final class OneTimeTokenGrantTest extends TestCase
{
    /**
     * @return iterable<string, array{string, bool, bool}>
     */
    public static function provideCases(): iterable
    {
        yield 'inactive user, core before 6.7.13' => ['6.7.12.1', false, true];
        yield 'inactive user, core 6.7.13' => ['6.7.13.0', false, false];
        yield 'inactive user, development core' => ['6.7.9999999.9999999-dev', false, false];
        yield 'active user, core before 6.7.13' => ['6.7.12.1', true, true];
        yield 'active user, core 6.7.13' => ['6.7.13.0', true, true];
    }

    #[DataProvider('provideCases')]
    public function testInactiveUserIsOnlyRejectedWhereTheCoreRejectsIt(string $shopwareVersion, bool $active, bool $issued): void
    {
        $secret = \bin2hex(\random_bytes(32));
        $user = new UserEntity();
        $user->setId('0123456789abcdef0123456789abcdef');
        $user->setActive($active);

        $loginState = new LoginEntity();
        $loginState->setUniqueIdentifier('fedcba9876543210fedcba9876543210');
        $loginState->type = 'login';
        $loginState->userId = $user->getId();
        $loginState->user = $user;
        $loginState->completedAt = new \DateTime();
        $loginState->browserBindingHash = LoginBrowserBinding::hash($secret);

        $login = $this->createStub(LoginInterface::class);
        $login->method('pop')->willReturn($loginState);

        $grant = new OneTimeTokenGrant(
            $this->createStub(UserRepositoryInterface::class),
            $this->createStub(RefreshTokenRepositoryInterface::class),
            $login,
            new LoginBrowserBinding(new RequestStack()),
            new NullLogger(),
            $shopwareVersion,
        );

        $request = (new ServerRequest('POST', 'https://shop.test/api/oauth/token'))
            ->withParsedBody(['one_time_token' => 'token'])
            ->withCookieParams([LoginBrowserBinding::COOKIE_NAME => $secret]);

        $validateUser = new \ReflectionMethod($grant, 'validateUser');

        if (!$issued) {
            $this->expectException(OAuthServerException::class);
            $this->expectExceptionCode(6);
        }

        $result = $validateUser->invoke($grant, $request, $this->createStub(ClientEntityInterface::class));

        static::assertSame($user->getId(), $result->getIdentifier());
    }
}
