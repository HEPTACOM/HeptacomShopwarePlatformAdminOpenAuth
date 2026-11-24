<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Types\Types;
use Heptacom\AdminOpenAuth\Contract\ClientFeatureCheckerInterface;
use Heptacom\AdminOpenAuth\Contract\LoginInterface;
use Heptacom\AdminOpenAuth\Contract\Picture;
use Heptacom\AdminOpenAuth\Contract\RoleAssignment;
use Heptacom\AdminOpenAuth\Contract\User;
use Heptacom\AdminOpenAuth\Contract\UserEmailInterface;
use Heptacom\AdminOpenAuth\Contract\UserKeyInterface;
use Heptacom\AdminOpenAuth\Contract\UserResolverInterface;
use Heptacom\AdminOpenAuth\Contract\UserTokenInterface;
use Heptacom\AdminOpenAuth\Database\LoginDefinition;
use Heptacom\AdminOpenAuth\Database\UserKeyDefinition;
use Heptacom\AdminOpenAuth\Exception\InvalidUserIdentityException;
use Heptacom\AdminOpenAuth\Exception\UserEmailLinkNotAllowedException;
use Heptacom\AdminOpenAuth\Exception\UserMismatchException;
use Psr\Log\LoggerInterface;
use Shopware\Core\Defaults;
use Shopware\Core\Framework\Api\Acl\Role\AclUserRoleDefinition;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\MultiFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\PrefixFilter;
use Shopware\Core\Framework\Util\Random;
use Shopware\Core\Framework\Uuid\Uuid;
use Shopware\Core\Maintenance\User\Service\UserProvisioner;
use Shopware\Core\System\Language\LanguageCollection;
use Shopware\Core\System\Language\LanguageEntity;
use Shopware\Core\System\User\UserCollection;
use Shopware\Core\System\User\UserDefinition;

