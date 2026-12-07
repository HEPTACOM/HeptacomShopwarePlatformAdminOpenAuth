<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Defaults;
use Shopware\Core\Framework\Migration\MigrationStep;

final class Migration1795162045AddSsoRefreshTokenTable extends MigrationStep
{
    public function getCreationTimestamp(): int
    {
        return 1795162045;
    }

    public function update(Connection $connection): void
    {
        $connection->executeStatement(<<<'SQL'
CREATE TABLE IF NOT EXISTS `heptacom_admin_open_auth_sso_refresh_token` (
    `token_id` VARCHAR(80) NOT NULL,
    `session_started_at` DATETIME(3) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    PRIMARY KEY (`token_id`),
    INDEX `idx.heptacom_admin_open_auth_sso_refresh_token.expires_at` (`expires_at`)
)
    ENGINE = InnoDB
    DEFAULT CHARSET = utf8mb4
    COLLATE = utf8mb4_unicode_ci;
SQL);

        // The origin of refresh tokens issued before this update is unknown: treat sessions of SSO-linked users
        // as started now, so they end after the maximum SSO session lifetime instead of rolling on forever.
        $connection->executeStatement(<<<'SQL'
INSERT IGNORE INTO `heptacom_admin_open_auth_sso_refresh_token` (`token_id`, `session_started_at`, `expires_at`)
SELECT `refresh_token`.`token_id`, :now, `refresh_token`.`expires_at`
FROM `refresh_token`
WHERE EXISTS (
    SELECT 1 FROM `heptacom_admin_open_auth_user_key` WHERE `heptacom_admin_open_auth_user_key`.`user_id` = `refresh_token`.`user_id`
)
SQL, [
            'now' => (new \DateTimeImmutable('now', new \DateTimeZone('UTC')))->format(Defaults::STORAGE_DATE_TIME_FORMAT),
        ]);
    }

    public function updateDestructive(Connection $connection): void
    {
    }
}
