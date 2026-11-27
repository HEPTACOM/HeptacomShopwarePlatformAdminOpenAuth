<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\OpenAuth;

use League\OAuth2\Server\Entities\RefreshTokenEntityInterface;
use League\OAuth2\Server\Repositories\RefreshTokenRepositoryInterface;

/**
 * Created per grant instance: carries the SSO session start from the validated old refresh token
 * (isRefreshTokenRevoked) to the rotated one (persistNewRefreshToken) within the same token request.
 */
final class SsoSessionRefreshTokenRepository implements RefreshTokenRepositoryInterface
{
    private ?\DateTimeImmutable $sessionStart = null;

    public function __construct(
        private readonly RefreshTokenRepositoryInterface $decorated,
        private readonly SsoSessionTracker $tracker,
        private readonly bool $startsSsoSession,
    ) {
    }

    public function getNewRefreshToken(): ?RefreshTokenEntityInterface
    {
        return $this->decorated->getNewRefreshToken();
    }

    public function persistNewRefreshToken(RefreshTokenEntityInterface $refreshTokenEntity): void
    {
        $this->decorated->persistNewRefreshToken($refreshTokenEntity);

        $sessionStart = $this->startsSsoSession ? $this->tracker->now() : $this->sessionStart;

        if ($sessionStart !== null) {
            $this->tracker->track($refreshTokenEntity, $sessionStart);
        }
    }

    public function revokeRefreshToken(string $tokenId): void
    {
        $this->decorated->revokeRefreshToken($tokenId);
        $this->tracker->forget($tokenId);
    }

    public function isRefreshTokenRevoked(string $tokenId): bool
    {
        $this->sessionStart = null;

        if ($this->decorated->isRefreshTokenRevoked($tokenId)) {
            return true;
        }

        $sessionStart = $this->tracker->getSessionStart($tokenId);

        if ($sessionStart === null) {
            return false;
        }

        if ($this->tracker->isExpired($sessionStart)) {
            $this->revokeRefreshToken($tokenId);

            return true;
        }

        $this->sessionStart = $sessionStart;

        return false;
    }
}
