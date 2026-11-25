<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service;

use Heptacom\AdminOpenAuth\Database\LoginDefinition;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

class LoginBrowserBinding
{
    public const COOKIE_NAME = 'heptacom_admin_open_auth_binding';

    private const REQUEST_ATTRIBUTE = '_heptacom_admin_open_auth_binding';

    private const SECRET_PATTERN = '/^[a-f0-9]{64}$/D';

    public function __construct(
        private readonly RequestStack $requestStack,
    ) {
    }

    public function bind(): ?string
    {
        $request = $this->requestStack->getMainRequest();

        if (!$request instanceof Request) {
            return null;
        }

        $secret = $request->attributes->get(self::REQUEST_ATTRIBUTE);

        if (!\is_string($secret)) {
            $secret = $request->cookies->get(self::COOKIE_NAME);

            if (!\is_string($secret) || \preg_match(self::SECRET_PATTERN, $secret) !== 1) {
                $secret = \bin2hex(\random_bytes(32));
            }

            $request->attributes->set(self::REQUEST_ATTRIBUTE, $secret);
        }

        return self::hash($secret);
    }

    public function createCookie(Request $request): ?Cookie
    {
        $secret = $request->attributes->get(self::REQUEST_ATTRIBUTE);

        if (!\is_string($secret)) {
            return null;
        }

        return Cookie::create(
            self::COOKIE_NAME,
            $secret,
            \time() + LoginDefinition::DEFAULT_LOGIN_EXPIRY + LoginDefinition::ONE_TIME_TOKEN_EXPIRY,
            '/',
            null,
            $request->isSecure(),
            true,
            false,
            Cookie::SAMESITE_LAX,
        );
    }

    public function verify(?string $expectedHash, mixed $secret): bool
    {
        if (!\is_string($expectedHash) || $expectedHash === '' || !\is_string($secret) || $secret === '') {
            return false;
        }

        return \hash_equals($expectedHash, self::hash($secret));
    }

    public static function hash(string $value): string
    {
        return \hash('sha256', $value);
    }
}
