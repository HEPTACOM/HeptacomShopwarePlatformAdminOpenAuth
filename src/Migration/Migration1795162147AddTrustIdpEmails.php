<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\MigrationStep;

final class Migration1795162147AddTrustIdpEmails extends MigrationStep
{
    private const TABLE = 'heptacom_admin_open_auth_client';

    public function getCreationTimestamp(): int
    {
        return 1795162147;
    }

    public function update(Connection $connection): void
    {
        if (!$this->addColumn($connection, self::TABLE, 'trust_idp_emails', 'TINYINT(1)', false, '0')) {
            return;
        }

        $connection->executeStatement('UPDATE `' . self::TABLE . '` SET `trust_idp_emails` = 1');
    }

    public function updateDestructive(Connection $connection): void
    {
    }

    /**
     * Adds the column unless it exists, like `AddColumnTrait::addColumn()` of newer Shopware versions.
     *
     * Returns `true`, if the column was created.
     */
    private function addColumn(
        Connection $connection,
        string $table,
        string $column,
        string $type,
        bool $nullable = true,
        string $default = 'NULL'
    ): bool {
        $columnExists = (int) $connection->fetchOne(
            'SELECT COUNT(*) FROM `information_schema`.`COLUMNS`
            WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = :table AND `COLUMN_NAME` = :column',
            ['table' => $table, 'column' => $column]
        ) > 0;

        if ($columnExists) {
            return false;
        }

        $connection->executeStatement(
            'ALTER TABLE `' . $table . '` ADD COLUMN `' . $column . '` ' . $type . ' ' . ($nullable ? 'NULL' : 'NOT NULL') . ' DEFAULT ' . $default
        );

        return true;
    }
}
