<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Contract;

use Heptacom\AdminOpenAuth\Database\LoginEntity;
use Shopware\Core\Framework\Context;

interface LoginInterface
{
    public function setCredentials(string $state, string $userId, Context $context): bool;

    /**
     * Arms a login that has completed the identity provider callback and returns the one-time token to redeem it.
     * The state sent to the identity provider is never redeemable itself.
     */
    public function createOneTimeToken(string $state, Context $context): ?string;

    /**
     * Removes and returns the armed login of the given one-time token.
     */
    public function pop(string $oneTimeToken, Context $context): ?LoginEntity;

    public function getUser(string $state, Context $context): ?string;
}
