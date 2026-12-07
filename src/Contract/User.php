<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Contract;

use Shopware\Core\Framework\Struct\Struct;

final class User extends Struct
{
    public string $primaryEmail = '';

    /**
     * @var array|string[]
     */
    public array $emails = [];

    /**
     * true only if the e-mail addresses are confirmed by the identity provider or trusted by the client configuration.
     * null if the identity provider does not tell.
     */
    public ?bool $emailVerified = null;

    public string $firstName = '';

    public string $lastName = '';

    public string $displayName = '';

    public ?Picture $picture = null;

    public ?string $timezone = null;

    public ?string $locale = null;

    public string $primaryKey = '';

    public ?TokenPair $tokenPair = null;
}
