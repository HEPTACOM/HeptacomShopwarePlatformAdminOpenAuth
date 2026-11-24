<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\AddColumnTrait;
use Shopware\Core\Framework\Migration\MigrationStep;

final class Migration1795162147AddTrustIdpEmails extends MigrationStep
{
    use AddColumnTrait;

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
}
