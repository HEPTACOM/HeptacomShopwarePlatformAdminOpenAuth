<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\AddColumnTrait;
use Shopware\Core\Framework\Migration\MigrationStep;

final class Migration1795162086AddLoginBrowserBinding extends MigrationStep
{
    use AddColumnTrait;

    private const TABLE = 'heptacom_admin_open_auth_login';

    private const ONE_TIME_TOKEN_INDEX = 'uniq.heptacom_admin_open_auth_login.one_time_token_hash';

    public function getCreationTimestamp(): int
    {
        return 1795162086;
    }

    public function update(Connection $connection): void
    {
        // logins pending during the update have no browser binding and can not be redeemed anymore, they have to be restarted
        $this->addColumn($connection, self::TABLE, 'browser_binding_hash', 'VARCHAR(64)');
        $this->addColumn($connection, self::TABLE, 'one_time_token_hash', 'VARCHAR(64)');

        if (!$this->indexExists($connection, self::TABLE, self::ONE_TIME_TOKEN_INDEX)) {
            $connection->executeStatement(
                'ALTER TABLE `' . self::TABLE . '` ADD UNIQUE INDEX `' . self::ONE_TIME_TOKEN_INDEX . '` (`one_time_token_hash`)'
            );
        }
    }

    public function updateDestructive(Connection $connection): void
    {
    }
}
