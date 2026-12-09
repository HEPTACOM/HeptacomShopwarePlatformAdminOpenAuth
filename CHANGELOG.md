# Unreleased

**Fixed**

* Fixed SSO login of inactive users on Shopware before 6.7.13.0, where Shopware itself still allows them to log in. The check is now applied from Shopware 6.7.13.0 on, as the core enforces it from there
* Fixed a spent `state` of a failed login being sent again on retry, which led to an "Expired" error

# 9.3.0

**Added**

* Added recording of SAML2 assertions ID per client until it expires
* Added interface `\Heptacom\AdminOpenAuth\Contract\Client\RequestHostRestrictionContract` to restrict HTTP requests to allowed hosts
* Added error code `1763600001`, when a host outside of the list is tried to be used
* Added error code `1795629378`, when a one-time token is redeemed in a different browser than the one that started the login, and a notification in the administration asking to restart the login in this browser
* Added error code `1795701277` and a warning log entry, when a one-time token is redeemed on a different host than the one that started the login, and a notification in the administration with a link to the administration on that host
* Added `LoginInterface::createOneTimeToken()` to provide a separate, short-lived one-time token for each login. *Only affects own implementations of `LoginInterface`*
* Added cookie `heptacom_admin_open_auth_binding` to the admin login process
* Added a confirmation when saving a rule that makes every user an administrator
* Added a warning log entry on login whenever such a rule grants administrator rights
* Added the rule setting `unconditionalAdminAcknowledged` to the action configuration of role assignment rules. A migration sets it to `false` for all rules that are affected at update time. A rule that is new or changed to this shape without the setting is treated as not acknowledged
* Added recording of timings in password confirm dialog for potential debug sessions
* Added new APP_SECRET encrypted secret field for client configuration for complex security requirements
* Added table `heptacom_admin_open_auth_sso_refresh_token` to remember the SSO login time of refresh tokens
* Added plugin setting `maxSsoSessionLifetime` (default: 12 hours) to allow for the force of a daily re-login. *Affects all SSO logins: unless the value is changed, a new login is needed after 12 hours*
* Added setting "Additional administration hosts" (`additionalAllowedHosts`) to list further host names under which the administration may be reached
* Added provider setting `trustIdpEmails` ("Trust unconfirmed email addresses") to fine-tune the compatibility with identity providers, that do not tell whether an email address is verified (e.g. SAML2, Jira, Microsoft Entra ID). It is enabled for existing providers and disabled for new ones
* Added `User::$emailVerified`, which the OpenID Connect client fills from the `email_verified` claim
* Added error code `HEPTACOM_ADMIN_OPEN_AUTH__USER_EMAIL_LINK_NOT_ALLOWED`, when a login matches an existing user, that has to connect the provider in the user profile first

**Changed**

* Raised the dependency constraint `onelogin/php-saml: ^4.5.0` to bump minimum version
* Changed the permission label of the SSO providers to point out, that editing them is comparable to administrator permissions
* Changed the editor permission of the SSO providers to include reading users and roles
* Raised the minimum version of dependency `mtdowling/jmespath.php: ^2.9.4` to bump minimum version
* Changed SAML2 assertion to only accept the `SAMLResponse` and `RelayState` from the POST body instead of the query string. *Only affects identity providers that send the response via GET*
* Changed Microsoft Entra OIDC to limit its own requests to `graph.microsoft.com`
* Changed Jira OAuth to limit its own requests to `api.atlassian.com` and `auth.atlassian.com`
* Limited `@odata.nextLink` pagination of the OData request rules to 10 pages
* Changed `LoginInterface::pop()` to expect the new one-time token instead of the state and to be used for login and confirmation. *Only affects own calls or implementations of `LoginInterface`*
* Changed role assignment rules that make every user an administrator to need an acknowledgement
* Added route ACL hints like the DAL checks so routes exit with a better error message
* Changed integration of user profile to match the Shopware standard on linked clients
* Changed the import of user pictures to be compatible with `RequestHostRestrictionContract`
* Changed OpenID Connect logs to pass the exception as log context instead of its stack trace, so monitoring integrations can pick it up
* Changed the user matching on login to prefer the existing link of the identity to the provider. The email address is only used on the first login of an identity and only when it is verified or trusted by the provider setting. *Only affects the first login of an identity with an unconfirmed email address on providers that are not trusted*
* Changed the user matching to link administrators and users, that are already linked to an identity, only by connecting the provider in their user profile. *Only affects users who log in with another provider*
* Changed the login, that links an existing user to a provider, to keep the administrator flag and roles of the user. *Only affects the first login of an existing user through a provider*
* Changed the email rule condition to match verified or trusted email addresses only. *No effect on existing providers, as `trustIdpEmails` is enabled for them*
* Changed the SAML2 client to use the first value of the email attribute only. *Only affects SAML2 providers that send multiple email addresses*
* Changed `UserEmailInterface::searchUser` to require the client id. *Only affects own calls or implementations of `UserEmailInterface`*
* Changed display of the password settings in the user profile and the password confirmation for users without requiring permission to read the system configuration
* Changed the redirect after login to expect the same active identity provider the login was started with

