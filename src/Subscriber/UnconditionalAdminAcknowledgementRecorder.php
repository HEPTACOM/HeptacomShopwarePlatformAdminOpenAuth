<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Subscriber;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Heptacom\AdminOpenAuth\Database\ClientRuleDefinition;
use Heptacom\AdminOpenAuth\Service\Rule\Action\RoleAssignment\RoleAssignmentAction;
use Psr\Log\LoggerInterface;
use Shopware\Core\Framework\Api\Context\AdminApiSource;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\Event\EntityWriteEvent;
use Shopware\Core\Framework\DataAbstractionLayer\Write\Command\InsertCommand;
use Shopware\Core\Framework\DataAbstractionLayer\Write\Command\UpdateCommand;
use Shopware\Core\Framework\DataAbstractionLayer\Write\Command\WriteCommand;
use Shopware\Core\Framework\Uuid\Uuid;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

final readonly class UnconditionalAdminAcknowledgementRecorder implements EventSubscriberInterface
{
    public function __construct(
        private Connection $connection,
        private LoggerInterface $logger,
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            EntityWriteEvent::class => 'recordAcknowledgements',
        ];
    }

    public function recordAcknowledgements(EntityWriteEvent $event): void
    {
        foreach ($event->getCommandsForEntity(ClientRuleDefinition::ENTITY_NAME) as $command) {
            if ((!$command instanceof InsertCommand && !$command instanceof UpdateCommand) || !$command->hasField('action_config')) {
                continue;
            }

            $config = \json_decode((string) ($command->getPayload()['action_config'] ?? ''), true);

            if (!\is_array($config)) {
                continue;
            }

            $previousConfig = $command instanceof UpdateCommand ? $this->getStoredConfig($command) : [];
            $wasAcknowledged = ($previousConfig[RoleAssignmentAction::ACKNOWLEDGED_KEY] ?? false) === true;
            $isAcknowledged = ($config[RoleAssignmentAction::ACKNOWLEDGED_KEY] ?? false) === true;

            unset($config[RoleAssignmentAction::ACKNOWLEDGEMENT_KEY]);

            if ($isAcknowledged && !$wasAcknowledged) {
                $acknowledgement = $this->describeAcknowledgement($event->getContext());
                $config[RoleAssignmentAction::ACKNOWLEDGEMENT_KEY] = $acknowledgement;

                $this->logger->notice('Rule that makes every user administrator was acknowledged', [
                    'log_code' => 1795873301,
                    'ruleId' => Uuid::fromBytesToHex($command->getPrimaryKey()['id']),
                    'acknowledgement' => $acknowledgement,
                ]);
            } elseif (isset($previousConfig[RoleAssignmentAction::ACKNOWLEDGEMENT_KEY])) {
                $config[RoleAssignmentAction::ACKNOWLEDGEMENT_KEY] = $previousConfig[RoleAssignmentAction::ACKNOWLEDGEMENT_KEY];
            }

            $command->addPayload('action_config', \json_encode($config, \JSON_THROW_ON_ERROR));
        }
    }

    private function getStoredConfig(WriteCommand $command): array
    {
        $storedConfig = $this->connection->fetchOne(
            'SELECT `action_config` FROM `' . ClientRuleDefinition::ENTITY_NAME . '` WHERE `id` = :id',
            ['id' => $command->getPrimaryKey()['id']],
            ['id' => ParameterType::BINARY]
        );
        $config = \is_string($storedConfig) ? \json_decode($storedConfig, true) : null;

        return \is_array($config) ? $config : [];
    }

    /**
     * Returns `null` for user and integration ids if the write did not come through the admin API, for example from the command line.
     *
     * @return array{acknowledgedAt: string, userId: ?string, username: ?string, name: ?string, admin: bool, roleNames: list<string>, integrationId: ?string}
     */
    private function describeAcknowledgement(Context $context): array
    {
        $source = $context->getSource();
        $userId = $source instanceof AdminApiSource ? $source->getUserId() : null;
        $user = false;
        $roleNames = [];

        if ($userId !== null) {
            $user = $this->connection->fetchAssociative(
                'SELECT `username`, `first_name`, `last_name`, `admin` FROM `user` WHERE `id` = :id',
                ['id' => Uuid::fromHexToBytes($userId)],
                ['id' => ParameterType::BINARY]
            );
            $roleNames = $this->connection->fetchFirstColumn(
                'SELECT `acl_role`.`name` FROM `acl_role` INNER JOIN `acl_user_role` ON `acl_user_role`.`acl_role_id` = `acl_role`.`id` WHERE `acl_user_role`.`user_id` = :id ORDER BY `acl_role`.`name`',
                ['id' => Uuid::fromHexToBytes($userId)],
                ['id' => ParameterType::BINARY]
            );
        }

        return [
            'acknowledgedAt' => (new \DateTimeImmutable())->format(\DATE_ATOM),
            'userId' => $userId,
            'username' => \is_array($user) ? (string) $user['username'] : null,
            'name' => \is_array($user) ? \trim($user['first_name'] . ' ' . $user['last_name']) : null,
            'admin' => \is_array($user) ? (bool) $user['admin'] : ($source instanceof AdminApiSource && $source->isAdmin()),
            'roleNames' => \array_values(\array_map('strval', $roleNames)),
            'integrationId' => $source instanceof AdminApiSource ? $source->getIntegrationId() : null,
        ];
    }
}
