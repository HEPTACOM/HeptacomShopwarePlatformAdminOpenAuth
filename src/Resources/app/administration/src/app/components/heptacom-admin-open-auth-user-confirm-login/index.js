import './heptacom-admin-open-auth-user-confirm-login.scss';
import template from './heptacom-admin-open-auth-user-confirm-login.html.twig';

const { Component, Context, Mixin } = Shopware;
const confirmStateKey = 'HeptacomAdminOpenAuthConfirmState';
// keep in sync with \Heptacom\AdminOpenAuth\Component\OpenAuth\OneTimeTokenGrant::ERROR_CODE_DIFFERENT_BROWSER
const differentBrowserErrorCode = '1795629378';
// keep in sync with \Heptacom\AdminOpenAuth\Component\OpenAuth\OneTimeTokenGrant::ERROR_CODE_DIFFERENT_HOST
const differentHostErrorCode = '1795701277';

function getOrigin(value) {
    try {
        const url = new URL(value);

        return ['http:', 'https:'].includes(url.protocol) ? url.origin : null;
    } catch (e) {
        return null;
    }
}

export default {
    template,

    inject: [
        'loginService',
        'repositoryFactory',
    ],

    mixins: [
        Mixin.getByName('notification'),
    ],

    props: {
        divider: {
            type: Boolean,
            default: true,
        },
    },

    data() {
        return {
            loading: true,
            clients: [],
            waitingForConfirmation: false,
            confirmationClient: null,
            popupsAreBlocked: null,
        }
    },

    computed: {
        heptacomAdminOpenAuthClientsRepository() {
            return this.repositoryFactory.create('heptacom_admin_open_auth_client')
        },

        httpClient() {
            return this.heptacomAdminOpenAuthClientsRepository.httpClient;
        },

        sectionDivider() {
            return this.divider ? 'bottom' : '';
        }
    },

    created() {
        this.createdComponent();
    },

    methods: {
        createdComponent() {
            this.loadClients();
        },

        loadClients() {
            this.loading = true;
            this.clients = [];

            this.getConnectedClients().then(result => {
                this.clients = result;
            }).finally(() => {
                this.loading = false;
            });


        },

        startAuthFlow(client) {
            const that = this;
            this.waitingForConfirmation = true;
            this.popupsAreBlocked = null;
            this.confirmationClient = client;
            localStorage.removeItem(confirmStateKey);

            this.getConfirmRedirectUrl(client.id)
                .then((url) => {
                    const left = Math.floor((screen.width - 600 ) / 2);
                    const top = Math.floor((screen.height - 600 ) / 2);
                    const oauthWindow = window.open(
                        url,
                        this.$t('heptacom-admin-open-auth-user-confirm-login.confirmWith', { 'clientName': client.name }),
                        `location=0,status=0,width=600,height=600, top=${top}, left=${left}`
                    );
                    let windowLoop = null;
                    const windowPopupCheck = window.setTimeout(() => {
                        if (!oauthWindow || oauthWindow.closed || typeof oauthWindow.closed === 'undefined') {
                            that.popupsAreBlocked = true;
                            that.waitingForConfirmation = false;

                            if (windowLoop) {
                                window.clearInterval(windowLoop);
                            }
                        }
                    }, 1200); // must be longer than the loop, so the loop can run at least once

                    try {
                        oauthWindow.focus();
                        that.popupsAreBlocked = false;
                    } catch (e) {
                        that.popupsAreBlocked = true;
                        that.waitingForConfirmation = false;
                        window.clearTimeout(windowPopupCheck);
                        return;
                    }

                    windowLoop = window.setInterval(() => {
                        if (!this.waitingForConfirmation) {
                            window.clearInterval(windowLoop);
                            window.clearTimeout(windowPopupCheck);
                            this.popupsAreBlocked = false;
                            oauthWindow.close();

                            return;
                        }

                        if (oauthWindow.closed) {
                            window.clearInterval(windowLoop);
                            window.clearTimeout(windowPopupCheck);
                            this.popupsAreBlocked = false;

                            this.waitingForConfirmation = false;
                            const statePayload = localStorage.getItem(confirmStateKey);

                            if (statePayload) {
                                this.verifyByState(JSON.parse(statePayload).state)
                            }
                        }
                    }, 1000);
                });
        },

        abortAuthFlow() {
            this.confirmationClient = null;
            this.waitingForConfirmation = false;
        },

        getConnectedClients() {
            const headers = this.heptacomAdminOpenAuthClientsRepository.buildHeaders(Context.api);

            return this.httpClient
                .get(`/_admin/open-auth/client/list`, { headers })
                .then(response => {
                    return response.data.data.filter(client => client.connected);
                });
        },

        getConfirmRedirectUrl(clientId) {
            const headers = this.heptacomAdminOpenAuthClientsRepository.buildHeaders(Context.api);

            return this.httpClient
                .get(`/_admin/open-auth/${clientId}/confirm`, { headers })
                .then(response => {
                    return response.data.target;
                });
        },

        verifyByState(state) {
            this.httpClient.post('/oauth/token', {
                grant_type: 'heptacom_admin_open_auth_one_time_token',
                client_id: 'administration',
                scope: 'user-verified',
                one_time_token: state
            }, {
                baseURL: Context.api.apiPath
            }).then((response) => {
                const context = { ...Context.api };
                context.authToken.access = response.data.access_token;

                const authObject = {
                    ...this.loginService.getBearerAuthentication(),
                    ...{
                        access: context.authToken.access,
                    },
                };

                this.loginService.setBearerAuthentication(authObject);

                this.$emit('confirm', context);
            }).catch((error) => {
                const errors = error?.response?.data?.errors ?? [];
                const differentHostError = errors.find((item) => String(item?.code) === differentHostErrorCode);
                const origin = differentHostError ? getOrigin(differentHostError.detail) : null;

                if (origin !== null) {
                    const adminUrl = origin + window.location.pathname + '#/login';

                    this.createNotificationError({
                        message: this.$t('heptacom-admin-open-auth.login.differentHost', { origin }),
                        actions: [{
                            label: this.$t('heptacom-admin-open-auth.login.openOnOrigin', { origin }),
                            method: () => {
                                window.location.href = adminUrl;
                            },
                        }],
                    });

                    return;
                }

                if (errors.some((item) => String(item?.code) === differentBrowserErrorCode)) {
                    this.createNotificationError({
                        message: this.$tc('heptacom-admin-open-auth.login.differentBrowser'),
                    });

                    return;
                }

                throw error;
            });
        }
    }
};