final readonly class UserResolver implements UserResolverInterface
{
    /**
     * @param EntityRepository<UserCollection> $userRepository
     * @param EntityRepository<LanguageCollection> $languageRepository
     */
    public function __construct(
        private EntityRepository $userRepository,
        private EntityRepository $languageRepository,
        private Connection $connection,
        private UserProvisioner $userProvisioner,
        private LoginInterface $login,
        private UserEmailInterface $userEmail,
        private UserKeyInterface $userKey,
        private UserTokenInterface $userToken,
        private ClientFeatureCheckerInterface $clientFeatureChecker,
        private MediaUploadService $mediaUploadService,
        private LoggerInterface $logger,
    ) {
    }

    public function resolve(User $user, string $state, string $clientId, Context $context): void
    {
        $this->assertValidIdentity($user);

        $stateUserId = $this->login->getUser($state, $context);
        $mappedUserId = $this->findUserIdByKey($user, $clientId, $context);
        $isNew = false;
        $isNewLink = false;

        if ($stateUserId !== null) {
            if ($mappedUserId !== null && $mappedUserId !== $stateUserId) {
                throw new UserMismatchException();
            }

            if ($mappedUserId === null && !$this->isConnectState($state)) {
                throw new UserMismatchException();
            }

            $isNewLink = $mappedUserId === null;
            $mappedUserId = $stateUserId;
        }

        if ($mappedUserId === null) {
            $mappedUserId = $this->findUserIdByEmail($user);
            $isNewLink = $mappedUserId !== null;
        }

        if ($mappedUserId === null) {
            $isNew = true;
            $mappedUserId = $this->provisionUser($user, $context);
        }

        $this->postUpdates($user, $mappedUserId, $state, $isNew, $isNewLink, $clientId, $context);
        $user->addArrayExtension('shopwareUser', ['id' => $mappedUserId]);
    }

    protected function assertValidIdentity(User $user): void
    {
        if (\trim($user->primaryKey) === '') {
            throw new InvalidUserIdentityException(InvalidUserIdentityException::REASON_MISSING_KEY);
        }

        if (\filter_var($user->primaryEmail, \FILTER_VALIDATE_EMAIL) === false) {
            throw new InvalidUserIdentityException(InvalidUserIdentityException::REASON_INVALID_EMAIL);
        }

        $user->emails = \array_values(\array_filter(
            $user->emails,
            static fn ($email): bool => \is_string($email) && \filter_var($email, \FILTER_VALIDATE_EMAIL) !== false
        ));
    }

    protected function postUpdates(
        User $user,
        string $userId,
        string $state,
        bool $isNew,
        bool $isNewLink,
        string $clientId,
        Context $context
    ): void {
        $tokenPair = $user->tokenPair;

        if ($this->clientFeatureChecker->canStoreUserTokens($clientId, $context) && $tokenPair !== null) {
            if (!empty($tokenPair->accessToken)) {
                $this->userToken->setToken($userId, $clientId, $tokenPair, $context);
            }
        }

        $this->userKey->add($userId, $user->primaryKey, $clientId, $context);

        if ($user->emailVerified === true) {
            foreach (\array_unique([$user->primaryEmail, ...$user->emails]) as $email) {
                if ($email !== '') {
                    $this->userEmail->add($userId, $email, $clientId, $context);
                }
            }
        }

        $this->login->setCredentials($state, $userId, $context);

        $userChangeSet = $this->getUserInfoChangeSet($user, $userId, $isNew, $clientId, $context);

        if ($isNewLink) {
            unset($userChangeSet['admin'], $userChangeSet['aclRoles']);
        }

        if (!$isNew && isset($userChangeSet['email']) && $this->isEmailUsedByOtherUser($userChangeSet['email'], $userId)) {
            unset($userChangeSet['email']);
        }

        $this->updateUser($userId, $userChangeSet, $isNew);
    }

    protected function findUserIdByKey(User $user, string $clientId, Context $context): ?string
    {
        return $this->userKey->searchUser($user->primaryKey, $clientId, $context)->first()?->getId();
    }

    /**
     * @throws UserEmailLinkNotAllowedException if a user with this address exists but must not be linked
     */
    protected function findUserIdByEmail(User $user): ?string
    {
        if ($user->primaryEmail === '') {
            return null;
        }

        $userId = $this->findUnlinkedLocalUserId($user->primaryEmail);

        if ($userId === null) {
            return null;
        }

        if ($user->emailVerified !== true || $this->isAdmin($userId)) {
            throw new UserEmailLinkNotAllowedException();
        }

        return $userId;
    }

    protected function provisionUser(User $user, Context $context): string
    {
        $criteria = new Criteria();
        $criteria->addFilter(new MultiFilter(MultiFilter::CONNECTION_OR, [
            new EqualsFilter('username', $user->primaryEmail),
            new EqualsFilter('email', $user->primaryEmail),
        ]));

        if ($this->userRepository->searchIds($criteria, $context)->firstId() !== null) {
            throw new UserEmailLinkNotAllowedException();
        }

        $password = Random::getAlphanumericString(254);
        $this->userProvisioner->provision($user->primaryEmail, $password, ['email' => $user->primaryEmail, 'admin' => 0]);

        $criteria = new Criteria();
        $criteria->addFilter(new EqualsFilter('username', $user->primaryEmail));
        $userId = $this->userRepository->searchIds($criteria, $context)->firstId();

        if ($userId === null) {
            throw new \RuntimeException('Provisioned user could not be found');
        }

        return $userId;
    }

    protected function findUnlinkedLocalUserId(string $email): ?string
    {
        $userId = $this->connection->fetchOne(
            'SELECT LOWER(HEX(`user`.`id`)) FROM `' . UserDefinition::ENTITY_NAME . '` `user`
            WHERE `user`.`email` = :email
                AND NOT EXISTS (SELECT 1 FROM `' . UserKeyDefinition::ENTITY_NAME . '` `user_key` WHERE `user_key`.`user_id` = `user`.`id`)
            LIMIT 1',
            ['email' => $email]
        );

        return \is_string($userId) ? $userId : null;
    }

    protected function isConnectState(string $state): bool
    {
        if (!Uuid::isValid($state)) {
            return false;
        }

        return $this->connection->fetchOne(
            'SELECT `type` FROM `' . LoginDefinition::ENTITY_NAME . '` WHERE `state` = :state',
            ['state' => Uuid::fromHexToBytes($state)]
        ) === 'connect';
    }

    protected function isEmailUsedByOtherUser(string $email, string $userId): bool
    {
        return $this->connection->fetchOne(
            'SELECT 1 FROM `' . UserDefinition::ENTITY_NAME . '` WHERE `email` = :email AND `id` <> :id',
            ['email' => $email, 'id' => Uuid::fromHexToBytes($userId)]
        ) !== false;
    }

    protected function isAdmin(string $userId): bool
    {
        return (bool) $this->connection->fetchOne(
            'SELECT `admin` FROM `' . UserDefinition::ENTITY_NAME . '` WHERE `id` = :id',
            ['id' => Uuid::fromHexToBytes($userId)]
        );
    }

    protected function findLocaleId(string $localeCode, Context $context): ?string
    {
        if (empty(\trim($localeCode))) {
            return null;
        }

        $filters = [
            new EqualsFilter('locale.code', $localeCode),
            new PrefixFilter('locale.code', $localeCode),
        ];

        foreach ($filters as $filter) {
            $criteria = new Criteria();
            $criteria->addFilter($filter);
            $criteria->setLimit(1);

            $language = $this->languageRepository->search($criteria, $context)->first();

            if ($language instanceof LanguageEntity) {
                return $language->getLocaleId();
            }
        }

        return null;
    }

    protected function getUserInfoChangeSet(User $user, string $userId, bool $isNew, string $clientId, Context $context): array
    {
        $userChangeSet = [];

        if (!$isNew && !$this->clientFeatureChecker->canKeepUserUpdated($clientId, $context)) {
            return $userChangeSet;
        }

        $userChangeSet['first_name'] = '';
        $userChangeSet['last_name'] = $user->displayName;

        if (!empty($user->firstName) && !empty($user->lastName)) {
            $userChangeSet['first_name'] = $user->firstName;
            $userChangeSet['last_name'] = $user->lastName;
        }

        $userChangeSet['avatar_id'] = $this->getAvatarId($user->picture, $context);

        if ($isNew || $user->emailVerified === true) {
            $userChangeSet['email'] = $user->primaryEmail;
        }

        $userChangeSet['time_zone'] = $user->timezone;
        $userChangeSet['locale_id'] = $this->findLocaleId($user->locale ?? '', $context);

        $roleAssignment = $user->getExtensionOfType('roleAssignment', RoleAssignment::class);
        if ($roleAssignment instanceof RoleAssignment) {
            $isAdministrator = $roleAssignment->isAdministrator
                || $this->keepsAdministrator($roleAssignment, $user, $userId, $isNew);
            $userChangeSet['admin'] = $isAdministrator;

            if (!$isAdministrator) {
                $userChangeSet['aclRoles'] = $roleAssignment->roleIds;
            }
        } else {
            $userChangeSet['admin'] = false;
            $userChangeSet['aclRoles'] = [];
        }

        return \array_filter($userChangeSet, static fn ($value) => $value !== null);
    }

    /**
     * Rules that are unconditional and not acknowledged only keep the administrator flag of existing administrators.
     */
    protected function keepsAdministrator(RoleAssignment $roleAssignment, User $user, string $userId, bool $isNew): bool
    {
        if ($roleAssignment->unacknowledgedAdministratorRules === []) {
            return false;
        }

        $isAdministrator = !$isNew && (bool) $this->connection->createQueryBuilder()
            ->select('admin')
            ->from(UserDefinition::ENTITY_NAME)
            ->where('id = :id')
            ->setParameter('id', Uuid::fromHexToBytes($userId))
            ->executeQuery()
            ->fetchOne();

        if (!$isAdministrator) {
            foreach ($roleAssignment->unacknowledgedAdministratorRules as $ruleId => $ruleClientId) {
                $this->logger->error('Rule would make the user administrator but has no conditions and was not acknowledged. The user does not become administrator. Review the rule in the client settings and acknowledge it if every user of the identity provider is meant to be administrator.', [
                    'ruleId' => $ruleId,
                    'clientId' => $ruleClientId,
                    'user' => $user->primaryKey,
                ]);
            }
        }

        return $isAdministrator;
    }

    protected function updateUser(string $userId, array $userChangeSet, bool $isNew): void
    {
        if (\count($userChangeSet) < 1) {
            return;
        }

        $aclRoles = $userChangeSet['aclRoles'] ?? null;
        unset($userChangeSet['aclRoles']);

        foreach ($userChangeSet as $key => $newValue) {
            if (\str_ends_with($key, '_id')) {
                $userChangeSet[$key] = Uuid::fromHexToBytes($newValue);
            }
        }

        // check with database if update is required
        if ($isNew || $this->isUserChanged($userId, $userChangeSet)) {
            $userChangeSet['updated_at'] = (new \DateTime())->format(Defaults::STORAGE_DATE_TIME_FORMAT);
            $this->connection->update(UserDefinition::ENTITY_NAME, $userChangeSet, ['id' => Uuid::fromHexToBytes($userId)], ['admin' => Types::BOOLEAN]);
        }

        // check if acl roles are changed
        if ($aclRoles !== null) {
            $this->updateAclRoles($userId, $aclRoles);
        }
    }

    protected function isUserChanged(string $userId, array $userChangeSet): bool
    {
        /** @var array<array-key, mixed>|false $user */
        $user = $this->connection->createQueryBuilder()
            ->select(...\array_keys($userChangeSet))
            ->from(UserDefinition::ENTITY_NAME)
            ->where('id = :id')
            ->setParameter('id', Uuid::fromHexToBytes($userId))
            ->executeQuery()
            ->fetchAssociative();

        if (!$user) {
            return true;
        }

        foreach ($userChangeSet as $key => $newValue) {
            if (\str_ends_with($key, '_id')) {
                $newValue = Uuid::fromBytesToHex($newValue);
            }

            if ($user[$key] !== $newValue) {
                return true;
            }
        }

        return false;
    }

    protected function updateAclRoles(string $userId, array $newAclRoles): void
    {
        $binUserId = Uuid::fromHexToBytes($userId);

        $currentAclRoleIds = $this->connection->createQueryBuilder()
            ->select('acl_role_id')
            ->from(AclUserRoleDefinition::ENTITY_NAME)
            ->where('user_id = :userId')
            ->setParameter('userId', $binUserId)
            ->executeQuery()
            ->fetchAllAssociative();

        $currentAclRoleIds = Uuid::fromBytesToHexList(\array_column($currentAclRoleIds, 'acl_role_id'));

        // delete old
        $toDelete = \array_diff($currentAclRoleIds, $newAclRoles);
        if (\count($toDelete) > 0) {
            $binToDelete = Uuid::fromHexToBytesList($toDelete);
            $this->connection->createQueryBuilder()
                ->delete(AclUserRoleDefinition::ENTITY_NAME)
                ->where('user_id = :userId')
                ->andWhere('acl_role_id IN (:aclRoleIds)')
                ->setParameter('userId', $binUserId)
                ->setParameter('aclRoleIds', $binToDelete, ArrayParameterType::STRING)
                ->executeStatement();
        }

        // insert new
        $toAdd = \array_diff($newAclRoles, $currentAclRoleIds);
        if (\count($toAdd) > 0) {
            foreach ($toAdd as $aclRoleId) {
                $this->connection->insert(
                    AclUserRoleDefinition::ENTITY_NAME,
                    [
                        'user_id' => $binUserId,
                        'acl_role_id' => Uuid::fromHexToBytes($aclRoleId),
                        'created_at' => (new \DateTime())->format(Defaults::STORAGE_DATE_TIME_FORMAT),
                    ]
                );
            }
        }
    }

    private function getAvatarId(?Picture $picture, Context $context): ?string
    {
        if ($picture === null) {
            return null;
        }

        $avatarId = $picture->getId();
        $binAvatarId = Uuid::fromHexToBytes($avatarId);

        $mediaExists = $this->connection->fetchOne(
            'SELECT id FROM media WHERE id = :id',
            ['id' => $binAvatarId]
        ) !== false;

        if ($mediaExists) {
            return $avatarId;
        }

        $imageData = $picture->getContent();
        if ($imageData !== '') {
            $tempFile = \tempnam(\sys_get_temp_dir(), 'avatar_');
            if ($tempFile !== false) {
                \file_put_contents($tempFile, $imageData);
                try {
                    $this->mediaUploadService->uploadFromLocalPath(
                        $tempFile,
                        $context,
                        new MediaUploadParameters(
                            id: $avatarId,
                            fileName: 'avatar_' . $avatarId . '.' . $picture->fileExtension
                        )
                    );
                } catch (\Throwable) {
                    // import failed, skip avatar assignment
                    return null;
                } finally {
                    \unlink($tempFile);
                }
            }
        }

        return $avatarId;
    }
}
