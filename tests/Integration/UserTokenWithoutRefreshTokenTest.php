<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Test\Integration;

use Doctrine\DBAL\Connection;
use Heptacom\AdminOpenAuth\Contract\TokenPair;
use Heptacom\AdminOpenAuth\Contract\UserTokenInterface;
use Heptacom\AdminOpenAuth\Test\Util\SsoFlowTestBehaviour;
use PHPUnit\Framework\TestCase;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\Uuid\Uuid;

final class UserTokenWithoutRefreshTokenTest extends TestCase
{
    use SsoFlowTestBehaviour;

    public function testTokenWithoutRefreshTokenCanBeStored(): void
    {
        $clientId = $this->createClient();
        $userId = $this->createUserId();

        $token = new TokenPair();
        $token->accessToken = 'access-token';

        $id = static::getContainer()->get(UserTokenInterface::class)->setToken($userId, $clientId, $token, Context::createDefaultContext());

        $row = static::getContainer()->get(Connection::class)->fetchAssociative(
            'SELECT `access_token`, `refresh_token` FROM `heptacom_admin_open_auth_user_token` WHERE `id` = :id',
            ['id' => Uuid::fromHexToBytes($id)]
        );

        static::assertSame('access-token', $row['access_token']);
        static::assertNull($row['refresh_token']);
    }

    private function createUserId(): string
    {
        $id = Uuid::randomHex();
        static::getContainer()->get(Connection::class)->insert('user', [
            'id' => Uuid::fromHexToBytes($id),
            'username' => 'token-user-' . $id,
            'password' => \password_hash('shopware', \PASSWORD_BCRYPT),
            'first_name' => 'Token',
            'last_name' => 'User',
            'email' => $id . '@example.test',
            'locale_id' => static::getContainer()->get(Connection::class)->fetchOne('SELECT `id` FROM `locale` LIMIT 1'),
            'active' => 1,
            'admin' => 0,
            'created_at' => (new \DateTimeImmutable())->format('Y-m-d H:i:s.v'),
        ]);

        return $id;
    }
}
