<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth;

use Composer\InstalledVersions;
use Doctrine\DBAL\Connection;
use Heptacom\AdminOpenAuth\DependencyInjection\McpAuthenticationListenerCompilerPass;
use Shopware\Core\Framework\Plugin;
use Shopware\Core\Framework\Plugin\Context\UninstallContext;
use Symfony\Component\DependencyInjection\ContainerBuilder;

final class KskHeptacomAdminOpenAuth extends Plugin
{
    public const CONFIG_DENY_PASSWORD_LOGIN = 'KskHeptacomAdminOpenAuth.config.denyPasswordLogin';

    public const CONFIG_MAX_SSO_SESSION_LIFETIME = 'KskHeptacomAdminOpenAuth.config.maxSsoSessionLifetime';

    public const CONFIG_ENABLE_UNIFIED_REDIRECT_DOMAIN = 'KskHeptacomAdminOpenAuth.config.enableUnifiedRedirectDomain';
    public const CONFIG_UNIFIED_REDIRECT_DOMAIN = 'KskHeptacomAdminOpenAuth.config.unifiedRedirectDomain';
    public const CONFIG_ADDITIONAL_ALLOWED_HOSTS = 'KskHeptacomAdminOpenAuth.config.additionalAllowedHosts';

    /**
     * All plugin tables that should be removed on uninstall.
     * The tables are removed in the order they are defined here.
     */
    private const PLUGIN_TABLES = [
        'heptacom_admin_open_auth_sso_refresh_token',
        'heptacom_admin_open_auth_user_token',
        'heptacom_admin_open_auth_user_key',
        'heptacom_admin_open_auth_user_email',
        'heptacom_admin_open_auth_login',
        'heptacom_admin_open_auth_client_rule_role',
        'heptacom_admin_open_auth_client_rule_condition',
        'heptacom_admin_open_auth_client_rule',
        'heptacom_admin_open_auth_client_role',
        'heptacom_admin_open_auth_client',
    ];

    public function executeComposerCommands(): bool
    {
        return true;
    }

    #[\Override]
    public function build(ContainerBuilder $container): void
    {
        parent::build($container);

        $this->buildDefaultConfig($container);

        $shopwareVersion = InstalledVersions::isInstalled('shopware/platform')
            ? InstalledVersions::getVersion('shopware/platform')
            : InstalledVersions::getVersion('shopware/core');

        if (\version_compare($shopwareVersion ?? '0.0.0.0', '6.7.11.0', '>=')
            && \version_compare($shopwareVersion ?? '0.0.0.0', '6.7.11.1', '<')) {
            $container->addCompilerPass(new McpAuthenticationListenerCompilerPass());
        }
    }

    public function uninstall(UninstallContext $uninstallContext): void
    {
        parent::uninstall($uninstallContext);

        /** @var Connection $connection */
        $connection = $this->container->get(Connection::class);

        if (!$uninstallContext->keepUserData()) {
            $schemaManager = $connection->createSchemaManager();

            foreach (self::PLUGIN_TABLES as $table) {
                if ($schemaManager->tablesExist($table)) {
                    $schemaManager->dropTable($table);
                }
            }
        }
    }
}
