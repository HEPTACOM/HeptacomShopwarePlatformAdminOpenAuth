<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\Provider;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Heptacom\AdminOpenAuth\Database\ClientDefinition;
use Heptacom\AdminOpenAuth\Database\ClientSecretCodec;
use Shopware\Core\Framework\Api\Sync\SyncOperation;
use Shopware\Core\Framework\DataAbstractionLayer\EntityDefinition;
use Shopware\Core\Framework\DataAbstractionLayer\Write\EntityWriterInterface;
use Shopware\Core\Framework\DataAbstractionLayer\Write\WriteContext;
use Shopware\Core\Framework\DataAbstractionLayer\Write\WriteResult;
use Shopware\Core\Framework\Uuid\Uuid;

/**
 * Moves the secrets of a written client configuration into the write-only `secrets` field.
 * Secrets that are missing, empty or the marker keep their stored value.
 */
final class ClientSecretsEntityWriterDecorator implements EntityWriterInterface
{
    public function __construct(
        private readonly EntityWriterInterface $decorated,
        private readonly Connection $connection,
        private readonly string $appSecret
    ) {
    }

    public function sync(array $operations, WriteContext $context): WriteResult
    {
        foreach ($operations as $operation) {
            if ($operation instanceof SyncOperation
                && $operation->getEntity() === ClientDefinition::ENTITY_NAME
                && $operation->getAction() === SyncOperation::ACTION_UPSERT
            ) {
                $operation->replacePayload($this->prepare($operation->getPayload()));
            }
        }

        return $this->decorated->sync($operations, $context);
    }

    public function upsert(EntityDefinition $definition, array $rawData, WriteContext $writeContext): array
    {
        return $this->decorated->upsert($definition, $this->prepareFor($definition, $rawData), $writeContext);
    }

    public function insert(EntityDefinition $definition, array $rawData, WriteContext $writeContext): array
    {
        return $this->decorated->insert($definition, $this->prepareFor($definition, $rawData), $writeContext);
    }

    public function update(EntityDefinition $definition, array $rawData, WriteContext $writeContext): array
    {
        return $this->decorated->update($definition, $this->prepareFor($definition, $rawData), $writeContext);
    }

    public function delete(EntityDefinition $definition, array $rawData, WriteContext $writeContext): WriteResult
    {
        return $this->decorated->delete($definition, $rawData, $writeContext);
    }

    private function prepareFor(EntityDefinition $definition, array $rawData): array
    {
        if ($definition->getEntityName() !== ClientDefinition::ENTITY_NAME) {
            return $rawData;
        }

        return $this->prepare($rawData);
    }

    private function prepare(array $rows): array
    {
        $existing = $this->loadSecrets($rows);

        foreach ($rows as &$row) {
            if (!\is_array($row)) {
                continue;
            }

            // the secrets field is only ever derived from the configuration
            unset($row['secrets']);

            if (!\is_array($row['config'] ?? null)) {
                continue;
            }

            $extracted = ClientSecretCodec::extract($row['config']);
            $secrets = $existing[\is_string($row['id'] ?? null) ? \mb_strtolower($row['id']) : ''] ?? [];

            foreach ($extracted['unset'] as $key) {
                unset($secrets[$key]);
            }

            $secrets = \array_merge($secrets, $extracted['set']);

            if (isset($extracted['set']['serviceProviderPrivateKey'])) {
                $secrets['serviceProviderPrivateKey'] = ClientSecretCodec::encryptPrivateKey(
                    $extracted['set']['serviceProviderPrivateKey'],
                    $this->appSecret
                );
            }

            $row['config'] = $extracted['config'];
            $row['secrets'] = $secrets;
        }

        return $rows;
    }

    /**
     * @return array<string, array<string, string>>
     */
    private function loadSecrets(array $rows): array
    {
        $ids = [];

        foreach ($rows as $row) {
            if (\is_array($row) && \is_string($row['id'] ?? null) && Uuid::isValid($row['id'])) {
                $ids[] = Uuid::fromHexToBytes($row['id']);
            }
        }

        if ($ids === []) {
            return [];
        }

        $stored = $this->connection->fetchAllKeyValue(
            'SELECT LOWER(HEX(`id`)), `secrets` FROM `heptacom_admin_open_auth_client` WHERE `id` IN (:ids)',
            ['ids' => $ids],
            ['ids' => ArrayParameterType::BINARY]
        );

        $result = [];

        foreach ($stored as $id => $secrets) {
            $decoded = \is_string($secrets) ? \json_decode($secrets, true) : null;
            $result[(string) $id] = \is_array($decoded) ? $decoded : [];
        }

        return $result;
    }
}
