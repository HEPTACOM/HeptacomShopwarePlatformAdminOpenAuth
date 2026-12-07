import template from './sw-profile-index-general.html.twig';

const { Component } = Shopware;

Component.override('sw-profile-index-general', {
    template,

    inject: [
        'loginService'
    ],

    data() {
        return {
            denyPasswordLogin: window.heptacomAdminOpenAuthSettings?.disablePasswordLogin ?? false,
            userId: null,
        }
    },

    created() {
        this.userId = Shopware.Store.get('session')?.currentUser.id;
    },
});
