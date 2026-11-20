<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\AddColumnTrait;
use Shopware\Core\Framework\Migration\MigrationStep;

final class Migration1763500000AddLoginCompletion extends MigrationStep
{
    use AddColumnTrait;

    private const TABLE = 'heptacom_admin_open_auth_login';

    public function getCreationTimestamp(): int
    {
        return 1763500000;
    }

    public function update(Connection $connection): void
    {
        // logins with a user have no completion marker and can not be told apart from unfinished confirmations, they have to be restarted
        $connection->executeStatement('DELETE FROM `' . self::TABLE . '` WHERE `user_id` IS NOT NULL');

        $this->addColumn($connection, self::TABLE, 'expected_user_id', 'BINARY(16)');
        $this->addColumn($connection, self::TABLE, 'completed_at', 'DATETIME(3)');
    }

    public function updateDestructive(Connection $connection): void
    {
    }
}
