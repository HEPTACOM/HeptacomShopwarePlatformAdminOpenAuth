<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service\StateFactory;

use Heptacom\AdminOpenAuth\Contract\ClientFeatureCheckerInterface;
use Heptacom\AdminOpenAuth\Contract\StateFactory\ConfirmStateFactoryInterface;
use Heptacom\AdminOpenAuth\Exception\LoadClientException;
use Heptacom\AdminOpenAuth\Service\LoginBrowserBinding;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\Uuid\Uuid;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Routing\RouterInterface;

final class ConfirmStateFactory implements ConfirmStateFactoryInterface
{
    public function __construct(
        private readonly EntityRepository $loginsRepository,
        private readonly RouterInterface $router,
        private readonly ClientFeatureCheckerInterface $clientFeatureChecker,
        private readonly LoginBrowserBinding $loginBrowserBinding,
    ) {
    }

    public function create(string $clientId, string $userId, Context $context): string
    {
        if (!$this->clientFeatureChecker->canLogin($clientId, $context)) {
            throw new LoadClientException('Client can not login', $clientId, 1700229882);
        }

        $state = Uuid::randomHex();

        $this->loginsRepository->create([[
            'clientId' => $clientId,
            'expectedUserId' => $userId,
            'state' => $state,
            'browserBindingHash' => $this->loginBrowserBinding->bind(),
            'type' => 'confirm',
            'payload' => [
                'redirectTo' => $this->router->generate(
                    'administration.heptacom.admin_open_auth.confirm',
                    [],
                    UrlGeneratorInterface::ABSOLUTE_URL
                ),
            ],
        ]], $context);

        return $state;
    }
}
