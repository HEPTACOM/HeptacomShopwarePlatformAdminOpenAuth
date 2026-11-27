<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\OpenAuth;

use Doctrine\DBAL\Connection;
use Heptacom\AdminOpenAuth\KskHeptacomAdminOpenAuth;
use League\OAuth2\Server\Entities\RefreshTokenEntityInterface;
use League\OAuth2\Server\Repositories\RefreshTokenRepositoryInterface;
use Shopware\Core\Defaults;
use Shopware\Core\System\SystemConfig\SystemConfigService;

final class SsoSessionTracker
{
    public const TABLE = 'heptacom_admin_open_auth_sso_refresh_token';

    public const DEFAULT_MAX_SESSION_LIFETIME_HOURS = 12;

    public function __construct(
        private readonly Connection $connection,
        private readonly SystemConfigService $systemConfigService,
        private readonly RefreshTokenRepositoryInterface $refreshTokenRepository,
    ) {
    }

    public function createRefreshTokenRepository(bool $startsSsoSession): RefreshTokenRepositoryInterface
    {
        return new SsoSessionRefreshTokenRepository($this->refreshTokenRepository, $this, $startsSsoSession);
    }

    public function getSessionStart(string $tokenId): ?\DateTimeImmutable
    {
        $sessionStart = $this->connection->fetchOne(
            'SELECT `session_started_at` FROM `' . self::TABLE . '` WHERE `token_id` = :tokenId',
            ['tokenId' => $tokenId]
        );

        if (!\is_string($sessionStart)) {
            return null;
        }

        return new \DateTimeImmutable($sessionStart, new \DateTimeZone('UTC'));
    }

    public function isExpired(\DateTimeImmutable $sessionStart): bool
    {
        $maxLifetimeHours = $this->getMaxSessionLifetimeHours();

        if ($maxLifetimeHours <= 0) {
            return false;
        }

        return $sessionStart->modify(\sprintf('+%d hours', $maxLifetimeHours)) <= $this->now();
    }

    public function track(RefreshTokenEntityInterface $refreshToken, \DateTimeImmutable $sessionStart): void
    {
        $now = $this->now()->format(Defaults::STORAGE_DATE_TIME_FORMAT);

        $this->connection->executeStatement(
            'DELETE FROM `' . self::TABLE . '` WHERE `expires_at` < :now',
            ['now' => $now]
        );

        $this->connection->executeStatement(
            'INSERT INTO `' . self::TABLE . '` (`token_id`, `session_started_at`, `expires_at`)
            VALUES (:tokenId, :sessionStartedAt, :expiresAt)
            ON DUPLICATE KEY UPDATE `session_started_at` = VALUES(`session_started_at`), `expires_at` = VALUES(`expires_at`)',
            [
                'tokenId' => $refreshToken->getIdentifier(),
                'sessionStartedAt' => $sessionStart->setTimezone(new \DateTimeZone('UTC'))->format(Defaults::STORAGE_DATE_TIME_FORMAT),
                'expiresAt' => \DateTimeImmutable::createFromInterface($refreshToken->getExpiryDateTime())
                    ->setTimezone(new \DateTimeZone('UTC'))
                    ->format(Defaults::STORAGE_DATE_TIME_FORMAT),
            ]
        );
    }

    public function forget(string $tokenId): void
    {
        $this->connection->executeStatement(
            'DELETE FROM `' . self::TABLE . '` WHERE `token_id` = :tokenId',
            ['tokenId' => $tokenId]
        );
    }

    public function now(): \DateTimeImmutable
    {
        return new \DateTimeImmutable('now', new \DateTimeZone('UTC'));
    }

    private function getMaxSessionLifetimeHours(): int
    {
        $value = $this->systemConfigService->get(KskHeptacomAdminOpenAuth::CONFIG_MAX_SSO_SESSION_LIFETIME);

        if ($value === null || $value === '' || !\is_numeric($value)) {
            return self::DEFAULT_MAX_SESSION_LIFETIME_HOURS;
        }

        return (int) $value;
    }
}
