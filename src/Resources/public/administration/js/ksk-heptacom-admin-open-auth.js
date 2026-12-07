(()=>{var st=Object.defineProperty;var o=(e,t)=>()=>(e&&(t=e(e=0)),t);var r=(e,t)=>{for(var i in t)st(e,i,{get:t[i],enumerable:!0})};var y=o(()=>{});var C,k=o(()=>{C=`{% block heptacom_admin_open_auth_scope_field %}
    <div class="heptacom-admin-open-auth-scope-field">
        {% block heptacom_admin_open_auth_scope_field_confirm %}
            <sw-confirm-field
                v-bind="exceptInput($attrs)"
                v-on="exceptInput($listeners)"
                :preventEmptySubmit="true"
                @input="addItem"
                ref="confirmField"
            ></sw-confirm-field>
        {% endblock %}

        {% block heptacom_admin_open_auth_scope_field_default_scopes_grid %}
            <sw-grid
                :header="false"
                :selectable="false"
                :table="true"
                :items="defaultScopeItems">
                {% block heptacom_admin_open_auth_scope_field_default_scopes_grid_inner %}
                {% endblock %}

                <template slot="columns" slot-scope="{ item }">
                    {% block heptacom_admin_open_auth_scope_field_default_scopes_grid_columns %}
                        {% block heptacom_admin_open_auth_scope_field_default_scopes_grid_columns_name %}
                            <sw-grid-column>
                                {{ item.name }}
                            </sw-grid-column>
                        {% endblock %}
                    {% endblock %}
                </template>
            </sw-grid>
        {% endblock %}

        {% block heptacom_admin_open_auth_scope_field_items_grid %}
            <sw-grid
                :header="false"
                :selectable="false"
                :table="true"
                :items="innerValue">
                {% block heptacom_admin_open_auth_scope_field_items_grid_inner %}
                {% endblock %}

                <template slot="columns" slot-scope="{ item }">
                    {% block heptacom_admin_open_auth_scope_field_items_grid_columns %}
                        {% block heptacom_admin_open_auth_scope_field_items_grid_columns_name %}
                            <sw-grid-column
                                flex="1fr"
                            >
                                {{ item.name }}
                            </sw-grid-column>
                        {% endblock %}

                        {% block heptacom_admin_open_auth_scope_field_items_grid_columns_actions %}
                            <sw-grid-column
                                align="right"
                                flex="auto"
                            >
                                {% block heptacom_admin_open_auth_scope_field_items_grid_columns_actions_remove %}
                                    <sw-button
                                        @click="removeItem(item.name)"
                                        size="x-small"
                                        variant="danger"
                                        square
                                    >
                                        <sw-icon
                                            name="regular-minus-xs"
                                            small
                                        ></sw-icon>
                                    </sw-button>
                                {% endblock %}
                            </sw-grid-column>
                        {% endblock %}
                    {% endblock %}
                </template>
            </sw-grid>
        {% endblock %}
    </div>
{% endblock %}
`});var x={};r(x,{default:()=>ct});var ct,O=o(()=>{y();k();ct={inheritAttrs:!1,template:C,props:{value:{required:!0,type:Array},defaultScopes:{required:!1,type:Array,default(){return[]}}},data(){return{innerValue:this.value.filter(e=>this.defaultScopes.indexOf(e)===-1).map(e=>({name:e}))}},watch:{value(e){this.items=e}},computed:{defaultScopeItems(){return this.defaultScopes.map(e=>({name:e}))},items:{get(){return this.innerValue.map(e=>e.name)},set(e){this.innerValue=e.map(t=>({name:t}))}}},methods:{addItem(e){this.isDefaultScope(e)||(this.innerValue=this.innerValue.filter(t=>t.name!==e),this.innerValue.push({name:e}),this.$emit("input",this.items))},removeItem(e){this.innerValue=this.innerValue.filter(t=>t.name!==e),this.$emit("input",this.items)},exceptInput(e){return e&&e.hasOwnProperty?Object.keys(e).reduce((t,i)=>(i!=="input"&&(t[i]=e[i]),t),{}):e},isDefaultScope(e){return this.defaultScopes.findIndex(t=>t===e)!==-1}}}});var $={};r($,{default:()=>pt});var pt,S=o(()=>{pt={methods:{validateCurrentValue(e){let t=this.getURLInstance(e);return t?t.toString().replace(/([a-zA-Z0-9]+\:\/\/)+/,"").replace(t.host,this.unicodeUriFilter(t.host)):null}}}});var P=o(()=>{});var R,F=o(()=>{R=`{% block heptacom_admin_open_auth_user_confirm %}
    <div class="heptacom-admin-open-auth-user-confirm-login">
        <sw-loader
            v-if="loading"
        ></sw-loader>
        <template v-else>
            <sw-loader
                v-if="waitingForConfirmation"
            ></sw-loader>
            <sw-card-section
                class="heptacom-admin-open-auth-user-confirm-login--clients"
                :divider="sectionDivider"
                v-if="clients.length > 0"
            >
                <sw-alert
                    v-if="popupsAreBlocked"
                    variant="warning"
                >
                    {{ $tc('heptacom-admin-open-auth-user-confirm-login.popupsBlocked') }}
                </sw-alert>

                <sw-button
                    v-for="client of clients"
                    :key="client.id"
                    block
                    @click="startAuthFlow(client)"
                >
                    {{ $t('heptacom-admin-open-auth-user-confirm-login.confirmWith', {
                        'clientName': client.name
                    }) }}
                    <sw-icon
                        name="regular-external-link-s"
                        small
                    ></sw-icon>
                </sw-button>
            </sw-card-section>
        </template>
    </div>
{% endblock %}
`});var M={};r(M,{default:()=>ft});function gt(e){try{let t=new URL(e);return["http:","https:"].includes(t.protocol)?t.origin:null}catch{return null}}var ki,h,ht,U,ut,_t,ft,q=o(()=>{P();F();({Component:ki,Context:h,Mixin:ht}=Shopware),U="HeptacomAdminOpenAuthConfirmState",ut="1795629378",_t="1795701277";ft={template:R,inject:["loginService","repositoryFactory"],mixins:[ht.getByName("notification")],props:{divider:{type:Boolean,default:!0}},data(){return{loading:!0,clients:[],waitingForConfirmation:!1,confirmationClient:null,popupsAreBlocked:null}},computed:{heptacomAdminOpenAuthClientsRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},httpClient(){return this.heptacomAdminOpenAuthClientsRepository.httpClient},sectionDivider(){return this.divider?"bottom":""}},created(){this.createdComponent()},methods:{createdComponent(){this.loadClients()},loadClients(){this.loading=!0,this.clients=[],this.getConnectedClients().then(e=>{this.clients=e}).finally(()=>{this.loading=!1})},startAuthFlow(e){let t=this;this.waitingForConfirmation=!0,this.popupsAreBlocked=null,this.confirmationClient=e,localStorage.removeItem(U),this.getConfirmRedirectUrl(e.id).then(i=>{let n=Math.floor((screen.width-600)/2),a=Math.floor((screen.height-600)/2),l=window.open(i,this.$t("heptacom-admin-open-auth-user-confirm-login.confirmWith",{clientName:e.name}),`location=0,status=0,width=600,height=600, top=${a}, left=${n}`),d=null,_=window.setTimeout(()=>{(!l||l.closed||typeof l.closed>"u")&&(t.popupsAreBlocked=!0,t.waitingForConfirmation=!1,d&&window.clearInterval(d))},1200);try{l.focus(),t.popupsAreBlocked=!1}catch{t.popupsAreBlocked=!0,t.waitingForConfirmation=!1,window.clearTimeout(_);return}d=window.setInterval(()=>{if(!this.waitingForConfirmation){window.clearInterval(d),window.clearTimeout(_),this.popupsAreBlocked=!1,l.close();return}if(l.closed){window.clearInterval(d),window.clearTimeout(_),this.popupsAreBlocked=!1,this.waitingForConfirmation=!1;let g=localStorage.getItem(U);g&&this.verifyByState(JSON.parse(g).state)}},1e3)})},abortAuthFlow(){this.confirmationClient=null,this.waitingForConfirmation=!1},getConnectedClients(){let e=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(h.api);return this.httpClient.get("/_admin/open-auth/client/list",{headers:e}).then(t=>t.data.data.filter(i=>i.connected))},getConfirmRedirectUrl(e){let t=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(h.api);return this.httpClient.get(`/_admin/open-auth/${e}/confirm`,{headers:t}).then(i=>i.data.target)},verifyByState(e){this.httpClient.post("/oauth/token",{grant_type:"heptacom_admin_open_auth_one_time_token",client_id:"administration",scope:"user-verified",one_time_token:e},{baseURL:h.api.apiPath}).then(t=>{let i={...h.api};i.authToken.access=t.data.access_token;let n={...this.loginService.getBearerAuthentication(),access:i.authToken.access};this.loginService.setBearerAuthentication(n),this.$emit("confirm",i)}).catch(t=>{let i=t?.response?.data?.errors??[],n=i.find(l=>String(l?.code)===_t),a=n?gt(n.detail):null;if(a!==null){let l=a+window.location.pathname+"#/login";this.createNotificationError({message:this.$t("heptacom-admin-open-auth.login.differentHost",{origin:a}),actions:[{label:this.$t("heptacom-admin-open-auth.login.openOnOrigin",{origin:a}),method:()=>{window.location.href=l}}]});return}if(i.some(l=>String(l?.code)===ut)){this.createNotificationError({message:this.$tc("heptacom-admin-open-auth.login.differentBrowser")});return}throw t})}}}});var I,T=o(()=>{I=`{% block heptacom_admin_open_auth_client_rule_container %}
    <div>
        <sw-loader v-if="isLoading"></sw-loader>

        <template v-else>
            <heptacom-admin-open-auth-client-rule-item
                v-for="rule in sortedRules"
                :key="rule.id"
                :rule="rule"
                :client="client"
                @conditions-deleted="conditionsDeleted"
                @move-up="moveRuleUp(rule)"
                @move-down="moveRuleDown(rule)"
                @delete="deleteRule(rule)"
            ></heptacom-admin-open-auth-client-rule-item>

            <sw-alert
                v-if="sortedRules.length === 0"
                variant="warning"
            >
                {{ $t('heptacom-admin-open-auth-client.components.rule-container.warningEmpty') }}
            </sw-alert>

            <sw-button
                variant="ghost"
                block
                @click="addRule"
            >
                {{ $t('global.default.add') }}
            </sw-button>
        </template>
    </div>
{% endblock %}
`});var E={};r(E,{default:()=>kt});var kt,N=o(()=>{T();kt={template:I,inject:["repositoryFactory","ruleConditionsConfigApiService"],props:{client:{required:!0,type:Object}},data(){return{isLoading:!1}},computed:{ruleRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule")},sortedRules(){return this.client.rules.sort((e,t)=>e.position-t.position)}},created(){this.createdComponent().then()},methods:{async createdComponent(){this.isLoading=!0,await this.loadConditionData(),this.isLoading=!1},async loadConditionData(){await this.ruleConditionsConfigApiService.load()},addRule(){let e=this.ruleRepository.create();e.clientId=this.client.id,e.position=this.client.rules.length,this.client.rules.add(e)},conditionsDeleted(e){this.$emit("conditions-deleted",e)},moveRuleUp(e){this.swapRules(e.position,e.position-1)},moveRuleDown(e){this.swapRules(e.position,e.position+1)},deleteRule(e){this.$emit("rule-deleted",e.id),this.client.rules.remove(e.id);let t=0;for(let i of this.sortedRules)i.position=t,t++},swapRules(e,t){let i=null,n=null;for(let a of this.client.rules){if(i===null&&a.position===e){i=a;continue}if(n===null&&a.position===t){n=a;continue}}i===null||n===null||(i.position=t,n.position=e)}}}});var H=o(()=>{});var z,j=o(()=>{z=`{% block heptacom_admin_open_auth_client_rule_item %}
    <sw-collapse
        expand-on-loading
        class="heptacom-admin-open-auth-rule-item__collapse"
    >
        <template #header="{ expanded }">
            <div class="heptacom-admin-open-auth-rule-item__collapse-header">
                <h4
                    class="heptacom-admin-open-auth-rule-item__collapse-header-title"
                >
                    {{ $tc('heptacom-admin-open-auth-client.components.rule-item.title', rule.position + 1) }}
                </h4>

                <sw-icon
                    v-if="expanded"
                    class="heptacom-admin-open-auth-rule-item__collapse-header-collapsed-indicator"
                    name="regular-chevron-down-xxs"
                    size="12px"
                />

                <sw-icon
                    v-else
                    class="heptacom-admin-open-auth-rule-item__collapse-header-collapsed-indicator"
                    name="regular-chevron-right-xxs"
                    size="12px"
                />
            </div>
        </template>

        <template #content>
            <sw-condition-tree
                    v-if="rule && conditionRepository"
                    class="heptacom-admin-open-auth-rule-item__condition-tree"
                    association-field="clientRuleId" {# the field that is used for assigning the rule to its parent #}
                    :scopes="scopes"
                    :initial-conditions="rule.conditions"
                    :condition-repository="conditionRepository" {# any entity repository that has children and  the above specified association field #}
                    :condition-data-provider-service="heptacomOauthRuleDataProvider"
                    :association-value="rule.id" {# the association id (so in this case the ruleId) #}
                    :root-condition="null"
                    @conditions-changed="onConditionsChanged"
            />

            <sw-switch-field
                    :label="$t('heptacom-admin-open-auth-client.components.rule-item.stopOnMatch')"
                    v-model="rule.stopOnMatch"
            ></sw-switch-field>

            <sw-switch-field
                    :label="$t('heptacom-admin-open-auth-client.components.rule-item.userBecomeAdmin')"
                    v-model="rule.userBecomeAdmin"
            ></sw-switch-field>

            <sw-entity-multi-select
                    v-if="!rule.userBecomeAdmin"
                    v-model="rule.aclRoles"
                    :label="$t('heptacom-admin-open-auth-client.components.rule-item.defaultAclRoles')"
                    entityName="acl_role"
            ></sw-entity-multi-select>

            <div class="heptacom-admin-open-auth-rule-item__collapse-footer">
                <sw-button
                    variant="ghost"
                    @click="onMoveUp"
                >
                    <sw-icon
                        name="regular-chevron-up-xxs"
                        size="12px"
                    />
                    {{ $tc('heptacom-admin-open-auth-client.components.rule-item.moveUp') }}
                </sw-button>

                <sw-button
                    variant="danger"
                    @click="onDelete"
                >
                    {{ $tc('global.default.delete') }}
                </sw-button>

                <sw-button
                    variant="ghost"
                    @click="onMoveDown"
                >
                    {{ $tc('heptacom-admin-open-auth-client.components.rule-item.moveDown') }}
                    <sw-icon
                        name="regular-chevron-down-xxs"
                        size="12px"
                    />
                </sw-button>
            </div>
        </template>
    </sw-collapse>
{% endblock %}
`});var B={};r(B,{default:()=>xt});var xt,K=o(()=>{H();j();xt={template:z,inject:["repositoryFactory","heptacomOauthRuleDataProvider"],props:{isLoading:{required:!1,type:Boolean,default:!1},client:{required:!0,type:Object},rule:{required:!0,type:Object}},computed:{conditionRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule_condition")},scopes(){return["global",this.client.provider]}},methods:{onConditionsChanged({deletedIds:e}){e.length>0&&this.$emit("conditions-deleted",e)},onMoveUp(){this.$emit("move-up",{})},onMoveDown(){this.$emit("move-down",{})},onDelete(){this.$emit("delete",{})}}}});var X=o(()=>{});var G,J=o(()=>{G=`{% block heptacom_admin_open_auth_client_create_page %}
    <sw-page
        :showSmartBar="false"
        :showSearchBar="false"
        class="heptacom-admin-open-auth-client-create-page"
    >
        {% block heptacom_admin_open_auth_client_create_page_inner %}{% endblock %}

        {% block heptacom_admin_open_auth_client_create_page_content %}
            <template #content>
                <template
                    v-if="isLoading"
                >
                    {% block heptacom_admin_open_auth_client_create_page_content_loader %}
                        <sw-loader></sw-loader>
                    {% endblock %}
                </template>
                <template
                    v-else
                >
                    {% block heptacom_admin_open_auth_client_create_page_content_providers %}
                        <sw-card-view class="heptacom-admin-open-auth-client-create_card-view">
                            {% block heptacom_admin_open_auth_client_create_page_content_providers_list %}
                                <sw-card
                                    v-for="provider of items"
                                    :key="provider.key"
                                    :title="provider.label"
                                    :classes="provider.classes"
                                    :position-identifier="'heptacom-admin-open-auth-client-create-provider-' + provider.key"
                                >
                                    {% block heptacom_admin_open_auth_client_create_page_content_providers_list_item %}
                                        {% block heptacom_admin_open_auth_client_create_page_content_providers_list_item_logo %}
                                            <div class="logo">
                                                <img :src="'/kskheptacomadminopenauth/static/logo/'+provider.logoFile | asset">
                                            </div>
                                        {% endblock %}

                                        {% block heptacom_admin_open_auth_client_create_page_content_providers_list_item_action %}
                                            <sw-button
                                                @click="createClient(provider)"
                                                class="heptacom-admin-open-auth-client-create-page-providers-provider--action"
                                                variant="ghost"
                                                block
                                            >
                                                {{ provider.actionLabel }}
                                            </sw-button>
                                        {% endblock %}
                                    {% endblock %}
                                </sw-card>
                            {% endblock %}
                        </sw-card-view>
                    {% endblock %}
                </template>
            </template>
        {% endblock %}
    </sw-page>
{% endblock %}
`});var W={};r(W,{default:()=>$t});var $t,V=o(()=>{X();J();$t={template:G,inject:["HeptacomAdminOpenAuthProviderApiService"],data(){return{isLoading:!0,items:null}},created(){this.loadData()},methods:{loadData(){this.isLoading=!0,this.loadProviders().then(()=>{this.isLoading=!1})},loadProviders(){return this.items=[],this.HeptacomAdminOpenAuthProviderApiService.list().then(e=>{this.items=e.data.map(t=>({key:t,label:this.$t(`heptacomAdminOpenAuthClient.providers.${t}.label`),logoFile:this.$t(`heptacomAdminOpenAuthClient.providers.${t}.logoFile`),actionLabel:this.$te(`.heptacomAdminOpenAuthClient.providersCreate.${t}`)?this.$t(`heptacomAdminOpenAuthClient.providersCreate.${t}`):this.$t("heptacom-admin-open-auth-client.pages.create.actions.create"),classes:["heptacom-admin-open-auth-client-create-page-providers-provider",`heptacom-admin-open-auth-client-create-page-providers--provider-${t}`]})).sort((t,i)=>t.label.localeCompare(i.label)),this.isLoading=!1})},createClient(e){return this.HeptacomAdminOpenAuthProviderApiService.factorize(e.key).then(t=>{this.$router.push({name:"heptacom.admin.open.auth.client.edit",params:{id:t.data.id}})})}}}});var Z=o(()=>{});var Y,Q=o(()=>{Y=`{% block heptacom_admin_open_auth_client_edit_page %}
    <sw-page
        :showSearchBar="false"
        class="heptacom-admin-open-auth-client-edit-page"
    >
        {% block heptacom_admin_open_auth_client_edit_page_inner %}
        {% endblock %}

        {% block heptacom_admin_open_auth_client_edit_page_smart_bar_header %}
            <template #smart-bar-header>
                {{ dynamicName }}
            </template>
        {% endblock %}

        {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions %}
            <template #smart-bar-actions>
                {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions_help %}
                    <sw-button
                        :disabled="isLoading"
                        :isLoading="isLoading"
                        :link="item ? $t('heptacomAdminOpenAuthClient.providers.' + item.provider + '.helpUrl') : ''"
                    >
                        <sw-icon name="regular-external-link" small></sw-icon>
                        {{ $t('heptacom-admin-open-auth-client.pages.edit.actions.help') }}
                    </sw-button>
                {% endblock %}

                {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions_delete %}
                    <sw-button
                        v-if="acl.can('heptacom_admin_open_auth_client.deleter')"
                        :disabled="isLoading"
                        @click="showDeleteModal = true"
                        variant="danger"
                    >
                        {{ $t('heptacom-admin-open-auth-client.pages.edit.actions.delete') }}
                    </sw-button>
                {% endblock %}

                {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions_cancel %}
                    <sw-button
                        :disabled="isLoading"
                        @click="cancelEdit"
                    >
                        {{ $t('heptacom-admin-open-auth-client.pages.edit.actions.cancel') }}
                    </sw-button>
                {% endblock %}

                {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions_save %}
                    <sw-button-process
                        :disabled="isLoading"
                        :isLoading="isLoading"
                        @click.prevent="saveItem"
                        v-model="isSaveSuccessful"
                        variant="primary"
                    >
                        {{ $t('heptacom-admin-open-auth-client.pages.edit.actions.save') }}
                    </sw-button-process>
                {% endblock %}
            </template>
        {% endblock %}

        {% block heptacom_admin_open_auth_client_edit_page_content %}
            <template #content>
                <sw-card-view>
                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings %}
                        <sw-card
                            :isLoading="isLoading"
                            position-identifier="heptacom-admin-open-auth-client-edit-page-base-settings"
                        >
                            <template v-if="item">
                                {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_name %}
                                        <sw-text-field
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.name')"
                                            v-model="item.name"
                                        ></sw-text-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_active %}
                                        <sw-switch-field
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.active')"
                                            v-model="item.active"
                                        ></sw-switch-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_can_login %}
                                        <sw-switch-field
                                            :disabled="!item.active"
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.login')"
                                            v-model="item.login"
                                        ></sw-switch-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_can_connect %}
                                        <sw-switch-field
                                            :disabled="!item.active"
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.connect')"
                                            v-model="item.connect"
                                        ></sw-switch-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_store_user_token %}
                                        <sw-switch-field
                                            :disabled="!item.active"
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.storeUserToken')"
                                            v-model="item.storeUserToken"
                                        ></sw-switch-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_keep_user_updated %}
                                        <sw-switch-field
                                            :disabled="!item.active"
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.keepUserUpdated')"
                                            :helpText="$t('heptacom-admin-open-auth-client.pages.edit.fields.keepUserUpdatedHelpText')"
                                            v-model="item.keepUserUpdated"
                                        ></sw-switch-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_trust_idp_emails %}
                                        <sw-switch-field
                                            :disabled="!item.active"
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.trustIdpEmails')"
                                            :helpText="$t('heptacom-admin-open-auth-client.pages.edit.fields.trustIdpEmailsHelpText')"
                                            v-model="item.trustIdpEmails"
                                        ></sw-switch-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_redirect_uri %}
                                        <sw-text-field
                                            v-if="redirectUri"
                                            :copyable="true"
                                            :copyableTooltip="true"
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.redirectUri')"
                                            :value="redirectUri"
                                            disabled
                                        ></sw-text-field>
                                    {% endblock %}
                                    {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_metadata_uri %}
                                        <sw-text-field
                                            v-if="metadataUri"
                                            :copyable="true"
                                            :copyableTooltip="true"
                                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.metadataUri')"
                                            :value="metadataUri"
                                            disabled
                                        ></sw-text-field>
                                        <sw-button
                                            v-if="metadataUri"
                                            class="sw-button__metadata-download"
                                            :disabled="!metadataUri"
                                            :link="metadataUri"
                                            size="small"
                                            :block="true"
                                        >
                                            {{ $t('heptacom-admin-open-auth-client.pages.edit.fields.downloadMetadata') }}
                                        </sw-button>
                                    {% endblock %}
                                {% endblock %}
                            </template>
                        </sw-card>
                    {% endblock %}

                    {% block heptacom_admin_open_auth_client_edit_page_content_role_assignment %}
                        <sw-card
                            :isLoading="isLoading"
                            :title="$t('heptacom-admin-open-auth-client.pages.edit.roleAssignment.title')"
                            position-identifier="heptacom-admin-open-auth-client-edit-page-role-assignment"
                        >
                            <template v-if="item">
                                {% block heptacom_admin_open_auth_client_edit_page_content_role_assignment_inner %}
                                    <heptacom-admin-open-auth-client-rule-container
                                        :client="item"
                                        @rule-deleted="onRuleDeleted"
                                        @conditions-deleted="onConditionsDeleted"
                                    ></heptacom-admin-open-auth-client-rule-container>
                                {% endblock %}
                            </template>
                        </sw-card>
                    {% endblock %}

                    {% block heptacom_admin_open_auth_client_edit_page_content_provider_settings %}
                        <component
                            v-if="item && item.provider"
                            :is="providerSettingsComponent"
                            v-bind="providerSettingsProps"
                        ></component>
                    {% endblock %}
                </sw-card-view>

                {% block heptacom_admin_open_auth_client_edit_page_content_modal_delete %}
                    <sw-modal
                        v-if="showDeleteModal"
                        :title="$t('heptacom-admin-open-auth-client.pages.edit.modals.delete.title')"
                        @modal-close="showDeleteModal = false"
                        variant="small"
                    >
                        {% block heptacom_admin_open_auth_client_edit_page_content_modal_delete_confirm_text %}
                            <p>
                                {{ $t('heptacom-admin-open-auth-client.pages.edit.modals.delete.warning') }}
                            </p>
                            <p>
                                <strong>{{ dynamicName }}</strong>
                            </p>
                            <p>
                                {{ $t('heptacom-admin-open-auth-client.pages.edit.modals.delete.explanation') }}
                            </p>
                        {% endblock %}

                        {% block heptacom_admin_open_auth_client_edit_page_content_modal_delete_footer %}
                            <template #modal-footer>
                                {% block heptacom_admin_open_auth_client_edit_page_content_modal_delete_abort %}
                                    <sw-button
                                        size="small"
                                        @click="showDeleteModal = false"
                                    >
                                        {{ $t('heptacom-admin-open-auth-client.pages.edit.modals.delete.cancel') }}
                                    </sw-button>
                                {% endblock %}

                                {% block heptacom_admin_open_auth_client_edit_page_content_modal_delete_delete %}
                                    <sw-button
                                        size="small"
                                        variant="danger"
                                        @click="onConfirmDelete"
                                    >
                                        {{ $t('heptacom-admin-open-auth-client.pages.edit.modals.delete.confirm') }}
                                    </sw-button>
                                {% endblock %}
                            </template>
                        {% endblock %}
                    </sw-modal>
                {% endblock %}
            </template>
        {% endblock %}
    </sw-page>
{% endblock %}
`});var ie={};r(ie,{default:()=>Ft});var c,ee,Pt,te,Ft,oe=o(()=>{Z();Q();({Context:c,Mixin:ee,Data:Pt}=Shopware),{Criteria:te}=Pt,Ft={template:Y,inject:["acl","repositoryFactory","HeptacomAdminOpenAuthProviderApiService"],mixins:[ee.getByName("placeholder"),ee.getByName("notification")],props:{clientId:{required:!0,type:String}},data(){return{isLoading:!0,isSaveSuccessful:!1,item:null,showDeleteModal:!1,redirectUri:null,metadataUri:null,deletedRuleIds:[],deletedConditionIds:[]}},created(){this.loadData()},computed:{dynamicName(){return this.placeholder(this.item,"name",this.$t("heptacom-admin-open-auth-client.pages.edit.title"))},clientRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},ruleRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule")},ruleConditionRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule_condition")},clientCriteria(){let e=new te;return e.getAssociation("rules").addSorting(te.sort("position","ASC")),e.addAssociation("rules.aclRoles"),e.addAssociation("rules.conditions"),e},providerSlug(){return(this.item&&this.item.provider?this.item.provider:"").replace(/_/g,"-")},providerSettingsComponent(){return`heptacom-admin-open-auth-provider-${this.providerSlug}-settings`},providerSettingsProps(){return{item:this.item}}},methods:{loadData(){this.isLoading=!0,this.loadClient().finally(()=>{this.isLoading=!1})},async loadClient(){this.item=null,this.item=await this.clientRepository.get(this.clientId,c.api,this.clientCriteria),this.redirectUri=(await this.HeptacomAdminOpenAuthProviderApiService.getRedirectUri(this.item.id)).target,this.metadataUri=(await this.HeptacomAdminOpenAuthProviderApiService.getMetadataUri(this.item.id)).target},cancelEdit(){this.$router.push({name:this.$route.meta.parentPath})},saveItem(){this.isLoading=!0,this.saveClient().then(this.syncDeletedConditions).then(this.syncDeletedRules).then(()=>(this.isSaveSuccessful=!0,this.loadData())).catch(e=>{let t=this.client.name;throw this.createNotificationError({title:this.$tc("global.notification.notificationSaveErrorTitle"),message:this.$tc("global.notification.notificationSaveErrorMessage",0,{entityName:t})}),e}).finally(()=>{this.isLoading=!1})},saveClient(){return this.clientRepository.save(this.item,c.api)},syncDeletedRules(){if(this.deletedRuleIds.length>0)return this.ruleRepository.syncDeleted(this.deletedRuleIds,c.api).then(()=>{this.deletedRuleIds=[]})},syncDeletedConditions(){if(this.deletedConditionIds.length>0)return this.ruleConditionRepository.syncDeleted(this.deletedConditionIds,c.api).then(()=>{this.deletedConditionIds=[]})},onRuleDeleted(e){this.deletedRuleIds.push(e)},onConditionsDeleted(e){this.deletedConditionIds=[...this.deletedConditionIds,...e]},onConfirmDelete(){return this.showDeleteModal=!1,this.isLoading=!0,this.clientRepository.delete(this.item.id,c.api).then(()=>{this.$router.push({name:"heptacom.admin.open.auth.client.settings"})}).catch(e=>{let t=this.client.name;throw this.createNotificationError({title:this.$tc("global.notification.notificationSaveErrorTitle"),message:this.$tc("global.notification.notificationSaveErrorMessage",0,{entityName:t})}),e}).finally(()=>{this.isLoading=!1})}}}});var ne=o(()=>{});var re,ae=o(()=>{re=`{% block heptacom_admin_open_auth_client_listing_page %}
    <sw-page class="heptacom-admin-open-auth-client-listing-page">
        {% block heptacom_admin_open_auth_client_listing_page_inner %}
        {% endblock %}

        {% block heptacom_admin_open_auth_client_listing_page_search_bar %}
            <template #search-bar>
                <sw-search-bar
                    :initialSearch="term"
                    @search="onSearch"
                    initialSearchType="heptacom_admin_open_auth_client"
                ></sw-search-bar>
            </template>
        {% endblock %}

        {% block heptacom_admin_open_auth_client_listing_page_search_bar_actions %}
            <template #smart-bar-actions>
                <sw-button
                    v-if="acl.can('heptacom_admin_open_auth_client.creator')"
                    :routerLink="{ name: 'heptacom.admin.open.auth.client.create' }"
                    variant="primary"
                >
                    {{ $t('heptacom-admin-open-auth-client.pages.listing.actions.create') }}
                </sw-button>
            </template>
        {% endblock %}

        {% block heptacom_admin_open_auth_client_listing_page_content %}
            <template #content>
                {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing %}
                    <sw-entity-listing
                        v-if="items"
                        :items="items"
                        :repository="clientRepository"
                        :showSelection="false"
                        :columns="columns"
                        :isLoading="!isLoading"
                        :showActions="false"
                    >
                        {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing_inner %}
                        {% endblock %}

                        {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing_columns_active %}
                            <template #column-active="{ item }">
                                <sw-icon
                                    :color="getLoginColor(item)"
                                    name="regular-sign-in"
                                    small
                                ></sw-icon>
                                <sw-icon
                                    :color="getConnectColor(item)"
                                    name="regular-share"
                                    small
                                ></sw-icon>
                            </template>
                        {% endblock %}

                        {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing_columns_created_at %}
                            <template #column-createdAt="{ item }">
                                {{ item.createdAt | date({ hour: '2-digit', minute: '2-digit' }) }}
                            </template>
                        {% endblock %}

                        {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing_columns_provider %}
                            <template #column-provider="{ item }">
                                {{ $te('heptacomAdminOpenAuthClient.providers.' + item.provider + '.label') ? $t('heptacomAdminOpenAuthClient.providers.' + item.provider + '.label') : item.provider }}
                            </template>
                        {% endblock %}

                        {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing_pagination %}
                            <template #pagination>
                                <sw-pagination
                                    :page="page"
                                    :limit="limit"
                                    :total="total"
                                    :total-visible="7"
                                    @page-change="onPageChange"
                                ></sw-pagination>
                            </template>
                        {% endblock %}
                    </sw-entity-listing>
                {% endblock %}
            </template>
        {% endblock %}

        {% block heptacom_admin_open_auth_client_listing_page_sidebar_container %}
            <template #sidebar>
                {% block heptacom_admin_open_auth_client_listing_page_sidebar %}
                    <sw-sidebar>
                        {% block heptacom_admin_open_auth_client_listing_page_sidebar_inner %}
                        {% endblock %}

                        {% block heptacom_admin_open_auth_client_listing_page_sidebar_refresh %}
                            <sw-sidebar-item
                                :title="$tc('heptacom-admin-open-auth-client.pages.listing.actions.refresh')"
                                @click="onRefresh"
                                icon="regular-undo"
                            ></sw-sidebar-item>
                        {% endblock %}
                    </sw-sidebar>
                {% endblock %}
            </template>
        {% endblock %}
    </sw-page>
{% endblock %}
`});var le={};r(le,{default:()=>Lt});var Ut,Mt,qt,b,Lt,se=o(()=>{ne();ae();({Context:Ut,Data:Mt,Mixin:qt}=Shopware),{Criteria:b}=Mt,Lt={template:re,inject:["acl","repositoryFactory"],mixins:[qt.getByName("listing")],data(){return{isLoading:!0,items:null,columns:[{property:"active",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.active"),allowResize:!1,width:"50px"},{property:"name",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.name"),routerLink:"heptacom.admin.open.auth.client.edit"},{property:"provider",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.provider")},{property:"userKeys.length",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.users"),width:"100px"},{property:"createdAt",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.createdAt"),width:"200px"}]}},created(){this.getList()},computed:{clientRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},clientCriteria(){let e=new b,t=this.getMainListingParams();return e.addAssociation("userKeys"),e.setLimit(t.limit),e.setPage(t.page),e.addSorting(b.sort(t.sortBy||"name",t.sortDirection||"ASC")),t.term&&t.term.length&&e.addFilter(b.contains("name",t.term)),e}},methods:{getList(){return this.loadData()},loadData(){this.isLoading=!0,this.loadClients().then(()=>{this.isLoading=!1})},loadClients(){return this.items=null,this.clientRepository.search(this.clientCriteria,Ut.api).then(e=>{this.items=e})},getLoginColor(e){return e.active?e.login?"#00cc00":"#cc0000":"#333333"},getConnectColor(e){return e.active?e.connect?"#00cc00":"#cc0000":"#333333"}}}});var _e,ue=o(()=>{_e=`{% block heptacom_admin_open_auth_provider_cidaas_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-cidaas-settings">
        <heptacom-admin-open-auth-url-field
            required
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.organizationUrl')"
            placeholder="my-company.cidaas.eu"
            v-model="item.config.organizationUrl"
        ></heptacom-admin-open-auth-url-field>
        <sw-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.clientId')"
            v-model="item.config.clientId"
        ></sw-text-field>
        <sw-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.clientSecret')"
            v-model="item.config.clientSecret"
        ></sw-password-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.additionalScopes')"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var ge={};r(ge,{default:()=>jt});var jt,fe=o(()=>{ue();jt={template:_e,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var be,ve=o(()=>{be=`{% block heptacom_admin_open_auth_client_google_cloud_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-google-cloud-settings">
        <sw-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.google_cloud.clientId')"
            v-model="item.config.clientId"
        ></sw-text-field>
        <sw-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.google_cloud.clientSecret')"
            v-model="item.config.clientSecret"
        ></sw-password-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.google_cloud.additionalScopes')"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var we={};r(we,{default:()=>Bt});var Bt,Ae=o(()=>{ve();Bt={template:be,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var ke,ye=o(()=>{ke=`{% block heptacom_admin_open_auth_provider_jira_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-jira-settings">
        <sw-text-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.jira.clientId')"
            v-model="item.config.clientId"
        ></sw-text-field>
        <sw-password-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.jira.clientSecret')"
            v-model="item.config.clientSecret"
        ></sw-password-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.jira.additionalScopes')"
            :defaultScopes="['read:me', 'read:jira-user', 'offline_access']"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var Ce={};r(Ce,{default:()=>Xt});var Xt,xe=o(()=>{ye();Xt={template:ke,props:{item:{required:!0}}}});var $e,Oe=o(()=>{$e=`{% block heptacom_admin_open_auth_provider_jumpcloud_settings %}
    {% block heptacom_admin_open_auth_provider_jumpcloud_settings_idp %}
        <sw-card
            :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderCardTitle')"
            position-identifier="heptacom-admin-open-auth-provider-jumpcloud-settings-idp"
        >
            <!-- auto config -->
            <sw-textarea-field
                :disabled="!!item.config.identityProviderMetadataUrl"
                :label="$t('heptacomAdminOpenAuthClient.providerFields.jumpcloud.identityProviderMetadataXml')"
                v-model="item.config.identityProviderMetadataXml"
            ></sw-textarea-field>
        </sw-card>
    {% endblock %}

    {% block heptacom_admin_open_auth_provider_jumpcloud_settings_attribute_mapping %}
        <sw-card
            :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.cardTitle')"
            position-identifier="heptacom-admin-open-auth-provider-jumpcloud-settings-attribute-mapping"
        >
            {% block heptacom_admin_open_auth_provider_jumpcloud_settings_attribute_mapping_inner %}
                <sw-text-field v-for="mappedProperty of availableProperties"
                               :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.field.' + mappedProperty)"
                               v-model="item.config.attributeMapping[mappedProperty]"
                ></sw-text-field>
            {% endblock %}
        </sw-card>
    {% endblock %}
{% endblock %}
`});var Se={};r(Se,{default:()=>Gt});var Gt,Pe=o(()=>{Oe();Gt={template:$e,props:{item:{required:!0}},data(){return{availableProperties:["firstName","lastName","email","timezone","locale","roles"]}},watch:{item(e){e.config.attributeMapping||(e.config.attributeMapping={})}}}});var Re,Fe=o(()=>{Re=`{% block heptacom_admin_open_auth_provider_keycloak_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-keycloak-settings">
        <sw-textarea-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.keycloak.keycloakOidcJson')"
            :placeholder="jsonPlaceholder"
            v-model="item.config.keycloakOidcJson"
        ></sw-textarea-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.keycloak.additionalScopes')"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var Ue={};r(Ue,{default:()=>Vt});var Vt,Me=o(()=>{Fe();Vt={template:Re,props:{item:{required:!0}},data(){return{jsonPlaceholder:JSON.stringify({realm:"master","auth-server-url":"https://keycloak.my-company.com/auth/","ssl-required":"external",resource:"my-client",credentials:{secret:"abcdefghijgklmnopqrstuvwxyz"},"confidential-port":0},null,"	")}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Le,qe=o(()=>{Le=`{% block heptacom_admin_open_auth_provider_microsoft_azure_oidc_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-microsoft-azure-oidc-settings">
        <sw-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_azure_oidc.tenantId')"
            v-model="item.config.tenantId"
        ></sw-text-field>
        <sw-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_azure_oidc.clientId')"
            v-model="item.config.clientId"
        ></sw-text-field>
        <sw-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_azure_oidc.clientSecret')"
            v-model="item.config.clientSecret"
        ></sw-password-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_azure_oidc.additionalScopes')"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var De={};r(De,{default:()=>Qt});var Qt,Te=o(()=>{qe();Qt={template:Le,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Ee,Ie=o(()=>{Ee=`{% block heptacom_admin_open_auth_provider_okta_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-okta-settings">
        <heptacom-admin-open-auth-url-field
            required
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.organizationUrl')"
            placeholder="my-company.okta.com"
            v-model="item.config.organizationUrl"
        ></heptacom-admin-open-auth-url-field>
        <sw-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.clientId')"
            v-model="item.config.clientId"
        ></sw-text-field>
        <sw-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.clientSecret')"
            v-model="item.config.clientSecret"
        ></sw-password-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.additionalScopes')"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var Ne={};r(Ne,{default:()=>ei});var ei,He=o(()=>{Ie();ei={template:Ee,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var ze,je=o(()=>{ze=`{% block heptacom_admin_open_auth_provider_onelogin_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-onelogin-settings">
        <heptacom-admin-open-auth-url-field
            required
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.organizationUrl')"
            placeholder="my-company.onelogin.com"
            v-model="item.config.organizationUrl"
        ></heptacom-admin-open-auth-url-field>
        <sw-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.clientId')"
            v-model="item.config.clientId"
        ></sw-text-field>
        <sw-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.clientSecret')"
            v-model="item.config.clientSecret"
        ></sw-password-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.additionalScopes')"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var Be={};r(Be,{default:()=>ii});var ii,Ke=o(()=>{je();ii={template:ze,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Je,Xe=o(()=>{Je=`{% block sw_condition_value_content %}
    <div class="heptacom-admin-open-auth-condition-authenticated-request sw-condition__condition-value">
        {% block sw_condition_authenticated_request_field_redirect_url %}
            <heptacom-admin-open-auth-url-field
                v-model="requestUrl"
                placeholder="my-company.my-idp.com/api/v1/profile/groups"
                size="medium"
                omitUrlHash
                required
                :disabled="disabled"
            />
        {% endblock %}

        {% block sw_condition_authenticated_request_field_jmes_path_expression %}
            <sw-text-field
                v-model="jmesPathExpression"
                placeholder="JMESPath query"
                size="medium"
                required
                :disabled="disabled"
            />
            <sw-external-link
                small
                class="heptacom-admin-open-auth-condition-authenticated-request--documentation-link"
                href="https://jmespath.org/">
                {{ $tc('heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.jmesPathDocumentation') }}
            </sw-external-link>
        {% endblock %}
    </div>
{% endblock %}
`});var Ge=o(()=>{});var We={};r(We,{default:()=>ri});var ni,ai,ri,Ve=o(()=>{Xe();Ge();({Component:ni}=Shopware),{mapPropertyErrors:ai}=ni.getComponentHelper(),ri={template:Je,computed:{requestUrl:{get(){return this.ensureValueExist(),this.condition.value.requestUrl||null},set(e){this.ensureValueExist(),this.condition.value={...this.condition.value,requestUrl:e}}},jmesPathExpression:{get(){return this.ensureValueExist(),this.condition.value.jmesPathExpression||null},set(e){this.ensureValueExist(),this.condition.value={...this.condition.value,jmesPathExpression:e}}},...ai("condition",["value.requestUrl","value.jmesPathExpression"]),currentError(){return this.conditionValueRequestUrlError||this.conditionValueJmesPathExpressionError}}}});var Qe,Ze=o(()=>{Qe=`{% block heptacom_admin_open_auth_provider_open_id_connect_settings %}
    <sw-card position-identifier="heptacom-admin-open-auth-provider-open-id-connect-settings">
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.discoveryDocumentUrl')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.discoveryDocumentUrl-help')"
            :placeholder="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.discoveryDocumentUrl-placeholder')"
            v-model="item.config.discoveryDocumentUrl"
        ></heptacom-admin-open-auth-url-field>
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :disabled="!!item.config.discoveryDocumentUrl"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.authorization_endpoint')"
            v-model="item.config.authorization_endpoint"
        ></heptacom-admin-open-auth-url-field>
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :disabled="!!item.config.discoveryDocumentUrl"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.token_endpoint')"
            v-model="item.config.token_endpoint"
        ></heptacom-admin-open-auth-url-field>
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :disabled="!!item.config.discoveryDocumentUrl"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.userinfo_endpoint')"
            v-model="item.config.userinfo_endpoint"
        ></heptacom-admin-open-auth-url-field>
        <sw-text-field
            :required="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.clientId')"
            v-model="item.config.clientId"
        ></sw-text-field>
        <sw-password-field
            :required="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.clientSecret')"
            v-model="item.config.clientSecret"
        ></sw-password-field>
        <heptacom-admin-open-auth-scope-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.additionalScopes')"
            v-model="item.config.scopes"
        ></heptacom-admin-open-auth-scope-field>
    </sw-card>
{% endblock %}
`});var Ye={};r(Ye,{default:()=>si});var si,et=o(()=>{Ze();si={template:Qe,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var it,tt=o(()=>{it=`{% block heptacom_admin_open_auth_provider_saml2_settings %}
    <div>
        {% block heptacom_admin_open_auth_provider_saml2_settings_idp %}
            <sw-card
                :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderCardTitle')"
                position-identifier="heptacom-admin-open-auth-provider-saml2-settings-idp"
            >
                <!-- auto config -->
                <heptacom-admin-open-auth-url-field
                    :omitUrlHash="true"
                    :omitUrlSearch="false"
                    :disabled="!!item.config.identityProviderMetadataXml"
                    :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderMetadataUrl')"
                    :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderMetadataUrl-help')"
                    :placeholder="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderMetadataUrl-placeholder')"
                    v-model="item.config.identityProviderMetadataUrl"
                ></heptacom-admin-open-auth-url-field>
                <sw-textarea-field
                    :disabled="!!item.config.identityProviderMetadataUrl"
                    :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderMetadataXml')"
                    :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderMetadataXml-help')"
                    v-model="item.config.identityProviderMetadataXml"
                ></sw-textarea-field>

                <!-- manual config -->
                <sw-text-field
                    :disabled="!!item.config.identityProviderMetadataUrl || !!item.config.identityProviderMetadataXml"
                    :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderEntityId')"
                    v-model="item.config.identityProviderEntityId"
                ></sw-text-field>
                <heptacom-admin-open-auth-url-field
                    :omitUrlHash="true"
                    :omitUrlSearch="true"
                    :disabled="!!item.config.identityProviderMetadataUrl || !!item.config.identityProviderMetadataXml"
                    :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderSsoUrl')"
                    v-model="item.config.identityProviderSsoUrl"
                ></heptacom-admin-open-auth-url-field>
                <sw-textarea-field
                    :disabled="!!item.config.identityProviderMetadataUrl || !!item.config.identityProviderMetadataXml"
                    :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderCertificate')"
                    v-model="item.config.identityProviderCertificate"
                ></sw-textarea-field>
            </sw-card>
        {% endblock %}

        {% block heptacom_admin_open_auth_provider_saml2_settings_security %}
            <sw-card
                :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.cardTitle')"
                position-identifier="heptacom-admin-open-auth-provider-saml2-settings-security"
            >
                <sw-multi-select :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.requestedAuthnContexts')"
                                 :options="availableAuthnContexts"
                                 :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.requestedAuthnContextsHelp')"
                                 :placeholder="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.requestedAuthnContextsPlaceholder')"
                                 v-model="item.config.requestedAuthnContext"
                >
                </sw-multi-select>
            </sw-card>
        {% endblock %}

        {% block heptacom_admin_open_auth_provider_saml2_settings_attribute_mapping %}
            <sw-card
                :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.cardTitle')"
                position-identifier="heptacom-admin-open-auth-provider-saml2-settings-attribute-mapping"
            >
                {% block heptacom_admin_open_auth_provider_saml2_settings_attribute_mapping_inner %}
                    <sw-select-field :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.templateSelect')"
                                     :placeholder="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.templateSelect-placeholder')"
                                     v-model="selectedMappingTemplate"
                    >
                        <option v-for="(mappedAttributes, templateKey) of attributeMappingTemplates" :value="templateKey">
                            {{ $t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.template.' + templateKey) }}
                        </option>
                    </sw-select-field>

                    <div class="sw-field">
                        <sw-button
                            :block="true"
                            variant="ghost"
                            size="small"
                            :disabled="!selectedMappingTemplate"
                            @click="onApplyMappingTemplate(selectedMappingTemplate)"
                        >
                            {{ $t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.templateApply') }}
                        </sw-button>
                    </div>

                    <sw-text-field v-for="mappedProperty of availableProperties"
                                   :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.field.' + mappedProperty)"
                                   v-model="item.config.attributeMapping[mappedProperty]"
                    ></sw-text-field>
                {% endblock %}
            </sw-card>
        {% endblock %}
    </div>
{% endblock %}
`});var ot={};r(ot,{default:()=>ci});var ci,nt=o(()=>{tt();ci={template:it,props:{item:{required:!0}},data(){return{selectedMappingTemplate:null,availableProperties:["firstName","lastName","email","timezone","locale","roles"],availableAuthnContexts:["urn:oasis:names:tc:SAML:2.0:ac:classes:unspecified","urn:oasis:names:tc:SAML:2.0:ac:classes:Kerberos","urn:oasis:names:tc:SAML:2.0:ac:classes:Password","urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport","urn:oasis:names:tc:SAML:2.0:ac:classes:Smartcard","urn:oasis:names:tc:SAML:2.0:ac:classes:SmartcardPKI","urn:oasis:names:tc:SAML:2.0:ac:classes:TLSClient","urn:oasis:names:tc:SAML:2.0:ac:classes:TimeSyncToken","urn:oasis:names:tc:SAML:2.0:ac:classes:X509","urn:federation:authentication:windows"].map(e=>({value:e,label:e.startsWith("urn:oasis:names:tc:SAML:2.0:ac:classes:")?e.substring(39):e})),attributeMappingTemplates:{friendlyNames:{firstName:"givenName",lastName:"surName",email:"emailAddress",roles:"memberOf"},x500:{firstName:"urn:oid:2.5.4.42",lastName:"urn:oid:2.5.4.4",email:"urn:oid:1.2.840.113549.1.9.1",roles:"urn:oid:1.3.6.1.4.1.5923.1.5.1.1"},azure:{firstName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname",lastName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname",email:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",roles:"http://schemas.microsoft.com/ws/2008/06/identity/claims/role"}}}},watch:{item(e){e.config.attributeMapping||(e.config.attributeMapping={})}},methods:{onApplyMappingTemplate(e){let t=this.attributeMappingTemplates[e];this.item.config.attributeMapping=Object.assign(this.item.config.attributeMapping,t)}}}});var{Component:f}=Shopware;f.register("heptacom-admin-open-auth-scope-field",()=>Promise.resolve().then(()=>(O(),x)));f.extend("heptacom-admin-open-auth-url-field","sw-url-field",()=>Promise.resolve().then(()=>(S(),$)));f.register("heptacom-admin-open-auth-user-confirm-login",()=>Promise.resolve().then(()=>(q(),M)));var L=`{% block sw_profile_index_general_password %}
    <template v-if="!denyPasswordLogin">
        {% parent %}
    </template>

    {% block sw_profile_index_admin_open_auth %}
        <sw-card
            position-identifier="heptacom-admin-open-auth-user-profile-sso"
            :title="$tc('sw-profile-index.titleHeptacomAdminOpenAuthCard')"
            :isLoading="isUserLoading || !languageId"
        >
            {% block sw_profile_index_admin_open_auth_clients %}
                <template>
                    {% block sw_profile_index_admin_open_auth_clients_cards %}
                        <sw-container rows="1fr">
                            <sw-card-section
                                v-for="client of heptacomAdminOpenAuthClients"
                                :key="client.id"
                                :slim="true"
                                divider="bottom"
                            >
                                {% block sw_profile_index_admin_open_auth_clients_cards_item %}
                                    <sw-container columns="1fr auto">
                                        {% block sw_profile_index_admin_open_auth_clients_cards_item_provider %}
                                            <div>
                                                {{ client.name }}
                                            </div>
                                        {% endblock %}

                                        {% block sw_profile_index_admin_open_auth_clients_cards_item_action %}
                                            <sw-button
                                                v-if="client.connected"
                                                @click="revokeHeptacomAdminOpenAuthUserKey(client.id)"
                                                icon="regular-minus"
                                            >
                                                {{ $t('sw-profile-index.heptacomAdminOpenAuth.userKeys.actions.revoke') }}
                                            </sw-button>
                                            <sw-button
                                                v-else-if="!client.connected"
                                                @click="redirectToLoginMask(client.id)"
                                                icon="regular-plus"
                                            >
                                                {{ $t('sw-profile-index.heptacomAdminOpenAuth.userKeys.actions.connect') }}
                                            </sw-button>
                                        {% endblock %}
                                    </sw-container>
                                {% endblock %}
                            </sw-card-section>
                        </sw-container>
                    {% endblock %}
                </template>
            {% endblock %}
        </sw-card>
    {% endblock %}
{% endblock %}
`;var{Component:bt,Context:v}=Shopware;bt.override("sw-profile-index-general",{template:L,inject:["repositoryFactory"],data(){return{denyPasswordLogin:window.heptacomAdminOpenAuthSettings?.disablePasswordLogin??!1,heptacomAdminOpenAuthLoading:!0,heptacomAdminOpenAuthClients:[]}},computed:{heptacomAdminOpenAuthClientsRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},heptacomAdminOpenAuthHttpClient(){return this.heptacomAdminOpenAuthClientsRepository.httpClient}},watch:{isUserLoading:{handler(){this.loadHeptacomAdminOpenAuth().then()}},languages:{handler(){this.loadHeptacomAdminOpenAuth().then()}}},methods:{async loadHeptacomAdminOpenAuth(){if(this.isUserLoading||!this.languages)return;this.heptacomAdminOpenAuthLoading=!0,this.heptacomAdminOpenAuthClients=[];let e=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(v.api),t=await this.heptacomAdminOpenAuthHttpClient.get("/_admin/open-auth/client/list",{headers:e});this.heptacomAdminOpenAuthClients=t.data.data,this.heptacomAdminOpenAuthLoading=!1},async redirectToLoginMask(e){let t=window.location.pathname+window.location.search+window.location.hash,i=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(v.api),n=await this.heptacomAdminOpenAuthHttpClient.post(`/_action/open-auth/${e}/connect?redirectTo=${encodeURIComponent(t)}`,{},{headers:i});window.location.href=n.data.target},async revokeHeptacomAdminOpenAuthUserKey(e){let t=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(v.api);await this.heptacomAdminOpenAuthHttpClient.post(`/_action/open-auth/${e}/disconnect`,{},{headers:t}),await this.loadHeptacomAdminOpenAuth()}}});var D=`{% block sw_settings_user_detail_content_confirm_password_modal_input__confirm_password %}
    <heptacom-admin-open-auth-user-confirm-login
        :divider="!denyPasswordLogin"
        ref="heptacomAdminOpenAuthUserConfirmLogin"
        @confirm="heptacomAdminOpenAuthUserConfirm"
    ></heptacom-admin-open-auth-user-confirm-login>

    <template v-if="!denyPasswordLogin">
        {% parent %}
    </template>
{% endblock %}

{% block sw_settings_user_detail_content_confirm_password_modal_actions_change %}
    <template v-if="!denyPasswordLogin">
        {% parent %}
    </template>
{% endblock %}
`;var{Component:At}=Shopware;At.override("sw-verify-user-modal",{template:D,data(){return{denyPasswordLogin:window.heptacomAdminOpenAuthSettings?.disablePasswordLogin??!1}},methods:{onCloseConfirmPasswordModal(){return this.$refs.heptacomAdminOpenAuthUserConfirmLogin.abortAuthFlow(),this.$super("onCloseConfirmPasswordModal")},heptacomAdminOpenAuthUserConfirm(e){this.$emit("verified",e)}}});Shopware.Service("privileges").addPrivilegeMappingEntry({category:"permissions",parent:"settings",key:"heptacom_admin_open_auth_client",roles:{viewer:{privileges:["heptacom_admin_open_auth_client:read","heptacom_admin_open_auth_user_key:read","heptacom_admin_open_auth_client_rule:read","heptacom_admin_open_auth_client_rule_condition:read"],dependencies:[]},editor:{privileges:["heptacom_admin_open_auth_client:update","heptacom_admin_open_auth_client_rule:create","heptacom_admin_open_auth_client_rule:update","heptacom_admin_open_auth_client_rule:delete","heptacom_admin_open_auth_client_rule_condition:create","heptacom_admin_open_auth_client_rule_condition:update","heptacom_admin_open_auth_client_rule_condition:delete","user:read","acl_role:read"],dependencies:["heptacom_admin_open_auth_client.viewer"]},creator:{privileges:["heptacom_admin_open_auth_client:create"],dependencies:["heptacom_admin_open_auth_client.editor"]},deleter:{privileges:["heptacom_admin_open_auth_client:delete"],dependencies:["heptacom_admin_open_auth_client.viewer"]}}});var{Component:p,Module:Dt}=Shopware;p.register("heptacom-admin-open-auth-client-rule-container",()=>Promise.resolve().then(()=>(N(),E)));p.register("heptacom-admin-open-auth-client-rule-item",()=>Promise.resolve().then(()=>(K(),B)));p.register("heptacom-admin-open-auth-client-create-page",()=>Promise.resolve().then(()=>(V(),W)));p.register("heptacom-admin-open-auth-client-edit-page",()=>Promise.resolve().then(()=>(oe(),ie)));p.register("heptacom-admin-open-auth-client-listing-page",()=>Promise.resolve().then(()=>(se(),le)));Dt.register("heptacom-admin-open-auth-client",{type:"plugin",name:"heptacom-admin-open-auth-client.module.name",title:"heptacom-admin-open-auth-client.module.title",description:"heptacom-admin-open-auth-client.module.description",color:"#FFC2A2",icon:"regular-sign-in",routes:{create:{component:"heptacom-admin-open-auth-client-create-page",path:"create",meta:{parentPath:"heptacom.admin.open.auth.client.settings",privilege:"heptacom_admin_open_auth_client.creator"}},edit:{component:"heptacom-admin-open-auth-client-edit-page",path:"edit/:id",meta:{parentPath:"heptacom.admin.open.auth.client.settings",privilege:"heptacom_admin_open_auth_client.editor"},props:{default(e){return{clientId:e.params.id}}}},settings:{component:"heptacom-admin-open-auth-client-listing-page",path:"settings",meta:{parentPath:"sw.settings.index",privilege:"heptacom_admin_open_auth_client.viewer"}}},settingsItem:[{to:"heptacom.admin.open.auth.client.settings",group:"system",icon:"regular-sign-in",privilege:"heptacom_admin_open_auth_client.viewer"}]});var de=e=>(e.addCondition("heptacomAdminOpenAuthMicrosoftAzureOidcGroups",{component:"sw-condition-generic",label:"heptacomAdminOpenAuthClient.providerFields.microsoft_azure_oidc.condition.rule.groupIds",scopes:["microsoft_azure_oidc"],group:"user"}),e);var ce=e=>(e.addCondition("heptacomAdminOpenAuthAuthenticatedRequest",{component:"heptacom-admin-open-auth-condition-authenticated-request",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.authenticatedRequest",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_azure_oidc","okta","onelogin"],group:"user"}),e.addCondition("heptacomAdminOpenAuthAuthenticatedODataRequest",{component:"heptacom-admin-open-auth-condition-authenticated-request",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.authenticatedODataRequest",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_azure_oidc","okta","onelogin"],group:"user"}),e);var pe=e=>(e.addCondition("heptacomAdminOpenAuthSaml2Role",{component:"sw-condition-generic",label:"heptacomAdminOpenAuthClient.providerFields.saml2.condition.rule.roles",scopes:["saml2"],group:"user"}),e);var me=`{% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_store_user_token %}
    <template v-if="!item || item.provider !== 'jumpcloud'">
        {% parent %}
    </template>
{% endblock %}

{%  block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner %}
    {% parent %}

    <template v-if="item && item.provider === 'jumpcloud'">
        <sw-textarea-field
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate-help')"
            v-model="item.config.serviceProviderCertificate"
        ></sw-textarea-field>
        <sw-textarea-field
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey-help')"
            v-model="item.config.serviceProviderPublicKey"
        ></sw-textarea-field>
    </template>
{% endblock %}

`;var{Component:It}=Shopware;It.override("heptacom-admin-open-auth-client-edit-page",{template:me,data(){return{availableProperties:["firstName","lastName","email","timezone","locale"]}},watch:{item(e){e&&e.provider==="jumpcloud"&&(e.config.attributeMapping||(e.config.attributeMapping={}))}}});var he=`{% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_store_user_token %}
    <template v-if="!item || item.provider !== 'saml2'">
        {% parent %}
    </template>
{% endblock %}

{%  block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner %}
    {% parent %}

    <template v-if="item && item.provider === 'saml2'">
        <sw-textarea-field
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate-help')"
            v-model="item.config.serviceProviderCertificate"
        ></sw-textarea-field>
        <sw-textarea-field
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey-help')"
            v-model="item.config.serviceProviderPublicKey"
        ></sw-textarea-field>
    </template>
{% endblock %}
`;var{Component:Nt}=Shopware;Nt.override("heptacom-admin-open-auth-client-edit-page",{template:he,data(){return{selectedMappingTemplate:null,availableProperties:["firstName","lastName","email","timezone","locale"],attributeMappingTemplates:{friendlyNames:{firstName:"givenName",lastName:"surName",email:"emailAddress"},x500:{firstName:"urn:oid:2.5.4.42",lastName:"urn:oid:2.5.4.4",email:"urn:oid:1.2.840.113549.1.9.1"},azure:{firstName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname",lastName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname",email:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"}}}},watch:{item(e){e&&e.provider==="saml2"&&(e.config.attributeMapping||(e.config.attributeMapping={}))}},methods:{onApplyMappingTemplate(e){let t=this.attributeMappingTemplates[e];this.item.config.attributeMapping=Object.assign(this.item.config.attributeMapping,t)}}});var{Application:w,Component:s}=Shopware;s.register("heptacom-admin-open-auth-provider-cidaas-settings",()=>Promise.resolve().then(()=>(fe(),ge)));s.register("heptacom-admin-open-auth-provider-google-cloud-settings",()=>Promise.resolve().then(()=>(Ae(),we)));s.register("heptacom-admin-open-auth-provider-jira-settings",()=>Promise.resolve().then(()=>(xe(),Ce)));s.register("heptacom-admin-open-auth-provider-jumpcloud-settings",()=>Promise.resolve().then(()=>(Pe(),Se)));s.register("heptacom-admin-open-auth-provider-keycloak-settings",()=>Promise.resolve().then(()=>(Me(),Ue)));s.register("heptacom-admin-open-auth-provider-microsoft-azure-oidc-settings",()=>Promise.resolve().then(()=>(Te(),De)));w.addServiceProviderDecorator("heptacomOauthRuleDataProvider",de);s.register("heptacom-admin-open-auth-provider-okta-settings",()=>Promise.resolve().then(()=>(He(),Ne)));s.register("heptacom-admin-open-auth-provider-onelogin-settings",()=>Promise.resolve().then(()=>(Ke(),Be)));s.extend("heptacom-admin-open-auth-condition-authenticated-request","sw-condition-base",()=>Promise.resolve().then(()=>(Ve(),We)));s.register("heptacom-admin-open-auth-provider-open-id-connect-settings",()=>Promise.resolve().then(()=>(et(),Ye)));w.addServiceProviderDecorator("heptacomOauthRuleDataProvider",ce);s.register("heptacom-admin-open-auth-provider-saml2-settings",()=>Promise.resolve().then(()=>(nt(),ot)));w.addServiceProviderDecorator("heptacomOauthRuleDataProvider",pe);var{Classes:pi}=Shopware,{ApiService:m}=pi,A=class extends m{constructor(t,i,n="heptacom_admin_open_auth_provider"){super(t,i,n)}list(){let t=this.getBasicHeaders();return this.httpClient.get(`_action/${this.getApiBasePath()}/list`,{headers:t}).then(i=>m.handleResponse(i))}factorize(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/factorize`,{provider_key:t},{headers:i}).then(n=>m.handleResponse(n))}getRedirectUri(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/client-redirect-url`,{client_id:t},{headers:i}).then(n=>m.handleResponse(n))}getMetadataUri(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/client-metadata-url`,{client_id:t},{headers:i}).then(n=>m.handleResponse(n))}},at=A;var u=class{$store={};operators={lowerThanEquals:{identifier:"<=",label:"global.sw-condition.operator.lowerThanEquals"},equals:{identifier:"=",label:"global.sw-condition.operator.equals"},greaterThanEquals:{identifier:">=",label:"global.sw-condition.operator.greaterThanEquals"},notEquals:{identifier:"!=",label:"global.sw-condition.operator.notEquals"},greaterThan:{identifier:">",label:"global.sw-condition.operator.greaterThan"},lowerThan:{identifier:"<",label:"global.sw-condition.operator.lowerThan"},isOneOf:{identifier:"=",label:"global.sw-condition.operator.isOneOf"},isNoneOf:{identifier:"!=",label:"global.sw-condition.operator.isNoneOf"},gross:{identifier:!1,label:"global.sw-condition.operator.gross"},net:{identifier:!0,label:"global.sw-condition.operator.net"},empty:{identifier:"empty",label:"global.sw-condition.operator.empty"}};operatorSets={defaultSet:[this.operators.equals,this.operators.notEquals,this.operators.greaterThanEquals,this.operators.lowerThanEquals],singleStore:[this.operators.equals,this.operators.notEquals],multiStore:[this.operators.isOneOf,this.operators.isNoneOf],string:[this.operators.equals,this.operators.notEquals],bool:[this.operators.equals],number:[this.operators.equals,this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals,this.operators.notEquals],date:[this.operators.equals,this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals,this.operators.notEquals],isNet:[this.operators.gross,this.operators.net],empty:[this.operators.empty],zipCode:[this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals]};groups={general:{id:"general",name:"sw-settings-rule.detail.groups.general"},user:{id:"user",name:"heptacom-admin-open-auth.condition.group.user"}};getByType(t){if(!t)return this.getByType("placeholder");if(t==="scriptRule"){let i=this.getConditions().filter(n=>n.type==="scriptRule").shift();if(i)return i}return this.$store[t]}getOperatorSet(t){return this.operatorSets[t]}addEmptyOperatorToOperatorSet(t){return t.concat(this.operatorSets.empty)}getOperatorSetByComponent(t){let i=t.config.componentName,n=t.type;return i==="sw-single-select"?this.operatorSets.singleStore:i==="sw-multi-select"?this.operatorSets.multiStore:n==="bool"?this.operatorSets.bool:n==="text"?this.operatorSets.string:n==="int"?this.operatorSets.number:this.operatorSets.defaultSet}getOperatorOptionsByIdentifiers(t,i=!1){return t.map(n=>{let a=Object.entries(this.operators).find(([l,d])=>i&&["equals","notEquals"].includes(l)||!i&&["isOneOf","isNoneOf"].includes(l)?!1:n===d.identifier);return a?a.pop():{identifier:n,label:`global.sw-condition.operator.${n}`}})}getByGroup(t){let i=Object.values(this.$store),n=[];return i.forEach(a=>{a.group===t&&n.push(a)}),n}getGroups(){return this.groups}upsertGroup(t,i){this.groups[t]={...this.groups[t],...i}}removeGroup(t){delete this.groups[t]}addCondition(t,i){i.type=t,this.$store[i.scriptId??t]=i}getConditions(t=null){let i=Object.values(this.$store);return t!==null&&(i=i.filter(n=>t.some(a=>n.scopes.indexOf(a)!==-1))),i}getComponentByCondition(t){if(this.isAndContainer(t))return"sw-condition-and-container";if(this.isOrContainer(t))return"sw-condition-or-container";if(this.isAllLineItemsContainer(t))return"sw-condition-all-line-items-container";if(!t.type)return"sw-condition-base";let i=this.getByType(t.type);return typeof i>"u"||!i.component?"sw-condition-not-found":i.component}getAndContainerData(){return{type:"andContainer",value:{}}}isAndContainer(t){return t.type==="andContainer"}getOrContainerData(){return{type:"orContainer",value:{}}}isOrContainer(t){return t.type==="orContainer"}getPlaceholderData(){return{type:null,value:{}}}isAllLineItemsContainer(t){return t.type==="allLineItemsContainer"}};var rt=e=>(e.addCondition("alwaysValid",{component:"sw-condition-is-always-valid",label:"global.sw-condition.condition.alwaysValidRule",scopes:["global"],group:"general"}),e.addCondition("dateRange",{component:"sw-condition-date-range",label:"global.sw-condition.condition.dateRangeRule.label",scopes:["global"],group:"general"}),e.addCondition("timeRange",{component:"sw-condition-time-range",label:"global.sw-condition.condition.timeRangeRule",scopes:["global"],group:"general"}),e.addCondition("heptacomAdminOpenAuthEmail",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.email",scopes:["global"],group:"user"}),e.addCondition("heptacomAdminOpenAuthTimeZone",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.timeZone",scopes:["jira","jumpcloud","keycloak","okta","open_id_connect","saml2"],group:"user"}),e.addCondition("heptacomAdminOpenAuthLocale",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.locale",scopes:["google_cloud","jumpcloud","keycloak","okta","onelogin","open_id_connect","saml2"],group:"user"}),e.addCondition("heptacomAdminOpenAuthPrimaryKey",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.primaryKey",scopes:["global"],group:"user"}),e);var{Application:lt}=Shopware;lt.addServiceProvider("HeptacomAdminOpenAuthProviderApiService",e=>{let t=lt.getContainer("init");return new at(t.httpClient,e.loginService)}).addServiceProvider("heptacomOauthRuleDataProvider",()=>new u).addServiceProviderDecorator("heptacomOauthRuleDataProvider",rt);})();
