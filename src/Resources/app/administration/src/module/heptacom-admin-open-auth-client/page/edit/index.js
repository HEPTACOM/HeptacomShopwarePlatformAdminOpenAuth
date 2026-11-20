import './heptacom-admin-open-auth-client-edit-page.scss';
import template from './heptacom-admin-open-auth-client-edit-page.html.twig';

const { Context, Mixin, Data } = Shopware;
const { Criteria } = Data;

export default {
    template,

    inject: [
        'acl',
        'repositoryFactory',
        'HeptacomAdminOpenAuthProviderApiService',
        'HeptacomAdminOpenAuthRuleActionsApiService',
    ],

    mixins: [
        Mixin.getByName('placeholder'),
        Mixin.getByName('notification'),
    ],

    props: {
        clientId: {
            required: true,
            type: String
        }
    },

    data() {
        return {
            isLoading: true,
            isSaveSuccessful: false,
            item: null,
            showDeleteModal: false,
            redirectUri: null,
            metadataUri: null,
            actions: {},
            defaultActionTab: '',
            deletedRuleIds: [],
            deletedConditionIds: [],
            unconditionalAdminRules: [],
            showUnconditionalAdminModal: false,
        }
    },

    created() {
        this.loadData();
    },

    computed: {
        dynamicName() {
            return this.placeholder(this.item, 'name', this.$t('heptacom-admin-open-auth-client.pages.edit.title'));
        },

        clientRepository() {
            return this.repositoryFactory.create('heptacom_admin_open_auth_client');
        },

        ruleRepository() {
            return this.repositoryFactory.create('heptacom_admin_open_auth_client_rule');
        },

        ruleConditionRepository() {
            return this.repositoryFactory.create('heptacom_admin_open_auth_client_rule_condition');
        },

        clientCriteria() {
            const criteria = new Criteria();
            criteria.getAssociation('rules').addSorting(Criteria.sort('position', 'ASC'));
            criteria.addAssociation('rules.conditions');

            return criteria;
        },

        clientUnconditionalAdminRuleIds() {
            const acknowledgedLocally = Array.from(this.item?.rules ?? [])
                .filter(rule => this.isAcknowledged(rule))
                .map(rule => rule.id);

            return this.unconditionalAdminRules
                .filter(rule => rule.clientId === this.clientId && !rule.acknowledged)
                .map(rule => rule.ruleId)
                .filter(ruleId => !acknowledgedLocally.includes(ruleId));
        },

        providerSlug() {
            return (this.item && this.item.provider ? this.item.provider : '')
                .replace(/_/g, '-');
        },

        providerSettingsComponent() {
            return `heptacom-admin-open-auth-provider-${this.providerSlug}-settings`;
        },

        providerSettingsProps() {
            return {
                item: this.item,
            };
        },
    },

    methods: {
        loadData() {
            this.isLoading = true;

            Promise.all([
                this.loadClient(),
                this.loadActions(),
                this.loadUnconditionalAdminRules(),
            ]).finally(() => {
                this.isLoading = false;
            });
        },

        async loadClient() {
            this.item = null;

            this.item = await this.clientRepository.get(this.clientId, Context.api, this.clientCriteria);
            this.redirectUri = (await this.HeptacomAdminOpenAuthProviderApiService.getRedirectUri(this.item.id)).target;
            this.metadataUri = (await this.HeptacomAdminOpenAuthProviderApiService.getMetadataUri(this.item.id)).target;
        },

        async loadActions() {
            this.actions = {};

            const actions = await this.HeptacomAdminOpenAuthRuleActionsApiService.list();

            for (const action of actions) {
                this.actions[action.name] = action;
            }

            if (actions.length > 0) {
                this.defaultActionTab = actions[0].name;
            }
        },

        loadUnconditionalAdminRules() {
            return this.HeptacomAdminOpenAuthRuleActionsApiService
                .listUnconditionalAdminRules()
                .then(rules => {
                    this.unconditionalAdminRules = rules;
                })
                .catch(() => {
                    this.unconditionalAdminRules = [];
                });
        },

        // Conditions are nested in `children` in the editor, but may also be flat with a `parentId`
        flattenConditions(conditions, parentId = null, flat = [], seen = new Set()) {
            Array.from(conditions ?? []).forEach(condition => {
                if (seen.has(condition.id)) {
                    return;
                }

                seen.add(condition.id);
                flat.push({ id: condition.id, parentId: condition.parentId ?? parentId, type: condition.type });
                this.flattenConditions(condition.children, condition.id, flat, seen);
            });

            return flat;
        },

        // Mirrors UnconditionalAdminRuleDetector::isAlwaysTrue() and ClientRuleValidator::buildRule()
        isAlwaysTrue(conditions) {
            return this.evaluateChildren(this.flattenConditions(conditions), null, 'andContainer') === true;
        },

        evaluateChildren(conditions, parentId, containerType) {
            const results = conditions
                .filter(condition => condition.parentId === parentId && condition.type !== 'scriptRule')
                .map(condition => this.evaluateCondition(conditions, condition));

            switch (containerType) {
                case 'andContainer':
                    if (results.includes(false)) {
                        return false;
                    }

                    return results.includes(null) ? null : true;
                case 'orContainer':
                    if (results.includes(true)) {
                        return true;
                    }

                    return results.includes(null) ? null : false;
                case 'notContainer':
                    return results.length !== 1 || results[0] === null ? null : !results[0];
                case 'xorContainer':
                    return results.includes(null) ? null : results.filter(result => result).length === 1;
                default:
                    return null;
            }
        },

        evaluateCondition(conditions, condition) {
            if (condition.type === 'alwaysValid') {
                return true;
            }

            if (['andContainer', 'orContainer', 'notContainer', 'xorContainer'].includes(condition.type)) {
                return this.evaluateChildren(conditions, condition.id, condition.type);
            }

            return null;
        },

        isAcknowledged(rule) {
            return rule.actionConfig?.unconditionalAdminAcknowledged === true;
        },

        acknowledgeRules(rules) {
            rules.forEach(rule => {
                rule.actionConfig = { ...rule.actionConfig, unconditionalAdminAcknowledged: true };
            });
        },

        newUnconditionalAdminRules() {
            return Array.from(this.item.rules ?? []).filter(rule => rule.actionConfig?.userBecomeAdmin === true
                && !this.isAcknowledged(rule)
                && !this.unconditionalAdminRules.some(known => known.ruleId === rule.id)
                && this.isAlwaysTrue(rule.conditions));
        },

        onAcknowledgeClicked() {
            this.acknowledgeRules(Array.from(this.item.rules ?? [])
                .filter(rule => this.clientUnconditionalAdminRuleIds.includes(rule.id)));
        },

        onSaveClicked() {
            if (this.newUnconditionalAdminRules().length > 0) {
                this.showUnconditionalAdminModal = true;

                return;
            }

            this.saveItem();
        },

        onConfirmUnconditionalAdmin() {
            this.showUnconditionalAdminModal = false;
            this.acknowledgeRules(this.newUnconditionalAdminRules());
            this.saveItem();
        },

        cancelEdit() {
            this.$router.push({ name: this.$route.meta.parentPath });
        },

        saveItem() {
            this.isLoading = true;

            this.saveClient()
                .then(this.syncDeletedConditions)
                .then(this.syncDeletedRules)
                .then(() => {
                    this.isSaveSuccessful = true;

                    return this.loadData();
                })
                .catch(exception => {
                    const clientName = this.client.name;
                    this.createNotificationError({
                        title: this.$tc('global.notification.notificationSaveErrorTitle'),
                        message: this.$tc(
                            'global.notification.notificationSaveErrorMessage', 0, { entityName: clientName }
                        )
                    });

                    throw exception;
                })
                .finally(() => {
                    this.isLoading = false;
                });
        },

        saveClient() {
            return this.clientRepository.save(this.item, Context.api);
        },

        syncDeletedRules() {
            if (this.deletedRuleIds.length > 0) {
                return this.ruleRepository.syncDeleted(this.deletedRuleIds, Context.api).then(() => {
                    this.deletedRuleIds = [];
                });
            }
        },

        syncDeletedConditions() {
            if (this.deletedConditionIds.length > 0) {
                return this.ruleConditionRepository.syncDeleted(this.deletedConditionIds, Context.api).then(() => {
                    this.deletedConditionIds = [];
                });
            }
        },

        onRuleDeleted(deletedId) {
            this.deletedRuleIds.push(deletedId);
        },

        onConditionsDeleted(deletedIds) {
            this.deletedConditionIds = [...this.deletedConditionIds, ...deletedIds];
        },

        onConfirmDelete() {
            this.showDeleteModal = false;
            this.isLoading = true;

            return this.clientRepository
                .delete(this.item.id, Context.api)
                .then(() => {
                    this.$router.push({ name: 'heptacom.admin.open.auth.client.settings' });
                })
                .catch(exception => {
                    const clientName = this.client.name;
                    this.createNotificationError({
                        title: this.$tc('global.notification.notificationSaveErrorTitle'),
                        message: this.$tc(
                            'global.notification.notificationSaveErrorMessage', 0, { entityName: clientName }
                        )
                    });

                    throw exception;
                })
                .finally(() => {
                    this.isLoading = false;
                });
        }
    }
};
