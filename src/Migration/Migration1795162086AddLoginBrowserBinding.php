<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\MigrationStep;

final class Migration1795162086AddLoginBrowserBinding extends MigrationStep
{
    private const TABLE = 'heptacom_admin_open_auth_login';

    private const ONE_TIME_TOKEN_INDEX = 'uniq.heptacom_admin_open_auth_login.one_time_token_hash';

    public function getCreationTimestamp(): int
    {
        return 1795162086;
    }

    public function update(Connection $connection): void
    {
        // logins pending during the update have no browser binding and can not be redeemed anymore, they have to be restarted
        $this->addColumnIfMissing($connection, 'browser_binding_hash', 'VARCHAR(64) NULL');
        $this->addColumnIfMissing($connection, 'one_time_token_hash', 'VARCHAR(64) NULL');

        $indexExists = (int) $connection->fetchOne(
            'SELECT COUNT(*) FROM `information_schema`.`STATISTICS`
            WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = :table AND `INDEX_NAME` = :index',
            ['table' => self::TABLE, 'index' => self::ONE_TIME_TOKEN_INDEX]
        ) > 0;

        if (!$indexExists) {
            $connection->executeStatement(
                'ALTER TABLE `' . self::TABLE . '` ADD UNIQUE INDEX `' . self::ONE_TIME_TOKEN_INDEX . '` (`one_time_token_hash`)'
            );
        }
    }

    public function updateDestructive(Connection $connection): void
    {
    }

    private function addColumnIfMissing(Connection $connection, string $column, string $definition): void
    {
        $columnExists = (int) $connection->fetchOne(
            'SELECT COUNT(*) FROM `information_schema`.`COLUMNS`
            WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = :table AND `COLUMN_NAME` = :column',
            ['table' => self::TABLE, 'column' => $column]
        ) > 0;

        if (!$columnExists) {
            $connection->executeStatement(
                'ALTER TABLE `' . self::TABLE . '` ADD COLUMN `' . $column . '` ' . $definition
            );
        }
    }
}
