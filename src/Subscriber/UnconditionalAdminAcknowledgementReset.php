<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Subscriber;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Heptacom\AdminOpenAuth\Database\ClientRuleConditionDefinition;
use Heptacom\AdminOpenAuth\Database\ClientRuleDefinition;
use Heptacom\AdminOpenAuth\Service\Rule\Action\RoleAssignment\RoleAssignmentAction;
use Heptacom\AdminOpenAuth\Service\Rule\UnconditionalAdminRuleDetector;
use Psr\Log\LoggerInterface;
use Shopware\Core\Framework\DataAbstractionLayer\Event\EntityWrittenContainerEvent;
use Shopware\Core\Framework\Uuid\Uuid;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

final readonly class UnconditionalAdminAcknowledgementReset implements EventSubscriberInterface
{
    public function __construct(
        private Connection $connection,
        private UnconditionalAdminRuleDetector $unconditionalAdminRuleDetector,
        private LoggerInterface $logger,
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            EntityWrittenContainerEvent::class => 'resetAcknowledgements',
        ];
    }

    public function resetAcknowledgements(EntityWrittenContainerEvent $event): void
    {
        if ($event->getEventByEntityName(ClientRuleDefinition::ENTITY_NAME) === null
            && $event->getEventByEntityName(ClientRuleConditionDefinition::ENTITY_NAME) === null
        ) {
            return;
        }

        $rows = $this->connection->createQueryBuilder()
            ->select('id', 'client_id', 'action_config')
            ->from(ClientRuleDefinition::ENTITY_NAME)
            ->where('action_name = :actionName')
            ->setParameter('actionName', RoleAssignmentAction::getName())
            ->fetchAllAssociative();

        $unconditionalRules = null;

        foreach ($rows as $row) {
            $config = \json_decode((string) $row['action_config'], true);

            if (!\is_array($config) || ($config[RoleAssignmentAction::ACKNOWLEDGED_KEY] ?? false) !== true) {
                continue;
            }

            $unconditionalRules ??= $this->unconditionalAdminRuleDetector->findRules();
            $ruleId = Uuid::fromBytesToHex($row['id']);

            if (\array_key_exists($ruleId, $unconditionalRules)) {
                continue;
            }

            $config[RoleAssignmentAction::ACKNOWLEDGED_KEY] = false;

            if (\is_array($config[RoleAssignmentAction::ACKNOWLEDGEMENT_KEY] ?? null)) {
                $config[RoleAssignmentAction::ACKNOWLEDGEMENT_KEY]['withdrawnAt'] = (new \DateTimeImmutable())->format(\DATE_ATOM);
            }

            $this->connection->executeStatement(
                'UPDATE `' . ClientRuleDefinition::ENTITY_NAME . '` SET `action_config` = :config WHERE `id` = :id',
                ['config' => \json_encode($config, \JSON_THROW_ON_ERROR), 'id' => $row['id']],
                ['id' => ParameterType::BINARY]
            );

            $this->logger->notice('Withdrew the acknowledgement of a rule that no longer makes every user administrator', [
                'log_code' => 1795788154,
                'ruleId' => $ruleId,
                'clientId' => Uuid::fromBytesToHex($row['client_id']),
            ]);
        }
    }
}
