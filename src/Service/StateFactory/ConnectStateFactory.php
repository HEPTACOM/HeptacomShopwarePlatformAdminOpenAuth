<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service\StateFactory;

use Heptacom\AdminOpenAuth\Contract\ClientFeatureCheckerInterface;
use Heptacom\AdminOpenAuth\Contract\StateFactory\ConnectStateFactoryInterface;
use Heptacom\AdminOpenAuth\Database\LoginCollection;
use Heptacom\AdminOpenAuth\Exception\LoadClientException;
use Heptacom\AdminOpenAuth\Service\LoginBrowserBinding;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\Uuid\Uuid;

final readonly class ConnectStateFactory implements ConnectStateFactoryInterface
{
    /**
     * @param EntityRepository<LoginCollection> $loginsRepository
     */
    public function __construct(
        private EntityRepository $loginsRepository,
        private ClientFeatureCheckerInterface $clientFeatureChecker,
        private LoginBrowserBinding $loginBrowserBinding,
    ) {
    }

    public function create(string $clientId, string $userId, ?string $redirectTo, Context $context): string
    {
        if (!$this->clientFeatureChecker->canConnect($clientId, $context)) {
            throw new LoadClientException('Client can not connect', $clientId, 1700229881);
        }

        $state = Uuid::randomHex();

        $this->loginsRepository->create([[
            'clientId' => $clientId,
            'expectedUserId' => $userId,
            'state' => $state,
            'browserBindingHash' => $this->loginBrowserBinding->bind(),
            'type' => 'connect',
            'payload' => [
                'redirectTo' => $redirectTo,
            ],
        ]], $context);

        return $state;
    }
}
