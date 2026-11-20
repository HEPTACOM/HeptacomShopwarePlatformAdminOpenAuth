<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\OpenIdConnect\Rule;

use Heptacom\AdminOpenAuth\Component\Provider\OpenIdConnectClient;
use Heptacom\AdminOpenAuth\Contract\OAuthRuleScope;
use Heptacom\AdminOpenAuth\Contract\User;
use Heptacom\AdminOpenAuth\Service\Rule\MultiValueComparison;
use JmesPath\Env as JmesPath;
use Shopware\Core\Framework\Rule\RuleConfig;
use Shopware\Core\Framework\Rule\RuleConstraints;

class MicrosoftEntraIdOidcGroupsRule extends AuthenticatedODataRequestRule
{
    public const RULE_NAME = 'heptacomAdminOpenAuthMicrosoftEntraIdOidcGroups';

    // Graph pages transitiveMemberOf by 100; beyond the cap "!=" fails closed.
    private const MAX_NEGATED_PAGES = 10;

    public function __construct(
        protected string $operator = self::OPERATOR_EQ,
        protected ?array $groupIds = null
    ) {
        parent::__construct(
            'https://graph.microsoft.com/v1.0/me/transitiveMemberOf',
            'value[*].id'
        );
    }

    public function getConstraints(): array
    {
        return [
            'operator' => RuleConstraints::stringOperators(false),
            'groupIds' => RuleConstraints::stringArray(),
        ];
    }

    public function getConfig(): ?RuleConfig
    {
        return (new RuleConfig())
            ->operatorSet(RuleConfig::OPERATOR_SET_STRING, false, true)
            ->taggedField('groupIds');
    }

    protected function executeAuthenticatedRequest(OpenIdConnectClient $client, User $user, OAuthRuleScope $scope): bool
    {
        if ($this->operator !== self::OPERATOR_NEQ) {
            return parent::executeAuthenticatedRequest($client, $user, $scope);
        }

        $originalRequestUrl = $this->requestUrl;
        $groupIds = [];
        $complete = false;

        try {
            for ($page = 0; $page < self::MAX_NEGATED_PAGES; ++$page) {
                $response = $this->performRequest($client, $user, $scope->getLogger());

                if ($response === null) {
                    return false;
                }

                $decoded = \json_decode($response, true, 512, \JSON_THROW_ON_ERROR);
                $ids = JmesPath::search((string) $this->jmesPathExpression, $decoded);

                if ($ids !== null) {
                    if (!\is_array($ids)) {
                        return false;
                    }

                    \array_push($groupIds, ...$ids);
                }

                $nextUrl = \is_array($decoded) ? ($decoded['@odata.nextLink'] ?? null) : null;

                if (!\is_string($nextUrl) || $nextUrl === '') {
                    $complete = true;

                    break;
                }

                $this->requestUrl = $nextUrl;
            }
        } catch (\Throwable) {
            return false;
        } finally {
            $this->requestUrl = $originalRequestUrl;
        }

        return $complete && $this->validateExpressionResult($groupIds);
    }

    protected function validateExpressionResult($evaluatedExpression): bool
    {
        if ($this->groupIds === null) {
            return false;
        }

        if (!\is_array($evaluatedExpression)) {
            return false;
        }

        return MultiValueComparison::stringArray($evaluatedExpression, $this->groupIds, $this->operator);
    }
}
