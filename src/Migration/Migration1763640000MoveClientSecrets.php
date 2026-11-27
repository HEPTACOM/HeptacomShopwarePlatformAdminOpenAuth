<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Heptacom\AdminOpenAuth\Database\ClientSecretCodec;
use Shopware\Core\DevOps\Environment\EnvironmentHelper;
use Shopware\Core\Framework\Migration\MigrationStep;

/**
 * Moves client secrets and SAML private keys out of the API-readable config into the write-only secrets column and
 * encrypts imported (plaintext) SAML private keys with the APP_SECRET like generated ones.
 */
class Migration1763640000MoveClientSecrets extends MigrationStep
{
    private const TABLE = 'heptacom_admin_open_auth_client';

    public function getCreationTimestamp(): int
    {
        return 1763640000;
    }

    public function update(Connection $connection): void
    {
        if ($this->addColumn($connection, self::TABLE, 'secrets', 'JSON')) {
            $connection->executeStatement(
                'ALTER TABLE `' . self::TABLE . '` ADD CONSTRAINT `json.' . self::TABLE . '.secrets` CHECK (JSON_VALID(`secrets`))'
            );
        }

        $appSecret = (string) EnvironmentHelper::getVariable('APP_SECRET', '');
        $clients = $connection->fetchAllAssociative('SELECT `id`, `config`, `secrets` FROM `' . self::TABLE . '`');

        foreach ($clients as $client) {
            $config = \json_decode((string) $client['config'], true);

            if (!\is_array($config)) {
                continue;
            }

            $secrets = \json_decode((string) $client['secrets'], true);
            $extracted = ClientSecretCodec::extract($config);

            if ($extracted['set'] === []) {
                continue;
            }

            if (isset($extracted['set']['serviceProviderPrivateKey'])) {
                $extracted['set']['serviceProviderPrivateKey'] = ClientSecretCodec::encryptPrivateKey(
                    $extracted['set']['serviceProviderPrivateKey'],
                    $appSecret
                );
            }

            $connection->executeStatement(
                'UPDATE `' . self::TABLE . '` SET `config` = :config, `secrets` = :secrets WHERE `id` = :id',
                [
                    'config' => \json_encode($extracted['config']),
                    'secrets' => \json_encode(\array_merge(\is_array($secrets) ? $secrets : [], $extracted['set'])),
                    'id' => $client['id'],
                ]
            );
        }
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
