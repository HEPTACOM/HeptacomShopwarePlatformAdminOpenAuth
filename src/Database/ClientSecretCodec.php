<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Database;

/**
 * Separates the write-only secrets from the client configuration.
 *
 * Secrets are stored in the not API-aware `secrets` field. The configuration keeps the secret keys as empty strings
 * and the API only ever shows a marker for a secret that is set.
 */
final class ClientSecretCodec
{
    public const MARKER = '********';

    private const FLAT_KEYS = ['clientSecret', 'serviceProviderPrivateKey'];

    private const KEYCLOAK_JSON = 'keycloakOidcJson';

    private const KEYCLOAK_SECRET = 'keycloakClientSecret';

    /**
     * @return array{config: array<string, mixed>, set: array<string, string>, unset: list<string>}
     */
    public static function extract(array $config): array
    {
        $set = [];
        $unset = [];

        foreach (self::FLAT_KEYS as $key) {
            if (!\array_key_exists($key, $config)) {
                continue;
            }

            if (\is_string($config[$key]) && $config[$key] !== '' && $config[$key] !== self::MARKER) {
                $set[$key] = $config[$key];
            }

            $config[$key] = '';
        }

        if (\array_key_exists(self::KEYCLOAK_JSON, $config)) {
            $json = self::decodeKeycloak($config[self::KEYCLOAK_JSON]);

            if ($json === null) {
                if ($config[self::KEYCLOAK_JSON] === '' || $config[self::KEYCLOAK_JSON] === null) {
                    $unset[] = self::KEYCLOAK_SECRET;
                }
            } else {
                $secret = $json['credentials']['secret'] ?? null;

                if (!\is_string($secret) || $secret === '') {
                    $unset[] = self::KEYCLOAK_SECRET;
                } elseif ($secret !== self::MARKER) {
                    $set[self::KEYCLOAK_SECRET] = $secret;
                }

                if (\is_string($secret)) {
                    $json['credentials']['secret'] = '';
                    $config[self::KEYCLOAK_JSON] = self::encodeKeycloak($json);
                }
            }
        }

        return ['config' => $config, 'set' => $set, 'unset' => $unset];
    }

    /**
     * Replaces every secret by the marker, even those that are still stored in the configuration (legacy data).
     */
    public static function mask(array $config, array $secrets): array
    {
        foreach (self::FLAT_KEYS as $key) {
            if (!\array_key_exists($key, $config)) {
                continue;
            }

            if (self::isFilled($secrets[$key] ?? null) || self::isFilled($config[$key])) {
                $config[$key] = self::MARKER;
            }
        }

        $json = self::decodeKeycloak($config[self::KEYCLOAK_JSON] ?? null);

        if ($json !== null && (self::isFilled($secrets[self::KEYCLOAK_SECRET] ?? null) || self::isFilled($json['credentials']['secret'] ?? null))) {
            $json['credentials']['secret'] = self::MARKER;
            $config[self::KEYCLOAK_JSON] = self::encodeKeycloak($json);
        }

        return $config;
    }

    /**
     * Adds the stored secrets to the configuration for internal use. Values in the configuration win.
     */
    public static function merge(array $config, array $secrets): array
    {
        foreach (self::FLAT_KEYS as $key) {
            if (!self::isFilled($config[$key] ?? null) && self::isFilled($secrets[$key] ?? null)) {
                $config[$key] = $secrets[$key];
            }
        }

        $json = self::decodeKeycloak($config[self::KEYCLOAK_JSON] ?? null);

        if ($json !== null && !self::isFilled($json['credentials']['secret'] ?? null) && self::isFilled($secrets[self::KEYCLOAK_SECRET] ?? null)) {
            $json['credentials']['secret'] = $secrets[self::KEYCLOAK_SECRET];
            $config[self::KEYCLOAK_JSON] = self::encodeKeycloak($json);
        }

        return $config;
    }

    /**
     * Encrypts a private key with the passphrase unless it already is encrypted or cannot be parsed.
     */
    public static function encryptPrivateKey(string $privateKey, string $passphrase): string
    {
        if ($passphrase === '' || $privateKey === '' || \str_contains($privateKey, 'ENCRYPTED')) {
            return $privateKey;
        }

        $resource = @\openssl_pkey_get_private($privateKey);

        if ($resource === false || !\openssl_pkey_export($resource, $encrypted, $passphrase)) {
            return $privateKey;
        }

        return $encrypted;
    }

    private static function isFilled(mixed $value): bool
    {
        return \is_string($value) && $value !== '';
    }

    private static function decodeKeycloak(mixed $value): ?array
    {
        if (!\is_string($value) || $value === '') {
            return null;
        }

        $json = \json_decode($value, true);

        return \is_array($json) ? $json : null;
    }

    private static function encodeKeycloak(array $json): string
    {
        return (string) \json_encode($json, \JSON_PRETTY_PRINT | \JSON_UNESCAPED_SLASHES | \JSON_UNESCAPED_UNICODE);
    }
}
