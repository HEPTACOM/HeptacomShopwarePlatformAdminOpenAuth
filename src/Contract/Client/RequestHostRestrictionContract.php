<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Contract\Client;

/**
 * If implemented, authorized requests are only sent to the returned hosts.
 * Clients that do not implement it are not restricted.
 */
interface RequestHostRestrictionContract
{
    /**
     * @return string[] hostnames, compared case-insensitively and exactly
     */
    public function getAllowedRequestHosts(): array;
}
