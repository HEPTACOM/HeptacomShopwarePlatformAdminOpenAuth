<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service;

use Heptacom\AdminOpenAuth\Contract\ClientLoaderInterface;
use Heptacom\AdminOpenAuth\Contract\ModifiedRedirectBehaviourClientContract;
use Heptacom\AdminOpenAuth\Contract\RedirectBehaviour;
use Heptacom\AdminOpenAuth\Contract\RedirectBehaviourFactoryInterface;
use Shopware\Core\Framework\Context;

final class RedirectBehaviourFactoryService implements RedirectBehaviourFactoryInterface
{
    public function __construct(
        private readonly ClientLoaderInterface $clientLoader,
        private readonly TrustedUrlService $trustedUrlService,
    ) {
    }

    public function createRedirectBehaviour(string $clientId, Context $context): RedirectBehaviour
    {
        $client = $this->clientLoader->load($clientId, $context);

        $behaviour = new RedirectBehaviour();
        $behaviour->expectState = true;
        $behaviour->redirectUri = $this->trustedUrlService->generateIdpUrl(
            'administration.heptacom.admin_open_auth.login',
            ['clientId' => $clientId]
        );

        if ($client instanceof ModifiedRedirectBehaviourClientContract) {
            $client->modifyRedirectBehaviour($behaviour);
        }

        return $behaviour;
    }
}
