<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service;

use Doctrine\DBAL\Connection;
use Heptacom\AdminOpenAuth\Contract\LoginInterface;
use Heptacom\AdminOpenAuth\Database\LoginCollection;
use Heptacom\AdminOpenAuth\Database\LoginDefinition;
use Heptacom\AdminOpenAuth\Database\LoginEntity;
use Shopware\Core\Defaults;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\MultiFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\NotFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\RangeFilter;
use Shopware\Core\Framework\Uuid\Uuid;

final readonly class Login implements LoginInterface
{
    /**
     * @param EntityRepository<LoginCollection> $loginsRepository
     */
    public function __construct(
        private EntityRepository $loginsRepository,
        private Connection $connection,
    ) {
    }

    public function setCredentials(string $state, string $userId, Context $context): bool
    {
        $criteria = new Criteria();
        $criteria->addFilter(new EqualsFilter('state', $state));
        $criteria->addFilter(new EqualsFilter('oneTimeTokenHash', null));
        $criteria->addFilter(new RangeFilter('expiresAt', [
            RangeFilter::GTE => (new \DateTime())->format(Defaults::STORAGE_DATE_TIME_FORMAT),
        ]));
        $criteria->addFilter(new MultiFilter(MultiFilter::CONNECTION_OR, [
            new EqualsFilter('expectedUserId', null),
            new EqualsFilter('expectedUserId', $userId),
        ]));
        $ids = $this->loginsRepository->searchIds($criteria, $context);
        $update = [];

        foreach ($ids->getIds() as $id) {
            $update[] = [
                'id' => $id,
                'userId' => $userId,
                'completedAt' => (new \DateTime())->format(Defaults::STORAGE_DATE_TIME_FORMAT),
            ];
        }

        $this->loginsRepository->update($update, $context);

        return $ids->getTotal() > 0;
    }

    public function createOneTimeToken(string $state, Context $context): ?string
    {
        $criteria = new Criteria();
        $criteria->addFilter(new EqualsFilter('state', $state));
        $criteria->addFilter(new EqualsFilter('oneTimeTokenHash', null));
        $criteria->addFilter(new NotFilter(NotFilter::CONNECTION_AND, [
            new EqualsFilter('userId', null),
        ]));
        $criteria->addFilter(new RangeFilter('expiresAt', [
            RangeFilter::GTE => (new \DateTime())->format(Defaults::STORAGE_DATE_TIME_FORMAT),
        ]));
        $id = $this->loginsRepository->searchIds($criteria, $context)->firstId();

        if ($id === null) {
            return null;
        }

        $oneTimeToken = \bin2hex(\random_bytes(32));

        $this->loginsRepository->update([[
            'id' => $id,
            'oneTimeTokenHash' => LoginBrowserBinding::hash($oneTimeToken),
            'expiresAt' => \date_create()
                ->setTimestamp(\time() + LoginDefinition::ONE_TIME_TOKEN_EXPIRY)
                ->format(Defaults::STORAGE_DATE_TIME_FORMAT),
        ]], $context);

        return $oneTimeToken;
    }

    public function pop(string $oneTimeToken, Context $context): ?LoginEntity
    {
        if ($oneTimeToken === '') {
            return null;
        }

        $criteria = new Criteria();
        $criteria->addAssociation('user');
        $criteria->addFilter(new EqualsFilter('oneTimeTokenHash', LoginBrowserBinding::hash($oneTimeToken)));
        $criteria->addFilter(new NotFilter(NotFilter::CONNECTION_AND, [
            new EqualsFilter('userId', null),
        ]));
        $criteria->addFilter(new RangeFilter('expiresAt', [
            RangeFilter::GTE => (new \DateTime())->format(Defaults::STORAGE_DATE_TIME_FORMAT),
        ]));

        $login = $this->loginsRepository->search($criteria, $context)->getEntities()->first();

        if (!$login instanceof LoginEntity) {
            return null;
        }

        $deleted = $this->connection->delete(LoginDefinition::ENTITY_NAME, ['id' => Uuid::fromHexToBytes($login->getId())]);

        return $deleted === 1 ? $login : null;
    }

    public function getUser(string $state, Context $context): ?string
    {
        $criteria = new Criteria();
        $criteria->addFilter(new EqualsFilter('state', $state));
        $criteria->addFilter(new RangeFilter('expiresAt', [
            RangeFilter::GTE => (new \DateTime())->format(Defaults::STORAGE_DATE_TIME_FORMAT),
        ]));
        /** @var LoginCollection $logins */
        $logins = $this->loginsRepository->search($criteria, $context)->getEntities();
        $first = $logins->first();

        return $first === null ? null : ($first->expectedUserId ?? $first->userId);
    }
}
