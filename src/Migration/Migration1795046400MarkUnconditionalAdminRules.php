<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Heptacom\AdminOpenAuth\Service\Rule\UnconditionalAdminRuleDetector;
use Shopware\Core\Framework\Migration\MigrationStep;
use Shopware\Core\Framework\Uuid\Uuid;

final class Migration1795046400MarkUnconditionalAdminRules extends MigrationStep
{
    public function getCreationTimestamp(): int
    {
        return 1795046400;
    }

    public function update(Connection $connection): void
    {
        foreach (\array_keys((new UnconditionalAdminRuleDetector($connection))->findRules()) as $ruleId) {
            $binaryId = Uuid::fromHexToBytes($ruleId);

            $config = \json_decode(
                (string) $connection->fetchOne('SELECT `action_config` FROM `heptacom_admin_open_auth_client_rule` WHERE `id` = :id', ['id' => $binaryId], ['id' => ParameterType::BINARY]),
                true
            );

            if (!\is_array($config) || \array_key_exists('unconditionalAdminAcknowledged', $config)) {
                continue;
            }

            $config['unconditionalAdminAcknowledged'] = false;

            $connection->executeStatement(
                'UPDATE `heptacom_admin_open_auth_client_rule` SET `action_config` = :config WHERE `id` = :id',
                ['config' => \json_encode($config, \JSON_THROW_ON_ERROR), 'id' => $binaryId],
                ['id' => ParameterType::BINARY]
            );
        }
    }

    public function updateDestructive(Connection $connection): void
    {
    }
}
