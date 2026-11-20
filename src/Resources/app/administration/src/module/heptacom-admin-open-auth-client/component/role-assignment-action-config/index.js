import template from './role-assignment-action-config.html.twig';

export default {
    template,

    inject: [
        'repositoryFactory',
    ],

    props: {
        client: {
            required: true,
            type: Object,
        },
        rule: {
            required: true,
            type: Object,
        },
    },

    computed: {
        aclRoleRepository () {
            return this.repositoryFactory.create('acl_role');
        },

        // written by the server, see UnconditionalAdminAcknowledgementRecorder
        acknowledgement() {
            return this.rule.actionConfig?.unconditionalAdminAcknowledgement ?? null;
        },

        acknowledgementSnippetPrefix() {
            return 'heptacom-admin-open-auth-client.actions.heptacomAdminOpenAuthRoleAssignment.acknowledgement';
        },

        acknowledgementBy() {
            const acknowledgement = this.acknowledgement;
            const date = this.formatDate(acknowledgement.acknowledgedAt);

            if (acknowledgement.userId) {
                return this.$t(`${this.acknowledgementSnippetPrefix}.by`, {
                    name: acknowledgement.name || acknowledgement.username || acknowledgement.userId,
                    username: acknowledgement.username ?? acknowledgement.userId,
                    date,
                });
            }

            if (acknowledgement.integrationId) {
                return this.$t(`${this.acknowledgementSnippetPrefix}.byIntegration`, {
                    integrationId: acknowledgement.integrationId,
                    date,
                });
            }

            return this.$t(`${this.acknowledgementSnippetPrefix}.bySystem`, { date });
        },

        acknowledgementRoles() {
            const roles = [...(this.acknowledgement.roleNames ?? [])];

            if (this.acknowledgement.admin) {
                roles.unshift(this.$t(`${this.acknowledgementSnippetPrefix}.administrator`));
            }

            return this.$t(`${this.acknowledgementSnippetPrefix}.roles`, {
                roles: roles.length > 0 ? roles.join(', ') : this.$t(`${this.acknowledgementSnippetPrefix}.noRoles`),
            });
        },
    },

    methods: {
        formatDate(value) {
            if (!value) {
                return '';
            }

            return Shopware.Utils.format.date(value, {
                hour: '2-digit',
                minute: '2-digit',
            });
        },
    },
}
