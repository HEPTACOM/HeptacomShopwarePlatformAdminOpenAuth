<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Exception;

use Shopware\Core\Framework\ShopwareHttpException;
use Symfony\Component\HttpFoundation\Response;

class UserEmailLinkNotAllowedException extends ShopwareHttpException
{
    public function __construct(?\Throwable $previous = null)
    {
        parent::__construct(
            'A user with this email address already exists, but can not be linked automatically. Log in to the administration and connect this provider in your profile.',
            [],
            $previous
        );
    }

    public function getErrorCode(): string
    {
        return 'HEPTACOM_ADMIN_OPEN_AUTH__USER_EMAIL_LINK_NOT_ALLOWED';
    }

    public function getStatusCode(): int
    {
        return Response::HTTP_FORBIDDEN;
    }
}
