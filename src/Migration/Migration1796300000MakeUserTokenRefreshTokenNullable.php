<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\MigrationStep;

/**
 * Loosening, so it belongs to `update()`: identity providers without a refresh token must be storable at once.
 */
final class Migration1796300000MakeUserTokenRefreshTokenNullable extends MigrationStep
{
    public function getCreationTimestamp(): int
    {
        return 1796300000;
    }

    public function update(Connection $connection): void
    {
        $isNullable = $connection->fetchOne(
            'SELECT `IS_NULLABLE` FROM `information_schema`.`COLUMNS`
            WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = :table AND `COLUMN_NAME` = :column',
            ['table' => 'heptacom_admin_open_auth_user_token', 'column' => 'refresh_token']
        );

        if ($isNullable !== 'NO') {
            return;
        }

        $connection->executeStatement(
            'ALTER TABLE `heptacom_admin_open_auth_user_token` CHANGE COLUMN `refresh_token` `refresh_token` MEDIUMTEXT NULL'
        );
    }

    public function updateDestructive(Connection $connection): void
    {
    }
}