**Removed**

* Removed support for `robrichards/xmlseclibs` below 4.0.1 by adding a conflict with `robrichards/xmlseclibs: <4.0.1`. *Only affects projects that pin an older version*

**Fixed**

* Changed rule conditions on attributes with multiple values (SAML2 role, e-mail addresses, Microsoft Entra ID groups): `!=` now matches when none of the values is in the list, `=` matches when at least one value is in the list. *Only affects rules that use `!=` on these attributes*
* Fixed login with an identity provider response lacking a user identifier or a valid e-mail address to ensure Shopware will receive an e-mail address
* Changed SAML2 provider setting `requestedAuthnContext` for complex identity providers
* Changed redirects for all flows to work with the new hosts setting and the existing unified redirect domain
* Changed usage of Entity-ID and ACS-URL for JumpCloud and SAML2 flows to work with the new hosts setting and the existing unified redirect domain
* Fixed connecting a provider in the user profile, when the email addresses differ
* Fixed linking and confirming identity providers in the user profile for users without permissions on the identity provider configuration
* Fixed an error message after login for non-RFC-3986-compliant values of the `redirectTo` parameter
* Fixed the one-time token grant issuing an access token to an inactive user. Shopware 6.7.13 and later reject that token on every API request, which left the administration blank after an SSO login; the grant now refuses with `invalid_credentials` like the password grant does. See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/66)
* Fixed the administration login page ignoring a failed one-time token exchange. It now shows the same notification as a failed password login and drops the `state` parameter, so a reload does not retry it. See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/66)
* Fixed the SSO login always landing on the administration start page; it now opens the page the user originally requested, e.g. a deep link to an order or customer, like the password login does. See [Tschasmine's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/67)
* Fixed handing out a one-time token to parallel requests, so only one request receives the login
* Fixed login failing with `Column 'refresh_token' cannot be null` when the identity provider returns no refresh token and the setting to store user access keys is enabled. See [GitHub issue #64](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/issues/64)

# 9.2.0

**Added**

* Added provider setting `fetchPicture` to OpenID Connect and Microsoft Entra ID to import the user picture from the identity provider as avatar of the administration user. See [tinect's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/52)
* Added `User::$picture` to pass a downloaded user picture from a client to the user resolver. See [tinect's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/52)
* Added `ClientLoaderInterface::loadFromCriteria` to load a client by criteria instead of by id only, throwing the new `LoadClientCriteriaNotFoundException` when nothing matches. Custom implementations of `ClientLoaderInterface` have to implement it

**Changed**

* Changed SAML2 logs to pass the exception as log context instead of its stack trace, so monitoring integrations can pick it up. See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/62)
* Changed the SAMLResponse verification to also log the response error of the identity provider, which names the cause behind the failed check. See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/62)
* Changed visual area to allow more space to render complex rule editor forms in dynamic role assignment card

**Removed**

* Removed array extension `picture` on `User` from the OpenID Connect client, which only contained the picture URL; use `User::$picture` instead. See [tinect's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/52)

**Fixed**

* Fixed rendering of JMES path documentation link
* Fixed entering URL for external URL rule configuration (GitHub Issue #63)
* Fixed `TypeError` in the login rule execution when a client has no rule association loaded or no `oauthClient` extension set (library usage only). See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/58)
* Fixed missing SSO login buttons on the administration login page since Shopware 6.7.15
* Fixed the forgot password link still being shown on the administration login page since Shopware 6.7.15, when `denyPasswordLogin` is enabled
* Fixed the headline of the administration login page being hidden, when `denyPasswordLogin` is enabled

# 9.1.1

**Fixed**

* Converted active parts (CSS) in SVG assets to SVG attributes to match Community Store validation
* Fixed PHP deprecation in `ClientAuthorizationMiddleware` by moving the optional `$clientScopes` constructor parameter after the required `$cache` parameter
* Fixed `redirectTo` validation in the remote login route to also reject protocol-relative urls. See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/57)
* Fixed `StateResolver` returning the payload of an already expired login. See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/57)
* Fixed the redirect route accepting an expired or unknown login state, it now throws `RedirectReceiveInvalidStateException`. See [Nicky Gerritsen - Let's Talk's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/57)

# 9.1.0

**Added**

* Added configuration options `enableUnifiedRedirectDomain` and `unifiedRedirectDomain` to allow using one unified domain for the IdP redirect to the shop. (copied from 8.1.0)
* Added card to user detail page in administration to show the SSO state of a user. See [tinect's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/47)
* Added `AuthorizedHttpClientFactory` for creating authorized, PSR-18 compatible HTTP clients using the user's access token or the configured client credentials

**Changed**

* Changed logs to use the channel `heptacom_admin_open_auth` instead of the default channel

**Fixed**

* Fixed shopware/core version constraint to disallow major updates. See [tinect's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/44)
* Fixed plugin boot failure on Shopware 6.7.11 caused by `McpAuthenticationListener` receiving the decorated `OneTimeTokenClientRepository` instead of the concrete `ClientRepository` it requires (GitHub Issue #56)
* Fixed issues when using Shopware with a custom `SHOPWARE_ADMINISTRATION_PATH_NAME` (GitHub Issue #45)
* Implement more strict validation of JWT signatures, previously received by the IdP
* Fixed incomplete client validation
* Fixed incomplete early verification of login expiry
* Fixed incomplete active check in `ClientFeatureChecker`
* Fixed OIDC provider to not emit dynamic property warnings
* Store user tokens only if an access token exists. Prior the refresh token was required.

**Removed**

* Remove `ClientFeatureCheckerInterface::canUsersBecomeAdmin` as it's unused since v6.0.0

# 9.0.0

**Added**

* Added Shopware 6.7 compatibility with related dependencies

**Fixed**

* Fixed criteria using an outdated association

**Removed**

* Removed Shopware 6.6 compatibility

# 8.1.0

**Added**

* Added configuration options `enableUnifiedRedirectDomain` and `unifiedRedirectDomain` to allow using one unified domain for the IdP redirect to the shop. (copied from 9.1.0)

**Fixed**

* Fixed issues when using Shopware with a custom `SHOPWARE_ADMINISTRATION_PATH_NAME` (GitHub Issue #45)

# 8.0.0

**Added**

* Added extensible login actions to allow custom actions after a successful login
* Added `bcmath` and `gmp` to suggested php extensions in `composer.json` (GitHub Issue #5)
* Added configuration to automatically redirect users to the identity provider for login
* Added ID-Token condition for OpenID Connect based providers (GitHub Issue #34)

**Changed**

* Refactored role assignment rules to use the new login actions
* Replaced deprecated JWT libraries (`web-token/jwt-core`, `web-token/jwt-signature*`) with replacement library (`web-token/jwt-library`) (GitHub Issue #29)
* Changed user creation to create new users without admin privileges. The privileges are applied later in the login process. (GitHub Issue #12)
* Technically renamed Azure AD to Entra ID (see deprecations from [v7.0.0](#700))

**Fixed**

* Removed soft-dependency onto Shopware Storefront to allow usage in headless-only projects (GitHub Issue #37)

# 7.1.1

**Fixed**

* Fixed issues when using Shopware with a custom `SHOPWARE_ADMINISTRATION_PATH_NAME` (GitHub Issue #45)

# 7.1.0

**Added**

* Added configuration options `enableUnifiedRedirectDomain` and `unifiedRedirectDomain` to allow using one unified domain for the IdP redirect to the shop. (copied from 9.1.0)

# 7.0.2

**Changed**

* Changed default value for `keepUserUpdated` to `true` in the client configuration, applied from [6.0.5](#605)

**Fixed**

* Fixed a bug causing the login process to terminate in some cases, after the redirect from the identity provider back to Shopware (GitHub Issues #26, #28, #31)
* Fixed broken installations when after execution of `database:migrate-destructive`, applied from [6.0.4](#604) and [6.0.5](#605) (GitHub Issue #36)

# 7.0.1

**Added**

* Added authenticated OData request condition for OpenID Connect based providers

**Fixed**

* Fixed false negative validations for group ids condition in Microsoft Entra ID provider if too many groups are assigned to a user in Entra ID (GitHub Issue #27)
* Changed field type for additional scopes in oauth based providers to fix scopes not being saved. (GitHub issue #33)
* Fixed incomplete implementation in `\Heptacom\AdminOpenAuth\Exception\UserMismatchException` (GitHub issue #33)

# 7.0.0

**Added**

* Added Shopware 6.6 compatibility with related dependencies

**Changed**

* Renamed Microsoft Azure to Microsoft Entra ID (only translations for now; see deprecations)

**Removed**

* Removed Shopware 6.5 compatibility

**Deprecated**

* The Microsoft Azure provider will be technically renamed to Microsoft Entra ID in version 8.0.0

# 6.0.5

**Fixed**

* Fixed deleted `keep_user_updated` column in case of `database:migrate-destructive` (GitHub Issue #36)

# 6.0.4

*This version was revoked due to a bug. Please use 6.0.5 or later instead.*

**Added**

* Added authenticated OData request condition for OpenID Connect based providers (copied from 7.0.0)

**Fixed**

* Fixed false negative validations for group ids condition in Microsoft Entra ID provider if too many groups are assigned to a user in Entra ID (GitHub Issue #27, copied from 7.0.0)
* Fixed a bug causing the login process to terminate in some cases, after the redirect from the identity provider back to Shopware (GitHub Issues #26, #28, #31)
* Fixed broken installations when after execution of `database:migrate-destructive` (GitHub Issue #36)

# 6.0.3

**Fixed**

* Fixed compatibility issue with Shopware 6.5.8.8. See [Johannes's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/23)

# 6.0.2

**Fixed**

* Amend typo in German snippets `heptacomAdminOpenAuthClient.providerFields.microsoft_azure_oidc.clientSecret` and `heptacomAdminOpenAuthClient.providerFields.jira.clientSecret`. See [Niklas Wolf's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/21)
* Fixed Github issue #20 with Shopware provided URL field changing inputs in the configuration by using a custom URL field to allow usage of [goauthentik.io](https://goauthentik.io)

# 6.0.1

**Removed**

* Removed Symfony dependencies in the plugin `composer.json`, as these are already included in the Shopware core.

# 6.0.0

**Added**

* Added dynamic role assignment using configurable rules for clients
* Added roles to attribute mapping in SAML2 and JumpCloud provider
* Added authenticated request condition for OpenID Connect based providers
* Added group ids condition to Microsoft Azure OIDC provider
* Added `User.Read` scope to Microsoft Azure OIDC provider. This is required for the group ids condition to work.

**Fixed**

* Fixed issue in migration `Migration1685517455SetExpiredAndTypeToRequiredFields` causing issues in MariaDB installations
* Fixed update of assigned roles when `keepUserUpdated` is active

**Removed**

* Removed the static role assignment for clients. The static assignment will be automatically migrated to a rule for the dynamic assignment.
* Removed the config value `redirectUri` that is deprecated since [v3.0.2](#302) and was originally scheduled for removal in [v5.0.0](#500)

# 5.0.0

**Added**

* Added Shopware 6.5 compatibility with related dependencies
* Added download metadata button to `heptacom-admin-open-auth-client-edit-page` component
* Added configuration option `requestedAuthnContext` to SAML2 provider
* Added plugin configuration option `denyPasswordLogin` to disable password login #14
* Added popup block check for user confirmation modals, that allows more seamless confirmation flow

**Changed**

* Changed provider settings to have it's own component instead of overwriting `heptacom-admin-open-auth-client-edit-page`
* Changed `view/administration/index-js.html.twig` to only check for relevant route matches
* Changed `view/administration/index-js.html.twig` to allow login in `sw-inactivity-login`
* Changed login payload to store the requested redirect url
* Changed loading of custom Admin Vue components to asynchronous loading
* Changed SAML provider to disable the requested authn context by default

**Removed**

* Removed Shopware 6.4 compatibility
* Removed dependency `heptacom/open-auth` and ship its components with the plugin
* Removed Microsoft Azure (non OIDC) and the required dependency `thenetworg/oauth2-azure`
* Removed `\Heptacom\AdminOpenAuth\Contract\TokenRefresherInterface` and implementation `\Heptacom\AdminOpenAuth\Service\TokenRefresher`

**Security**

* Prevent confirmation of another allowed user of the same identity provider, that is not the same user as the currently logged in one, and therefore prevent follow up confirmation and actions

# 4.3.0-beta.2

**Fixed**

* Fixed `administration.heptacom.admin_open_auth.confirm` route by setting a default value for `expiresAt`

# 4.3.0-beta.1

**Added**

* Added `type` to login states to allow different behaviour per intended action
* Added `expiresAt` to login states to remove unused login states after their underlying `authorization_code` should have expired already
* Added `LoginsCleanupTask` to cleanup expired login states

**Fixed**

* Fixed usage of DBAL typed payload for non-admin users. See [AndreasA's contribution on GitHub](https://github.com/HEPTACOM/HeptacomShopwarePlatformAdminOpenAuth/pull/8)

# 4.2.1

* Fixed a bug causing the role assignment to fail and throw an exception

# 4.2.0

* Added client configuration to assign default roles to new non admin users
* Added client configuration to always update the user on login with data from the IDP
* Changed `views/administration/heptacom-admin-open-auth/page/confirm.html.twig` to immediately close the window after local storage item was set
* Changed `Heptacom\AdminOpenAuth\Service\UserResolver` and `Heptacom\AdminOpenAuth\Component\Provider\OpenIdConnectClient::getUser` to add more data to the user (e.g. locale and timezone)
* Fixed `Heptacom\AdminOpenAuth\Controller\AdministrationController::createClient` issues by adding default values in `Heptacom\AdminOpenAuth\Database\ClientDefinition`
* Changed composer dependency constraint of "thenetworg/oauth2-azure" from "^1.4" to "^1.4 | ^2.0" to support projects with PHP 8.0 as minimum version (thanks to Hans Höchtl @hhoechtl)
* Added generic SAML2 provider
* Added JumpCloud provider

# 4.1.0

**Added**

* Add flag to client configurations to disable users role elevation to admin
* Add OpenID Connect provider
* Add Microsoft Azure OIDC provider, using the OpenID Connect provider instead of the external `thenetworg/azure-oauth2` library
* Add Google Cloud provider
* Add Keycloak provider
* Add OneLogin provider
* Add Okta provider
* Add Cidaas provider
* Add help link to `heptacom-admin-open-auth-client-edit-page`
* Add Vue user verification component `heptacom-admin-open-auth-user-confirm-login` to build own user confirmed actions
* Add support verify using OAuth when asked for a password to verify in `sw-verify-user-modal` (generic password confirm component) and `sw-profile-index` (own profile), but not in `sw-users-permissions-user-listing` (admin user listing) as the deletion confirmation is not safely replaceable
* Add ACL for OAuth admins

**Changed**

* Changed create provider page to get a better overview of the existing providers
* Changed `\Heptacom\AdminOpenAuth\Service\OpenAuthenticationFlow::getLoginRoutes` to sort the clients by name
* Changed `sw-profile-index` overwrite to allow changes for connected OAuth clients if users only have `user_change_me` permission

**Deprecated**

* Microsoft Azure will be replaced by the Microsoft Azure OIDC provider in version 5.0.

**Removed**

* Drop Shopware 6.4.0 to 6.4.10 support

**Fixed**

* Fix Shopware 6.4.11 compatibility
* Resolve issues with other plugins, also extending `@Administration/administration/index.html.twig`
* Fix issue that users connected with this plugin cannot be deleted
* Fix display issues for checkbox icons placed in tables that are used outside of this plugin's scope

# 4.0.2

* Fix Shopware 6.4.3 compatibility

# 4.0.1

* Fix Shopware 6.4 compatibility

# 4.0.0

* Add Shopware 6.4 compatibility
* Drop Shopware 6.2 and 6.3 support

# 3.0.3

* Fix bug in Microsoft Azure client when no redirect URI has been given within the redirection steps, Microsoft used the latest registered one to redirect the user. No login happened as a different login form has been presented

# 3.0.2

* Fix bug in Microsoft Azure client when accounts in the Active Directory without Outlook mailing subscription assignment tried to login
* Amend API usage on user connection to always provide an HTTP authentication header
* Amend display of user connections as no longer client types but their names are used
* Fix bug that uncleaned installations are not able to process the configuration `redirectUri`

# 3.0.1

* Fix bug that the extracted resources are not available on plugin installation

# 3.0.0

* Remove duplicate entry in the settings overview
* Fix bug on ZIP-Installations where external dependencies were not loaded
* RedirectURL is now generated automatically to simplify domain changes
* Extract OpenAuth code contracts in new repository heptacom/open-auth
* Add method in ClientContract to authorize API requests
* Extract ClientFactoryContract from ClientLoader
* Move ClientProviderRepositoryInterface into Heptacom\OpenAuth\ClientProvider\Contract namespace and used Contract pattern
* Move ClientProviderInterface into Heptacom\OpenAuth\ClientProvider\Contract namespace and used Contract pattern
* Move ClientInterface into Heptacom\OpenAuth\Client\Contract namespace and used Contract pattern
* Add RedirectBehaviour class to control redirect process
* Move TokenPairFactory into Heptacom\OpenAuth\Token\Contract namespace and used Contract pattern
* Move TokenPairStruct into Heptacom\OpenAuth\Struct namespace and removed Shopware dependency
* Move UserStruct into Heptacom\OpenAuth\Struct namespace and removed Shopware dependency

# 2.0.0

* Fix typo in administration template registration
* Use make manage project
* Change license from MIT to Apache 2.0
* Rename technical name of plugin to match store rules
* Make plugin compatible to a breaking change in 6.2.3 behoben (Issue NEXT-9240)
* Let login button look similar when focused like other buttons in the login form

# 1.0.2

* Fix missing settings item in administration
* Fix error on token refresh when no new refresh token is provided

# 1.0.1

* Fix bug where migrations were deleted on uninstallation
* Fix login bug as wrong DAL field keys were used

# 1.0.0

* Add flags to enable clients for logging in and connecting
* Add connect button in administration user profile
* Add configuration in administration
* Add option to revoke connections in personal user profile
* Add custom login grant
* Add Microsoft provider
* Add Atlassian provider
* Add token storage
* Add authorized http client to easily access remote APIs
