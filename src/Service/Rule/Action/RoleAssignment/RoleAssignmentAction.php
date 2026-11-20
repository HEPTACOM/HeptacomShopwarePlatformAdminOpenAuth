<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service\Rule\Action\RoleAssignment;

use Heptacom\AdminOpenAuth\Contract\OAuthRuleScope;
use Heptacom\AdminOpenAuth\Contract\RoleAssignment;
use Heptacom\AdminOpenAuth\Contract\RuleActionInterface;
use Heptacom\AdminOpenAuth\Database\ClientRuleEntity;
use Heptacom\AdminOpenAuth\Service\Rule\UnconditionalAdminRuleDetector;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Symfony\Component\DependencyInjection\Attribute\AsTaggedItem;

#[AsTaggedItem('heptacom_open_auth.rule_action', priority: 1000)]
class RoleAssignmentAction implements RuleActionInterface
{
    public const ACKNOWLEDGED_KEY = 'unconditionalAdminAcknowledged';

    public const ACKNOWLEDGEMENT_KEY = 'unconditionalAdminAcknowledgement';

    public function __construct(
        private readonly EntityRepository $aclRoleRepository,
        private readonly UnconditionalAdminRuleDetector $unconditionalAdminRuleDetector,
    ) {
    }

    public static function getName(): string
    {
        return 'heptacomAdminOpenAuthRoleAssignment';
    }

    public function getActionConfigurationComponent(): string
    {
        return 'heptacom-admin-open-auth-role-assignment-action-config';
    }

    public function preResolveUser(ClientRuleEntity $rule, OAuthRuleScope $ruleScope): void
    {
        $actionConfig = $rule->getActionConfig();

        $roleAssignment = $ruleScope->getUser()
            ->getExtensionOfType('roleAssignment', RoleAssignment::class);

        if (!$roleAssignment instanceof RoleAssignment) {
            throw new RoleAssignmentMissingException();
        }

        if (!$roleAssignment->isAdministrator) {
            $userBecomeAdmin = $actionConfig['userBecomeAdmin'] ?? false;

            if ($userBecomeAdmin === true
                && ($actionConfig[self::ACKNOWLEDGED_KEY] ?? false) !== true
                && $this->unconditionalAdminRuleDetector->isUnconditionalAdminRule($rule->getId())
            ) {
                // the administrator flag is applied by the user resolver, which knows whether the user already is one
                $roleAssignment->unacknowledgedAdministratorRules[$rule->getId()] = $rule->getClientId();
            } else {
                $roleAssignment->isAdministrator = $userBecomeAdmin;
            }
        }

        $configuredRoleIds = $actionConfig['aclRoleIds'] ?? [];

        if ($configuredRoleIds !== []) {
            $roleIds = $this->aclRoleRepository->searchIds(
                new Criteria($configuredRoleIds),
                $ruleScope->getContext()
            )->getIds();

            $roleAssignment->roleIds = [
                ...$roleAssignment->roleIds,
                ...$roleIds,
            ];
        }
    }

    public function postResolveUser(ClientRuleEntity $rule, OAuthRuleScope $ruleScope, string $userId): void
    {
        // nth
    }
}
