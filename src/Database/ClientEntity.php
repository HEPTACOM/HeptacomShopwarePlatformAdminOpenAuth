<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Database;

use Shopware\Core\Framework\DataAbstractionLayer\Entity;
use Shopware\Core\Framework\DataAbstractionLayer\EntityIdTrait;

final class ClientEntity extends Entity
{
    use EntityIdTrait;

    public ?string $name = null;

    public ?string $provider = null;

    public ?bool $active = null;

    public ?bool $login = null;

    public ?bool $connect = null;

    public ?bool $storeUserToken = null;

    public ?bool $keepUserUpdated = null;

    public ?bool $trustIdpEmails = null;

    public ?array $config = null;

    public ?array $secrets = null;

    public ?LoginCollection $logins = null;

    public ?UserEmailCollection $userEmails = null;

    public ?UserKeyCollection $userKeys = null;

    public ?UserTokenCollection $userTokens = null;

    public ?ClientRuleCollection $rules = null;

    /**
     * The configuration including the stored secrets. Only for internal use.
     */
    public function getConfigWithSecrets(): array
    {
        return ClientSecretCodec::merge($this->config ?? [], $this->secrets ?? []);
    }

    public function jsonSerialize(): array
    {
        $data = parent::jsonSerialize();

        unset($data['secrets']);

        if (\is_array($data['config'] ?? null)) {
            $data['config'] = ClientSecretCodec::mask($data['config'], $this->secrets ?? []);
        }

        return $data;
    }
}
