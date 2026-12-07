<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\OpenAuth\Rule;

use Heptacom\AdminOpenAuth\Contract\OAuthRuleScope;
use Heptacom\AdminOpenAuth\Contract\RuleContract;
use Heptacom\AdminOpenAuth\Service\Rule\MultiValueComparison;
use Shopware\Core\Framework\Rule\RuleConfig;
use Shopware\Core\Framework\Rule\RuleConstraints;

class EmailRule extends RuleContract
{
    public const RULE_NAME = 'heptacomAdminOpenAuthEmail';

    public function __construct(
        protected string $operator = self::OPERATOR_EQ,
        protected ?array $emails = null
    ) {
        parent::__construct();
    }

    public function matchRule(OAuthRuleScope $scope): bool
    {
        $user = $scope->getUser();

        if ($user->emailVerified !== true) {
            return false;
        }

        return MultiValueComparison::stringArray(
            \array_filter([
                $user->primaryEmail,
                ...$user->emails,
            ]),
            $this->emails ?? [],
            $this->operator
        );
    }

    public function getConstraints(): array
    {
        return [
            'emails' => RuleConstraints::stringArray(),
            'operator' => RuleConstraints::stringOperators(false),
        ];
    }

    public function getConfig(): ?RuleConfig
    {
        return (new RuleConfig())
            ->operatorSet(RuleConfig::OPERATOR_SET_STRING, false, true)
            ->taggedField('emails');
    }
}
