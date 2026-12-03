<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Http\Route;

use Heptacom\AdminOpenAuth\Contract\ClientLoaderInterface;
use Heptacom\AdminOpenAuth\Contract\RedirectBehaviourFactoryInterface;
use Heptacom\AdminOpenAuth\Contract\StateFactory\ConfirmStateFactoryInterface;
use Shopware\Core\Framework\Api\Context\AdminApiSource;
use Shopware\Core\Framework\Context;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

final class AdminUserClientConfirmRoute extends AbstractController
{
    public function __construct(
        private readonly ConfirmStateFactoryInterface $confirmStateFactory,
        private readonly ClientLoaderInterface $clientLoader,
        private readonly RedirectBehaviourFactoryInterface $redirectBehaviourFactory,
    ) {
    }

    #[Route(
        path: '/api/_admin/open-auth/{clientId}/confirm',
        name: 'api.heptacom.admin_open_auth.confirm',
        defaults: [
            '_routeScope' => ['administration'],
        ],
        methods: ['GET']
    )]
    public function confirmUrl(string $clientId, Context $context): Response
    {
        /** @var AdminApiSource $adminApiSource */
        $adminApiSource = $context->getSource();
        $userId = $adminApiSource->getUserId();
        $target = $context->scope(Context::SYSTEM_SCOPE, function (Context $systemContext) use ($clientId, $userId): string {
            $state = $this->confirmStateFactory->create($clientId, $userId, $systemContext);
            $redirectBehaviour = $this->redirectBehaviourFactory->createRedirectBehaviour($clientId, $systemContext);

            return $this->clientLoader->load($clientId, $systemContext)->getLoginUrl($state, $redirectBehaviour);
        });

        return new JsonResponse([
            'target' => $target,
        ]);
    }
}
