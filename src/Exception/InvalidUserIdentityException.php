<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Exception;

use Shopware\Core\Framework\ShopwareHttpException;
use Symfony\Component\HttpFoundation\Response;

class InvalidUserIdentityException extends ShopwareHttpException
{
    public const REASON_MISSING_KEY = 'missing_key';

    public const REASON_INVALID_EMAIL = 'invalid_email';

    public function __construct(private readonly string $reason, ?\Throwable $previous = null)
    {
        parent::__construct(
            $reason === self::REASON_MISSING_KEY
                ? 'The identity provider did not provide a user identifier (NameID or subject). Login was rejected.'
                : 'The identity provider did not provide a valid e-mail address. Check the attribute mapping of the e-mail address in the client configuration and make sure the identity provider releases the attribute. Login was rejected.',
            ['reason' => $reason],
            $previous
        );
    }

    public function getReason(): string
    {
        return $this->reason;
    }

    public function getStatusCode(): int
    {
        return Response::HTTP_BAD_REQUEST;
    }

    public function getErrorCode(): string
    {
        return 'HEPTACOM_ADMIN_OPEN_AUTH__INVALID_USER_IDENTITY';
    }
}
