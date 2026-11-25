<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Exception;

class RequestHostNotAllowedException extends \Exception
{
    public function __construct(string $host, string $clientClass, int $code = 0)
    {
        parent::__construct(
            \sprintf('The host "%s" is not allowed to receive authorized requests of client "%s".', $host, $clientClass),
            $code
        );
    }
}
