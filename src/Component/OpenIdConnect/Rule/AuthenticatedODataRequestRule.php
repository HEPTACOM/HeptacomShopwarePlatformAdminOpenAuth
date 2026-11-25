<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Component\OpenIdConnect\Rule;

use Heptacom\AdminOpenAuth\Component\Provider\OpenIdConnectClient;
use Heptacom\AdminOpenAuth\Contract\OAuthRuleScope;
use Heptacom\AdminOpenAuth\Contract\User;

class AuthenticatedODataRequestRule extends AuthenticatedRequestRule
{
    public const RULE_NAME = 'heptacomAdminOpenAuthAuthenticatedODataRequest';

    private const MAX_PAGES = 10;

    protected function executeAuthenticatedRequest(OpenIdConnectClient $client, User $user, OAuthRuleScope $scope): bool
    {
        $originalRequestUrl = $this->requestUrl;
        $page = 1;

        do {
            $nextUrl = null;

            $response = $this->performRequest($client, $user, $scope->getLogger());
            $validationResult = $this->validateResponse($response);

            if ($response !== null && !$validationResult) {
                $nextUrl = $this->getODataNextUrl($response);

                if ($nextUrl !== null) {
                    $this->requestUrl = $nextUrl;
                }
            }
        } while (!$validationResult && $nextUrl !== null && ++$page <= self::MAX_PAGES);

        if ($page > self::MAX_PAGES) {
            $scope->getLogger()->warning(
                'Stopped following OData pagination after reaching the page limit',
                [
                    'log_code' => 1795628948,
                    'request_url' => $originalRequestUrl,
                    'next_url' => $nextUrl,
                    'max_pages' => self::MAX_PAGES,
                    'user' => $user->primaryKey,
                ]
            );
        }

        $this->requestUrl = $originalRequestUrl;

        return $validationResult;
    }

    private function getODataNextUrl(string $response): ?string
    {
        try {
            $odataResponse = \json_decode($response, true, 512, \JSON_THROW_ON_ERROR);

            return $odataResponse['@odata.nextLink'] ?? null;
        } catch (\JsonException $e) {
            return null;
        }
    }
}
