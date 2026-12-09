<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Http\Route;

use Heptacom\AdminOpenAuth\Contract\LoginInterface;
use Heptacom\AdminOpenAuth\Contract\OpenAuthenticationFlowInterface;
use Heptacom\AdminOpenAuth\Contract\RedirectBehaviourFactoryInterface;
use Heptacom\AdminOpenAuth\Contract\Route\Exception\RedirectReceiveInvalidStateException;
use Heptacom\AdminOpenAuth\Database\ClientCollection;
use Heptacom\AdminOpenAuth\Database\ClientEntity;
use Heptacom\AdminOpenAuth\Http\Route\Support\RedirectReceiveRoute;
use Heptacom\AdminOpenAuth\Http\Route\Support\UserRedirectAuthenticationEvent;
use Heptacom\AdminOpenAuth\Http\Route\Support\UserRedirectCompletedEvent;
use Heptacom\AdminOpenAuth\KskHeptacomAdminOpenAuth;
use Heptacom\AdminOpenAuth\Service\StateResolver;
use Heptacom\AdminOpenAuth\Service\TrustedUrlService;
use Nyholm\Psr7\Factory\Psr17Factory;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Sorting\FieldSorting;
use Shopware\Core\Framework\Struct\ArrayStruct;
use Shopware\Core\System\SystemConfig\SystemConfigService;
use Symfony\Bridge\PsrHttpMessage\Factory\PsrHttpFactory;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\EventDispatcher\EventDispatcherInterface;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class ClientRedirectRoute extends AbstractController
{
    /**
     * @param EntityRepository<ClientCollection> $clientsRepository
     */
    public function __construct(
        private readonly OpenAuthenticationFlowInterface $flow,
        private readonly EntityRepository $clientsRepository,
        private readonly RedirectReceiveRoute $redirectReceiveRoute,
        private readonly RedirectBehaviourFactoryInterface $redirectBehaviourFactory,
        private readonly StateResolver $stateResolver,
        private readonly EventDispatcherInterface $eventDispatcher,
        private readonly SystemConfigService $systemConfigService,
        private readonly LoginInterface $login,
        private readonly TrustedUrlService $trustedUrlService,
    ) {
    }

    #[Route(
        path: '/%shopware_administration.path_name%/open-auth/{clientId}/redirect',
        name: 'administration.heptacom.admin_open_auth.login',
        defaults: [
            'auth_required' => false,
            '_routeScope' => ['administration'],
        ],
        methods: ['GET', 'POST']
    )]
    public function login(string $clientId, Request $request, Context $context): Response
    {
        $psr17Factory = new Psr17Factory();
        $psrHttpFactory = new PsrHttpFactory($psr17Factory, $psr17Factory, $psr17Factory, $psr17Factory);

        $clientCriteria = new Criteria([$clientId]);
        $clientCriteria->addFilter(new EqualsFilter('active', true));
        $clientCriteria->getAssociation('rules')->addSorting(new FieldSorting('position', FieldSorting::ASCENDING));

        /** @var ClientEntity|null $client */
        $client = $this->clientsRepository->search($clientCriteria, $context)->first();

        if (!$client instanceof ClientEntity) {
            throw new NotFoundHttpException();
        }

        $user = $this->redirectReceiveRoute
            ->onReceiveRequest(
                $psrHttpFactory->createRequest($request),
                $client,
                $this->redirectBehaviourFactory->createRedirectBehaviour($clientId, $context),
            );
        $requestStateExtension = $user->getExtensionOfType('requestState', ArrayStruct::class);
        $requestState = (string) ($requestStateExtension?->offsetGet('requestState') ?? '');
        $login = $this->stateResolver->getLogin($requestState, $context);

        if ($login === null || $login->oneTimeTokenHash !== null || $login->clientId !== $client->getId()) {
            throw new RedirectReceiveInvalidStateException($requestState);
        }

        $this->flow->upsertUser($user, $clientId, $requestState, $context);

        $this->eventDispatcher->dispatch(
            new UserRedirectAuthenticationEvent(
                $user,
                $client
            )
        );

        $oneTimeToken = $this->login->createOneTimeToken($requestState, $context);

        if ($oneTimeToken === null) {
            throw new RedirectReceiveInvalidStateException($requestState);
        }

        $statePayload = $login->payload ?? [];
        $targetUrl = $statePayload['redirectTo'] ?? $this->trustedUrlService->generateUrl('administration.index');
        $targetUrl = $this->enrichRedirectUrl($targetUrl, $statePayload['originUrl'] ?? null, $oneTimeToken);

        $shopwareUser = $user->getExtensionOfType('shopwareUser', ArrayStruct::class);
        $redirectEvent = new UserRedirectCompletedEvent(
            (string) ($shopwareUser?->offsetGet('id') ?? ''),
            $user,
            $client,
            $statePayload,
            $targetUrl
        );
        $this->eventDispatcher->dispatch($redirectEvent);

        // redirect with "303 See Other" to ensure the request method becomes GET
        return new RedirectResponse($redirectEvent->targetUrl, Response::HTTP_SEE_OTHER);
    }

    protected function enrichRedirectUrl(string $targetUrl, ?string $originUrl, string $oneTimeToken): string
    {
        $targetUrlParts = [
            ...[
                'path' => '/',
                'query' => '',
                'fragment' => '',
            ],
            ...(\parse_url($targetUrl) ?: []),
        ];

        // merge origin and target url
        if ($this->systemConfigService->getBool(KskHeptacomAdminOpenAuth::CONFIG_ENABLE_UNIFIED_REDIRECT_DOMAIN)) {
            $originUrlParts = \parse_url($this->trustedUrlService->resolveOriginUrl($originUrl));

            if (\array_key_exists('scheme', $originUrlParts) && \array_key_exists('host', $originUrlParts)) {
                $targetUrlParts['scheme'] = $originUrlParts['scheme'];
                $targetUrlParts['host'] = $originUrlParts['host'];
            }

            if (\array_key_exists('port', $originUrlParts)) {
                $targetUrlParts['port'] = $originUrlParts['port'];
            }

            if (\array_key_exists('path', $originUrlParts) && $originUrlParts['path'] !== '/') {
                $prefix = \rtrim($originUrlParts['path'], '/');
                $targetUrlPath = \ltrim($targetUrlParts['path'], '/');

                if ($targetUrlPath === '') {
                    $targetUrlParts['path'] = $prefix;
                } else {
                    $targetUrlParts['path'] = $prefix . '/' . $targetUrlPath;
                }
            }
        }

        // build target url
        $targetUrl = '';

        if (\array_key_exists('scheme', $targetUrlParts) && \array_key_exists('host', $targetUrlParts)) {
            $targetUrl .= $targetUrlParts['scheme'] . '://' . $targetUrlParts['host'];
        }

        if (\array_key_exists('port', $targetUrlParts)) {
            $targetUrl .= ':' . $targetUrlParts['port'];
        }

        // an existing `state` is replaced
        $targetUrl .= $targetUrlParts['path']
            . '?' . \ltrim((string) \preg_replace('/(^|&)state=[^&]*/', '', $targetUrlParts['query']) . '&state=' . \urlencode($oneTimeToken), '&')
            . '#' . $targetUrlParts['fragment'];

        return $targetUrl;
    }
}
