<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service\Rule;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Heptacom\AdminOpenAuth\Database\ClientRuleConditionDefinition;
use Heptacom\AdminOpenAuth\Database\ClientRuleDefinition;
use Heptacom\AdminOpenAuth\Service\Rule\Action\RoleAssignment\RoleAssignmentAction;
use Shopware\Core\Framework\Uuid\Uuid;

/**
 * Finds role assignment rules that make every user of a client administrator.
 *
 * Such a rule has `userBecomeAdmin` enabled and a condition tree that always evaluates to true.
 */
final class UnconditionalAdminRuleDetector
{
    private const ALWAYS_TRUE = true;

    private const ALWAYS_FALSE = false;

    public function __construct(
        private readonly Connection $connection,
    ) {
    }

    /**
     * @return array<string, array{clientId: string, acknowledged: bool}> rule id (hex) => client id (hex) and whether the rule was acknowledged
     */
    public function findRules(?string $ruleId = null): array
    {
        $query = $this->connection->createQueryBuilder()
            ->select('id', 'client_id', 'action_config')
            ->from(ClientRuleDefinition::ENTITY_NAME)
            ->where('action_name = :actionName')
            ->setParameter('actionName', RoleAssignmentAction::getName());

        if ($ruleId !== null) {
            $query->andWhere('id = :id')->setParameter('id', Uuid::fromHexToBytes($ruleId), ParameterType::BINARY);
        }

        $adminRules = [];
        foreach ($query->fetchAllAssociative() as $row) {
            $config = \json_decode((string) $row['action_config'], true);

            if (\is_array($config) && ($config['userBecomeAdmin'] ?? false) === true) {
                $adminRules[Uuid::fromBytesToHex($row['id'])] = [
                    'clientId' => Uuid::fromBytesToHex($row['client_id']),
                    'acknowledged' => ($config[RoleAssignmentAction::ACKNOWLEDGED_KEY] ?? false) === true,
                ];
            }
        }

        if ($adminRules === []) {
            return [];
        }

        $conditions = $this->connection->createQueryBuilder()
            ->select('id', 'client_rule_id', 'parent_id', 'type')
            ->from(ClientRuleConditionDefinition::ENTITY_NAME)
            ->where('client_rule_id IN (:ruleIds)')
            ->setParameter('ruleIds', Uuid::fromHexToBytesList(\array_keys($adminRules)), ArrayParameterType::BINARY)
            ->fetchAllAssociative();

        $conditionsByRule = [];
        foreach ($conditions as $condition) {
            $conditionsByRule[Uuid::fromBytesToHex($condition['client_rule_id'])][] = [
                'id' => Uuid::fromBytesToHex($condition['id']),
                'parentId' => $condition['parent_id'] === null ? null : Uuid::fromBytesToHex($condition['parent_id']),
                'type' => $condition['type'],
            ];
        }

        return \array_filter(
            $adminRules,
            fn (array $rule, string $id): bool => self::isAlwaysTrue($conditionsByRule[$id] ?? []),
            \ARRAY_FILTER_USE_BOTH
        );
    }

    public function isUnconditionalAdminRule(string $ruleId): bool
    {
        return \array_key_exists($ruleId, $this->findRules($ruleId));
    }

    /**
     * @param list<array{id: string, parentId: ?string, type: string}> $conditions all conditions of one rule
     */
    public static function isAlwaysTrue(array $conditions): bool
    {
        return self::evaluateChildren($conditions, null, 'andContainer') === self::ALWAYS_TRUE;
    }

    /**
     * Evaluates the children of $parentId combined by the container type. Returns null if the result depends on data.
     *
     * @param list<array{id: string, parentId: ?string, type: string}> $conditions
     */
    private static function evaluateChildren(array $conditions, ?string $parentId, string $containerType): ?bool
    {
        $results = [];
        foreach ($conditions as $condition) {
            // buildRule() skips script rules, including their children
            if ($condition['parentId'] === $parentId && $condition['type'] !== 'scriptRule') {
                $results[] = self::evaluate($conditions, $condition);
            }
        }

        switch ($containerType) {
            case 'andContainer':
                if (\in_array(self::ALWAYS_FALSE, $results, true)) {
                    return self::ALWAYS_FALSE;
                }

                return \in_array(null, $results, true) ? null : self::ALWAYS_TRUE;
            case 'orContainer':
                if (\in_array(self::ALWAYS_TRUE, $results, true)) {
                    return self::ALWAYS_TRUE;
                }

                return \in_array(null, $results, true) ? null : self::ALWAYS_FALSE;
            case 'notContainer':
                // NotRule evaluates only its first child and fails with none or more than one
                if (\count($results) !== 1 || $results[0] === null) {
                    return null;
                }

                return !$results[0];
            case 'xorContainer':
                if (\in_array(null, $results, true)) {
                    return null;
                }

                return \count(\array_filter($results)) === 1;
            default:
                return null;
        }
    }

    /**
     * @param list<array{id: string, parentId: ?string, type: string}> $conditions
     * @param array{id: string, parentId: ?string, type: string} $condition
     */
    private static function evaluate(array $conditions, array $condition): ?bool
    {
        return match ($condition['type']) {
            'alwaysValid' => self::ALWAYS_TRUE,
            'andContainer', 'orContainer', 'notContainer', 'xorContainer' => self::evaluateChildren($conditions, $condition['id'], $condition['type']),
            default => null,
        };
    }
}
