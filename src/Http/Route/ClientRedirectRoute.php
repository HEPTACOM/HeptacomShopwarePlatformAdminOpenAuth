<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Http\Route;

use Heptacom\AdminOpenAuth\Contract\LoginInterface;
use Heptacom\AdminOpenAuth\Contract\OpenAuthenticationFlowInterface;
use Heptacom\AdminOpenAuth\Contract\RedirectBehaviourFactoryInterface;
use Heptacom\AdminOpenAuth\Contract\Route\Exception\RedirectReceiveInvalidStateException;
use Heptacom\AdminOpenAuth\Database\ClientEntity;
use Heptacom\AdminOpenAuth\Http\Route\Support\RedirectReceiveRoute;
use Heptacom\AdminOpenAuth\Service\StateResolver;
use Heptacom\AdminOpenAuth\Service\TrustedUrlService;
use Nyholm\Psr7\Factory\Psr17Factory;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Sorting\FieldSorting;
use Shopware\Core\Framework\Struct\ArrayStruct;
use Symfony\Bridge\PsrHttpMessage\Factory\PsrHttpFactory;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Annotation\Route;

final class ClientRedirectRoute extends AbstractController
{
    public function __construct(
        private readonly OpenAuthenticationFlowInterface $flow,
        private readonly EntityRepository $clientsRepository,
        private readonly RedirectReceiveRoute $redirectReceiveRoute,
        private readonly RedirectBehaviourFactoryInterface $redirectBehaviourFactory,
        private readonly StateResolver $stateResolver,
        private readonly LoginInterface $login,
        private readonly TrustedUrlService $trustedUrlService,
    ) {
    }

    #[Route(
        path: '/admin/open-auth/{clientId}/redirect',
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
        $clientCriteria->addAssociation('rules.aclRoles');
        /** @var ClientEntity|null $client */
        $client = $this->clientsRepository->search($clientCriteria, $context)->first();

        if (!$client instanceof ClientEntity) {
            throw new NotFoundHttpException();
        }

        $user = $this->redirectReceiveRoute
            ->onReceiveRequest(
                $psrHttpFactory->createRequest($request),
                $client->provider,
                $client->getConfigWithSecrets(),
                $this->redirectBehaviourFactory->createRedirectBehaviour($clientId, $context),
                $client->rules,
                $client->trustIdpEmails === true
            );
        $requestStateExtension = $user->getExtensionOfType('requestState', ArrayStruct::class);
        $requestState = (string) ($requestStateExtension?->offsetGet('requestState') ?? '');
        $login = $this->stateResolver->getLogin($requestState, $context);

        if ($login === null || $login->oneTimeTokenHash !== null || $login->clientId !== $client->getId()) {
            throw new RedirectReceiveInvalidStateException($requestState);
        }

        $this->flow->upsertUser($user, $clientId, $requestState, $context);

        $oneTimeToken = $this->login->createOneTimeToken($requestState, $context);

        if ($oneTimeToken === null) {
            throw new RedirectReceiveInvalidStateException($requestState);
        }

        $statePayload = $login->payload ?? [];
        $targetUrl = $statePayload['redirectTo'] ?? $this->trustedUrlService->generateUrl('administration.index');
        $targetUrl = $this->enrichRedirectUrl($targetUrl, $oneTimeToken);

        // redirect with "303 See Other" to ensure the request method becomes GET
        return new RedirectResponse($targetUrl, Response::HTTP_SEE_OTHER);
    }

    protected function enrichRedirectUrl(string $targetUrl, string $oneTimeToken): string
    {
        $targetUrlParts = [
            ...[
                'path' => '/',
                'query' => '',
                'fragment' => '',
            ],
            ...(\parse_url($targetUrl) ?: []),
        ];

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
