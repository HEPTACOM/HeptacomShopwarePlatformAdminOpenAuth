<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Http\Route;

use Heptacom\AdminOpenAuth\Service\Rule\UnconditionalAdminRuleDetector;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class AdminUnconditionalAdminRulesRoute extends AbstractController
{
    public function __construct(
        private readonly UnconditionalAdminRuleDetector $detector,
    ) {
    }

    #[Route(
        path: '/api/_action/heptacom_admin_open_auth_rule_actions/unconditional-admin-rules',
        name: 'api.heptacom.admin_open_auth.rule_actions.unconditional_admin_rules',
        defaults: [
            '_routeScope' => ['administration'],
            '_acl' => ['heptacom_admin_open_auth_client:read'],
        ],
        methods: ['GET']
    )]
    public function list(): Response
    {
        $rules = [];

        foreach ($this->detector->findRules() as $ruleId => $rule) {
            $rules[] = ['ruleId' => $ruleId, 'clientId' => $rule['clientId'], 'acknowledged' => $rule['acknowledged']];
        }

        return new JsonResponse($rules);
    }
}
