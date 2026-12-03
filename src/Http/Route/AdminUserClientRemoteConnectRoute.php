<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Http\Route;

use Heptacom\AdminOpenAuth\Contract\ClientLoaderInterface;
use Heptacom\AdminOpenAuth\Contract\RedirectBehaviourFactoryInterface;
use Heptacom\AdminOpenAuth\Contract\StateFactory\ConnectStateFactoryInterface;
use Heptacom\AdminOpenAuth\Http\Route\Support\RedirectTargetValidator;
use Shopware\Core\Framework\Api\Context\AdminApiSource;
use Shopware\Core\Framework\Context;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

final class AdminUserClientRemoteConnectRoute extends AbstractController
{
    public function __construct(
        private readonly ConnectStateFactoryInterface $connectStateFactory,
        private readonly ClientLoaderInterface $clientLoader,
        private readonly RedirectBehaviourFactoryInterface $redirectBehaviourFactory,
    ) {
    }

    #[Route(
        path: '/api/_action/open-auth/{clientId}/connect',
        name: 'api.heptacom.admin_open_auth.remote_connect',
        defaults: [
            '_acl' => ['user_change_me'],
            '_routeScope' => ['administration'],
        ],
        methods: ['POST']
    )]
    public function remoteConnect(string $clientId, Request $request, Context $context): Response
    {
        $redirectTo = RedirectTargetValidator::assertSameOrigin((string) $request->query->get('redirectTo') ?: null);

        /** @var AdminApiSource $adminApiSource */
        $adminApiSource = $context->getSource();
        $userId = $adminApiSource->getUserId();
        $target = $context->scope(Context::SYSTEM_SCOPE, function (Context $systemContext) use ($clientId, $userId, $redirectTo): string {
            $state = $this->connectStateFactory->create($clientId, $userId, $redirectTo, $systemContext);
            $redirectBehaviour = $this->redirectBehaviourFactory->createRedirectBehaviour($clientId, $systemContext);

            return $this->clientLoader->load($clientId, $systemContext)->getLoginUrl($state, $redirectBehaviour);
        });

        return new JsonResponse([
            'target' => $target,
        ]);
    }
}
