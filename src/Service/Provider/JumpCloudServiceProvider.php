<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service\Provider;

use Heptacom\AdminOpenAuth\Component\Saml\Saml2ServiceProviderService;
use Heptacom\AdminOpenAuth\Service\TrustedUrlService;

final class JumpCloudServiceProvider extends Saml2ServiceProvider
{
    public const PROVIDER_NAME = 'jumpcloud';

    public function __construct(
        string $appSecret,
        Saml2ServiceProviderService $saml2ServiceProviderService,
        TrustedUrlService $trustedUrlService
    ) {
        parent::__construct($appSecret, $saml2ServiceProviderService, $trustedUrlService);
    }

    public function provides(): string
    {
        return static::PROVIDER_NAME;
    }

    public function getInitialConfiguration(): array
    {
        $config = parent::getInitialConfiguration();
        $config['attributeMapping'] = \array_merge($config['attributeMapping'], [
            'firstName' => 'firstname',
            'lastName' => 'lastname',
            'email' => 'email',
            'roles' => 'memberOf',
        ]);

        return $config;
    }
}
