(()=>{var At=Object.defineProperty;var o=(e,t)=>()=>(e&&(t=e(e=0)),t);var r=(e,t)=>{for(var i in t)At(e,i,{get:t[i],enumerable:!0})};var x={};r(x,{default:()=>wt});var wt,O=o(()=>{wt={methods:{validateCurrentValue(e){let t=this.getURLInstance(e);return t?t.toString().replace(/([a-zA-Z0-9]+\:\/\/)+/,"").replace(t.host,this.unicodeUriFilter(t.host)):null}}}});var $=o(()=>{});var P,S=o(()=>{P=`{% block heptacom_admin_open_auth_user_confirm %}
    <div class="heptacom-admin-open-auth-user-confirm-login">
        <mt-loader v-if="loading"></mt-loader>
        <template v-else>
            <mt-loader v-if="waitingForConfirmation"></mt-loader>
            <sw-card-section
                class="heptacom-admin-open-auth-user-confirm-login--clients"
                :divider="sectionDivider"
                v-if="clients.length > 0"
            >
                <mt-banner
                    v-if="popupsAreBlocked"
                    variant="attention"
                >
                    {{ $tc('heptacom-admin-open-auth-user-confirm-login.popupsBlocked') }}
                </mt-banner>
                <template
                    v-for="client of clients"
                    :key="client.id"
                >
                    <mt-button
                        block
                        variant="secondary"
                        @click="startAuthFlow(client)"
                    >
                        {{ $t('heptacom-admin-open-auth-user-confirm-login.confirmWith', {
                            'clientName': client.name
                        }) }}
                        <mt-icon
                            name="regular-external-link-s"
                            size="16px"
                        ></mt-icon>
                    </mt-button>
                </template>
            </sw-card-section>
        </template>
    </div>
{% endblock %}
`});var U={};r(U,{default:()=>$t});function Ot(e){try{let t=new URL(e);return["http:","https:"].includes(t.protocol)?t.origin:null}catch{return null}}var Ei,h,yt,R,Ct,xt,$t,F=o(()=>{$();S();({Component:Ei,Context:h,Mixin:yt}=Shopware),R="HeptacomAdminOpenAuthConfirmState",Ct="1795629378",xt="1795701277";$t={template:P,inject:["loginService","repositoryFactory"],mixins:[yt.getByName("notification")],props:{divider:{type:Boolean,default:!0}},data(){return{loading:!0,clients:[],waitingForConfirmation:!1,confirmationClient:null,popupsAreBlocked:null}},computed:{heptacomAdminOpenAuthClientsRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},httpClient(){return this.heptacomAdminOpenAuthClientsRepository.httpClient},sectionDivider(){return this.divider?"bottom":""}},created(){this.createdComponent()},methods:{createdComponent(){this.loadClients()},loadClients(){this.loading=!0,this.clients=[],this.getConnectedClients().then(e=>{this.clients=e}).finally(()=>{this.loading=!1})},startAuthFlow(e){let t=this;this.waitingForConfirmation=!0,this.popupsAreBlocked=null,this.confirmationClient=e,localStorage.removeItem(R),this.getConfirmRedirectUrl(e.id).then(i=>{let n=Math.floor((screen.width-600)/2),a=Math.floor((screen.height-600)/2),l=window.open(i,this.$t("heptacom-admin-open-auth-user-confirm-login.confirmWith",{clientName:e.name}),`location=0,status=0,width=600,height=600, top=${a}, left=${n}`),s=null,_=window.setTimeout(()=>{(!l||l.closed||typeof l.closed>"u")&&(t.popupsAreBlocked=!0,t.waitingForConfirmation=!1,s&&window.clearInterval(s))},1200);try{l.focus(),t.popupsAreBlocked=!1}catch{t.popupsAreBlocked=!0,t.waitingForConfirmation=!1,window.clearTimeout(_);return}s=window.setInterval(()=>{if(!this.waitingForConfirmation){window.clearInterval(s),window.clearTimeout(_),this.popupsAreBlocked=!1,l.close();return}if(l.closed){window.clearInterval(s),window.clearTimeout(_),this.popupsAreBlocked=!1,this.waitingForConfirmation=!1;let g=localStorage.getItem(R);g&&this.verifyByState(JSON.parse(g).state)}},1e3)})},abortAuthFlow(){this.confirmationClient=null,this.waitingForConfirmation=!1},getConnectedClients(){let e=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(h.api);return this.httpClient.get("/_admin/open-auth/client/list",{headers:e}).then(t=>t.data.data.filter(i=>i.connected))},getConfirmRedirectUrl(e){let t=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(h.api);return this.httpClient.get(`/_admin/open-auth/${e}/confirm`,{headers:t}).then(i=>i.data.target)},verifyByState(e){this.httpClient.post("/oauth/token",{grant_type:"heptacom_admin_open_auth_one_time_token",client_id:"administration",scope:"user-verified",one_time_token:e},{baseURL:h.api.apiPath}).then(t=>{let i={...h.api};i.authToken.access=t.data.access_token;let n={...this.loginService.getBearerAuthentication(),access:i.authToken.access};this.loginService.setBearerAuthentication(n),this.$emit("confirm",i)}).catch(t=>{let i=t?.response?.data?.errors??[],n=i.find(l=>String(l?.code)===xt),a=n?Ot(n.detail):null;if(a!==null){let l=a+window.location.pathname+"#/login";this.createNotificationError({message:this.$t("heptacom-admin-open-auth.login.differentHost",{origin:a}),actions:[{label:this.$t("heptacom-admin-open-auth.login.openOnOrigin",{origin:a}),method:()=>{window.location.href=l}}]});return}if(i.some(l=>String(l?.code)===Ct)){this.createNotificationError({message:this.$tc("heptacom-admin-open-auth.login.differentBrowser")});return}throw t})}}}});var I,M=o(()=>{I=`{% block heptacom_admin_open_auth_url_clients %}
    <mt-card
        v-if="heptacomAdminOpenAuthClients.length > 0"
        position-identifier="heptacom-admin-open-auth-user-profile-sso"
        :title="$tc('heptacom-admin-open-auth-url-clients.title')"
        :isLoading="heptacomAdminOpenAuthLoading"
    >
        {% block heptacom_admin_open_auth_url_clients_content %}
            <template #default>
                {% block heptacom_admin_open_auth_url_clients_cards %}
                    <sw-container rows="1fr">
                        <sw-card-section
                            v-for="(client, clientIndex) of heptacomAdminOpenAuthClients"
                            :key="client.id"
                            :slim="true"
                            :divider="heptacomAdminOpenAuthClients.length - 1 !== clientIndex ? 'bottom' : ''"
                        >
                            {% block sw_profile_index_admin_open_auth_clients_cards_item %}
                                <sw-container columns="1fr auto">
                                    {% block sw_profile_index_admin_open_auth_clients_cards_item_provider %}
                                        <div>
                                            <template v-if="acl.can('heptacom_admin_open_auth_client.editor')">
                                                <router-link
                                                    :to="{ name: 'heptacom.admin.open.auth.client.edit', params: { id: client.id } }"
                                                    type="internal"
                                                    variant="primary">
                                                    {{ client.name }}
                                                </router-link>
                                            </template>
                                            <template v-else>
                                                {{ client.name }}
                                            </template>
                                        </div>
                                    {% endblock %}

                                    {% block sw_profile_index_admin_open_auth_clients_cards_item_action %}
                                    <template v-if="isMe">
                                        <mt-button
                                            v-if="client.connected"
                                            @click="revokeHeptacomAdminOpenAuthUserKey(client.id)"
                                            icon="regular-minus"
                                        >
                                            {{ $t('heptacom-admin-open-auth-url-clients.userKeys.actions.revoke') }}
                                        </mt-button>
                                        <mt-button
                                            v-else
                                            @click="redirectToLoginMask(client.id)"
                                            icon="regular-plus"
                                        >
                                            {{ $t('heptacom-admin-open-auth-url-clients.userKeys.actions.connect') }}
                                        </mt-button>
                                    </template>
                                    <template v-else>
                                        <template
                                            v-if="client.connected"
                                        >
                                            <sw-label variant="success" size="medium" appearance="pill">
                                                {{ $t('heptacom-admin-open-auth-url-clients.userKeys.states.connected') }}
                                            </sw-label>
                                        </template>
                                        <template
                                            v-else
                                        >
                                            <sw-label variant="info" size="medium" appearance="pill">
                                                {{ $t('heptacom-admin-open-auth-url-clients.userKeys.states.notConnected') }}
                                            </sw-label>
                                        </template>
                                    </template>
                                    {% endblock %}
                                </sw-container>
                            {% endblock %}
                        </sw-card-section>
                    </sw-container>
                {% endblock %}
            </template>
        {% endblock %}
    </mt-card>
{% endblock %}
`});var q={};r(q,{default:()=>Pt});var f,Pt,L=o(()=>{M();({Context:f}=Shopware),Pt={template:I,inject:["acl","repositoryFactory"],props:{userId:{type:String,required:!1,default:null},isUserLoading:{type:Boolean,required:!1,default:!1}},data(){return{heptacomAdminOpenAuthLoading:!0,heptacomAdminOpenAuthClients:[]}},computed:{heptacomAdminOpenAuthClientsRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},heptacomAdminOpenAuthHttpClient(){return this.heptacomAdminOpenAuthClientsRepository.httpClient},isMe(){return Shopware.Store.get("session").currentUser.id===this.userId}},watch:{isUserLoading:{handler(){this.loadHeptacomAdminOpenAuth().then()}}},created(){this.loadHeptacomAdminOpenAuth().then()},methods:{async loadHeptacomAdminOpenAuth(){if(this.isUserLoading||this.userId===null)return;this.heptacomAdminOpenAuthLoading=!0,this.heptacomAdminOpenAuthClients=[];let e=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(f.api),t=await this.heptacomAdminOpenAuthHttpClient.get("/_admin/open-auth/client/list",{headers:e,params:{userId:this.userId}});this.heptacomAdminOpenAuthClients=t.data.data,this.heptacomAdminOpenAuthLoading=!1},async redirectToLoginMask(e){let t=window.location.pathname+window.location.search+window.location.hash,i=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(f.api),n=await this.heptacomAdminOpenAuthHttpClient.post(`/_action/open-auth/${e}/connect?redirectTo=${encodeURIComponent(t)}`,{},{headers:i});window.location.href=n.data.target},async revokeHeptacomAdminOpenAuthUserKey(e){let t=this.heptacomAdminOpenAuthClientsRepository.buildHeaders(f.api);await this.heptacomAdminOpenAuthHttpClient.post(`/_action/open-auth/${e}/disconnect`,{},{headers:t}),await this.loadHeptacomAdminOpenAuth()}}}});var H,j=o(()=>{H=`{% block heptacom_admin_open_auth_role_assignment_action_config %}
    <mt-switch
        :label="$t('heptacom-admin-open-auth-client.actions.heptacomAdminOpenAuthRoleAssignment.userBecomeAdmin')"
        v-model="rule.actionConfig.userBecomeAdmin"
    ></mt-switch>

    <sw-entity-multi-id-select
        v-if="!rule.actionConfig.userBecomeAdmin"
        :repository="aclRoleRepository"
        v-model:value="rule.actionConfig.aclRoleIds"
        :label="$t('heptacom-admin-open-auth-client.actions.heptacomAdminOpenAuthRoleAssignment.defaultAclRoles')"
    ></sw-entity-multi-id-select>

    <mt-banner
        v-if="acknowledgement"
        :variant="acknowledgement.withdrawnAt ? 'neutral' : 'attention'"
        :title="$t(acknowledgement.withdrawnAt ? acknowledgementSnippetPrefix + '.withdrawnTitle' : acknowledgementSnippetPrefix + '.title')"
    >
        <div>{{ acknowledgementBy }}</div>
        <div>{{ acknowledgementRoles }}</div>
        <div v-if="acknowledgement.withdrawnAt">
            {{ $t(acknowledgementSnippetPrefix + '.withdrawn', { date: formatDate(acknowledgement.withdrawnAt) }) }}
        </div>
    </mt-banner>
{% endblock %}
`});var N={};r(N,{default:()=>Tt});var Tt,B=o(()=>{j();Tt={template:H,inject:["repositoryFactory"],props:{client:{required:!0,type:Object},rule:{required:!0,type:Object}},computed:{aclRoleRepository(){return this.repositoryFactory.create("acl_role")},acknowledgement(){return this.rule.actionConfig?.unconditionalAdminAcknowledgement??null},acknowledgementSnippetPrefix(){return"heptacom-admin-open-auth-client.actions.heptacomAdminOpenAuthRoleAssignment.acknowledgement"},acknowledgementBy(){let e=this.acknowledgement,t=this.formatDate(e.acknowledgedAt);return e.userId?this.$t(`${this.acknowledgementSnippetPrefix}.by`,{name:e.name||e.username||e.userId,username:e.username??e.userId,date:t}):e.integrationId?this.$t(`${this.acknowledgementSnippetPrefix}.byIntegration`,{integrationId:e.integrationId,date:t}):this.$t(`${this.acknowledgementSnippetPrefix}.bySystem`,{date:t})},acknowledgementRoles(){let e=[...this.acknowledgement.roleNames??[]];return this.acknowledgement.admin&&e.unshift(this.$t(`${this.acknowledgementSnippetPrefix}.administrator`)),this.$t(`${this.acknowledgementSnippetPrefix}.roles`,{roles:e.length>0?e.join(", "):this.$t(`${this.acknowledgementSnippetPrefix}.noRoles`)})}},methods:{formatDate(e){return e?Shopware.Utils.format.date(e,{hour:"2-digit",minute:"2-digit"}):""}}}});var K,z=o(()=>{K=`{% block heptacom_admin_open_auth_client_rule_container %}
    <div>
        <mt-loader v-if="isLoading"></mt-loader>
        <template v-else>
            <template
                v-for="rule in sortedRules"
                :key="rule.id"
            >
                <heptacom-admin-open-auth-client-rule-item
                    :rule="rule"
                    :client="client"
                    :action="action"
                    @conditions-deleted="conditionsDeleted"
                    @move-up="moveRuleUp(rule)"
                    @move-down="moveRuleDown(rule)"
                    @delete="deleteRule(rule)"
                ></heptacom-admin-open-auth-client-rule-item>
            </template>
            <mt-banner
                v-if="sortedRules.length === 0"
                variant="attention"
            >
                {{ $t('heptacom-admin-open-auth-client.components.rule-container.warningEmpty') }}
            </mt-banner>
            <mt-button
                block
                @click="addRule"
                variant="secondary"
            >
                {{ $t('global.default.add') }}
            </mt-button>
        </template>
    </div>
{% endblock %}
`});var X={};r(X,{default:()=>Et});var Et,J=o(()=>{z();Et={template:K,inject:["repositoryFactory","ruleConditionsConfigApiService"],props:{client:{required:!0,type:Object},action:{required:!0,type:Array}},data(){return{isLoading:!1}},computed:{ruleRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule")},sortedRules(){return this.client.rules.filter(e=>e.actionName===this.action.name).sort((e,t)=>e.position-t.position)}},created(){this.createdComponent().then()},methods:{async createdComponent(){this.isLoading=!0,await this.loadConditionData(),this.isLoading=!1},async loadConditionData(){await this.ruleConditionsConfigApiService.load()},addRule(){let e=this.ruleRepository.create();e.clientId=this.client.id,e.actionName=this.action.name,e.actionConfig={},e.position=this.sortedRules.length,this.client.rules.add(e)},conditionsDeleted(e){this.$emit("conditions-deleted",e)},moveRuleUp(e){this.swapRules(e.position,e.position-1)},moveRuleDown(e){this.swapRules(e.position,e.position+1)},deleteRule(e){this.$emit("rule-deleted",e.id),this.client.rules.remove(e.id);let t=0;for(let i of this.sortedRules)i.position=t,t++},swapRules(e,t){let i=null,n=null;for(let a of this.sortedRules){if(i===null&&a.position===e){i=a;continue}if(n===null&&a.position===t){n=a;continue}}i===null||n===null||(i.position=t,n.position=e)}}}});var G=o(()=>{});var Z,W=o(()=>{Z=`{% block heptacom_admin_open_auth_client_rule_item %}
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
                <mt-icon
                    v-if="expanded"
                    class="heptacom-admin-open-auth-rule-item__collapse-header-collapsed-indicator"
                    name="regular-chevron-down-xxs"
                    size="12px"
                />
                <mt-icon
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
                :condition-repository="conditionRepository" {# any entity repository that has children and the above specified association field #}
                :condition-data-provider-service="heptacomOauthRuleDataProvider"
                :association-value="rule.id" {# the association id (so in this case the ruleId) #}
                :root-condition="null"
                @conditions-changed="onConditionsChanged"
            />
            <mt-switch
                :label="$t('heptacom-admin-open-auth-client.components.rule-item.stopOnMatch')"
                v-model="rule.stopOnMatch"
            ></mt-switch>
            <component
                v-if="rule && action"
                :is="action.component"
                v-bind="actionConfigProps"
            ></component>
            <div class="heptacom-admin-open-auth-rule-item__collapse-footer">
                <mt-button
                    block
                    variant="secondary"
                    @click="onMoveUp"
                >
                    <template #iconFront>
                        <mt-icon
                            name="regular-chevron-up-xxs"
                            size="12px"
                        />
                    </template>
                    {{ $tc('heptacom-admin-open-auth-client.components.rule-item.moveUp') }}
                </mt-button>
                <mt-button
                    block
                    variant="critical"
                    @click="onDelete"
                >
                    {{ $tc('global.default.delete') }}
                </mt-button>
                <mt-button
                    block
                    variant="secondary"
                    @click="onMoveDown"
                >
                    {{ $tc('heptacom-admin-open-auth-client.components.rule-item.moveDown') }}
                    <template #iconBack>
                        <mt-icon
                            name="regular-chevron-down-xxs"
                            size="12px"
                        />
                    </template>
                </mt-button>
            </div>
        </template>
    </sw-collapse>
{% endblock %}
`});var Q={};r(Q,{default:()=>Ht});var Ht,Y=o(()=>{G();W();Ht={template:Z,inject:["repositoryFactory","heptacomOauthRuleDataProvider"],props:{isLoading:{required:!1,type:Boolean,default:!1},client:{required:!0,type:Object},rule:{required:!0,type:Object},action:{required:!0,type:Object}},computed:{conditionRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule_condition")},scopes(){return["global",this.client.provider]},actionConfigProps(){return{rule:this.rule,client:this.client}}},methods:{onConditionsChanged({deletedIds:e}){e.length>0&&this.$emit("conditions-deleted",e)},onMoveUp(){this.$emit("move-up",{})},onMoveDown(){this.$emit("move-down",{})},onDelete(){this.$emit("delete",{})}}}});var V=o(()=>{});var te,ee=o(()=>{te=`{% block heptacom_admin_open_auth_client_create_page %}
    <sw-page
        :showSearchBar="false"
        class="heptacom-admin-open-auth-client-create-page"
    >
        {% block heptacom_admin_open_auth_client_create_page_inner %}{% endblock %}

        {% block heptacom_admin_open_auth_client_create_page_smart_bar_header %}
        <template #smart-bar-header>
            <h2>
                {{ $t('heptacom-admin-open-auth-client.pages.create.header') }}
            </h2>
        </template>
        {% endblock heptacom_admin_open_auth_client_create_page_smart_bar_header %}

        {% block heptacom_admin_open_auth_client_create_page_content %}
        <template #content>
            <template v-if="isLoading">
                {% block heptacom_admin_open_auth_client_create_page_content_loader %}
                <mt-loader></mt-loader>
                {% endblock %}
            </template>

            <template v-else>
                {% block heptacom_admin_open_auth_client_create_page_content_providers %}
                <sw-card-view class="heptacom-admin-open-auth-client-create_card-view">
                    {% block heptacom_admin_open_auth_client_create_page_content_providers_list %}
                    <template
                        v-for="provider of items"
                        :key="provider.key"
                    >
                        <mt-card
                            :title="provider.label"
                            :classes="provider.classes"
                            :position-identifier="'heptacom-admin-open-auth-client-create-provider-' + provider.key"
                        >
                            {% block heptacom_admin_open_auth_client_create_page_content_providers_list_item %}
                            {% block heptacom_admin_open_auth_client_create_page_content_providers_list_item_logo %}
                            <div class="logo">
                                <img
                                    :src="assetFilter('/kskheptacomadminopenauth/static/logo/'+provider.logoFile)"
                                    :alt="provider.label"
                                />
                            </div>
                            {% endblock %}

                            {% block heptacom_admin_open_auth_client_create_page_content_providers_list_item_action %}
                            <mt-button
                                @click="createClient(provider)"
                                class="heptacom-admin-open-auth-client-create-page-providers-provider--action"
                                block
                                variant="secondary"
                            >
                                {{ provider.actionLabel }}
                            </mt-button>
                            {% endblock %}
                            {% endblock %}
                        </mt-card>
                    </template>
                    {% endblock %}
                </sw-card-view>
                {% endblock %}
            </template>
        </template>
        {% endblock %}
    </sw-page>
{% endblock %}
`});var ie={};r(ie,{default:()=>Bt});var Bt,ne=o(()=>{V();ee();Bt={template:te,inject:["HeptacomAdminOpenAuthProviderApiService"],data(){return{isLoading:!0,items:null}},created(){this.loadData()},computed:{assetFilter(){return Shopware.Filter.getByName("asset")}},methods:{loadData(){this.isLoading=!0,this.loadProviders().then(()=>{this.isLoading=!1})},loadProviders(){return this.items=[],this.HeptacomAdminOpenAuthProviderApiService.list().then(e=>{this.items=e.data.map(t=>({key:t,label:this.$t(`heptacomAdminOpenAuthClient.providers.${t}.label`),logoFile:this.$t(`heptacomAdminOpenAuthClient.providers.${t}.logoFile`),actionLabel:this.$te(`.heptacomAdminOpenAuthClient.providersCreate.${t}`)?this.$t(`heptacomAdminOpenAuthClient.providersCreate.${t}`):this.$t("heptacom-admin-open-auth-client.pages.create.actions.create"),classes:["heptacom-admin-open-auth-client-create-page-providers-provider",`heptacom-admin-open-auth-client-create-page-providers--provider-${t}`]})).sort((t,i)=>t.label.localeCompare(i.label)),this.isLoading=!1})},createClient(e){return this.HeptacomAdminOpenAuthProviderApiService.factorize(e.key).then(t=>{this.$router.push({name:"heptacom.admin.open.auth.client.edit",params:{id:t.data.id}})})}}}});var oe=o(()=>{});var re,ae=o(()=>{re=`{% block heptacom_admin_open_auth_client_edit_page %}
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
            <mt-button
                variant="secondary"
                :disabled="isLoading"
                :isLoading="isLoading"
                :link="item ? $t('heptacomAdminOpenAuthClient.providers.' + item.provider + '.helpUrl') : ''"
            >
                <template #iconFront>
                    <mt-icon
                        name="regular-external-link"
                        size="16px"
                    ></mt-icon>
                </template>
                {{ $t('heptacom-admin-open-auth-client.pages.edit.actions.help') }}
            </mt-button>
            {% endblock %}

            {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions_delete %}
            <mt-button
                v-if="acl.can('heptacom_admin_open_auth_client.deleter')"
                :disabled="isLoading"
                @click="showDeleteModal = true"
                variant="critical"
            >
                {{ $t('heptacom-admin-open-auth-client.pages.edit.actions.delete') }}
            </mt-button>
            {% endblock %}

            {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions_cancel %}
            <mt-button
                :disabled="isLoading"
                variant="secondary"
                @click="cancelEdit"
            >
                {{ $t('heptacom-admin-open-auth-client.pages.edit.actions.cancel') }}
            </mt-button>
            {% endblock %}

            {% block heptacom_admin_open_auth_client_edit_page_search_bar_actions_save %}
            <sw-button-process
                :disabled="isLoading"
                :isLoading="isLoading"
                @click.prevent="onSaveClicked"
                v-model:value="isSaveSuccessful"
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
                {% block heptacom_admin_open_auth_client_edit_page_content_unconditional_admin_warning %}
                <mt-banner
                    v-if="clientUnconditionalAdminRuleIds.length > 0"
                    variant="critical"
                    :title="$t('heptacom-admin-open-auth-client.unconditionalAdmin.title')"
                >
                    {{ $t('heptacom-admin-open-auth-client.unconditionalAdmin.warning') }}
                    <div style="margin-top: 12px;">
                        <mt-button
                            size="small"
                            variant="secondary"
                            @click="onAcknowledgeClicked"
                        >
                            {{ $t('heptacom-admin-open-auth-client.unconditionalAdmin.acknowledge') }}
                        </mt-button>
                    </div>
                </mt-banner>
                {% endblock %}

                {% block heptacom_admin_open_auth_client_edit_page_content_base_settings %}
                <mt-card
                    :isLoading="isLoading"
                    position-identifier="heptacom-admin-open-auth-client-edit-page-base-settings"
                >
                    <template v-if="item">
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_name %}
                        <mt-text-field
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.name')"
                            v-model="item.name"
                        ></mt-text-field>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_active %}
                        <mt-switch
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.active')"
                            v-model="item.active"
                        ></mt-switch>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_can_login %}
                        <mt-switch
                            :disabled="!item.active"
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.login')"
                            v-model="item.login"
                        ></mt-switch>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_can_connect %}
                        <mt-switch
                            :disabled="!item.active"
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.connect')"
                            v-model="item.connect"
                        ></mt-switch>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_store_user_token %}
                        <mt-switch
                            :disabled="!item.active"
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.storeUserToken')"
                            v-model="item.storeUserToken"
                        ></mt-switch>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_keep_user_updated %}
                        <mt-switch
                            :disabled="!item.active"
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.keepUserUpdated')"
                            :helpText="$t('heptacom-admin-open-auth-client.pages.edit.fields.keepUserUpdatedHelpText')"
                            v-model="item.keepUserUpdated"
                        ></mt-switch>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_trust_idp_emails %}
                        <mt-switch
                            :disabled="!item.active"
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.trustIdpEmails')"
                            :helpText="$t('heptacom-admin-open-auth-client.pages.edit.fields.trustIdpEmailsHelpText')"
                            v-model="item.trustIdpEmails"
                        ></mt-switch>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_redirect_uri %}
                        <mt-text-field
                            v-if="redirectUri"
                            copyable
                            copyableTooltip
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.redirectUri')"
                            v-model="redirectUri"
                            disabled
                        ></mt-text-field>
                        {% endblock %}
                        {% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_metadata_uri %}
                        <mt-text-field
                            v-if="metadataUri"
                            :copyable="true"
                            :copyableTooltip="true"
                            :label="$t('heptacom-admin-open-auth-client.pages.edit.fields.metadataUri')"
                            v-model="metadataUri"
                            disabled
                        ></mt-text-field>
                        <mt-button
                            v-if="metadataUri"
                            class="sw-button__metadata-download"
                            :disabled="!metadataUri"
                            :link="metadataUri"
                            size="small"
                            block
                            variant="secondary"
                        >
                            {{ $t('heptacom-admin-open-auth-client.pages.edit.fields.downloadMetadata') }}
                        </mt-button>
                        {% endblock %}
                        {% endblock %}
                    </template>
                </mt-card>
                {% endblock %}

                {% block heptacom_admin_open_auth_client_edit_page_content_actions %}
                <mt-card
                    :isLoading="isLoading"
                    :title="$t('heptacom-admin-open-auth-client.pages.edit.ruleActions.title')"
                    position-identifier="heptacom-admin-open-auth-client-edit-page-actions"
                    large
                >
                    <template v-if="item && defaultActionTab !== ''">
                        {% block heptacom_admin_open_auth_client_edit_page_content_actions_inner %}
                        <sw-tabs :default-item="defaultActionTab" :small="false" large>
                            <template #default="{ active }">
                                <template
                                    v-for="action in actions"
                                    :key="action.name"
                                >
                                    <sw-tabs-item
                                        :active-tab="active"
                                        :name="action.name"
                                    >
                                        {{ $t('heptacom-admin-open-auth-client.actions.' + action.name + '.label') }}
                                    </sw-tabs-item>
                                </template>
                            </template>

                            <template #content="{ active }">
                                <heptacom-admin-open-auth-client-rule-container
                                    v-if="actions[active] !== undefined"
                                    :client="item"
                                    :action="actions[active]"
                                    @rule-deleted="onRuleDeleted"
                                    @conditions-deleted="onConditionsDeleted"
                                ></heptacom-admin-open-auth-client-rule-container>
                            </template>
                        </sw-tabs>
                        {% endblock %}
                    </template>
                </mt-card>
                {% endblock %}

                {% block heptacom_admin_open_auth_client_edit_page_content_provider_settings %}
                <component
                    v-if="item && item.provider"
                    :is="providerSettingsComponent"
                    v-bind="providerSettingsProps"
                ></component>
                {% endblock %}
            </sw-card-view>
            {% block heptacom_admin_open_auth_client_edit_page_content_modal_unconditional_admin %}
            <sw-modal
                v-if="showUnconditionalAdminModal"
                :title="$t('heptacom-admin-open-auth-client.unconditionalAdmin.modal.title')"
                @modal-close="showUnconditionalAdminModal = false"
                variant="small"
            >
                <p>
                    {{ $t('heptacom-admin-open-auth-client.unconditionalAdmin.modal.explanation') }}
                </p>

                <template #modal-footer>
                    <mt-button
                        size="small"
                        @click="showUnconditionalAdminModal = false"
                        variant="secondary"
                    >
                        {{ $t('heptacom-admin-open-auth-client.unconditionalAdmin.modal.cancel') }}
                    </mt-button>
                    <mt-button
                        size="small"
                        variant="critical"
                        @click="onConfirmUnconditionalAdmin"
                    >
                        {{ $t('heptacom-admin-open-auth-client.unconditionalAdmin.modal.confirm') }}
                    </mt-button>
                </template>
            </sw-modal>
            {% endblock %}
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
                    <mt-button
                        size="small"
                        @click="showDeleteModal = false"
                        variant="secondary"
                    >
                        {{ $t('heptacom-admin-open-auth-client.pages.edit.modals.delete.cancel') }}
                    </mt-button>
                    {% endblock %}

                                {% block heptacom_admin_open_auth_client_edit_page_content_modal_delete_delete %}
                    <mt-button
                        size="small"
                        variant="critical"
                        @click="onConfirmDelete"
                    >
                        {{ $t('heptacom-admin-open-auth-client.pages.edit.modals.delete.confirm') }}
                    </mt-button>
                    {% endblock %}
                </template>
                {% endblock %}
            </sw-modal>
            {% endblock %}
        </template>
        {% endblock %}
    </sw-page>
{% endblock %}
`});var se={};r(se,{default:()=>Xt});var p,le,Kt,de,Xt,ce=o(()=>{oe();ae();({Context:p,Mixin:le,Data:Kt}=Shopware),{Criteria:de}=Kt,Xt={template:re,inject:["acl","repositoryFactory","HeptacomAdminOpenAuthProviderApiService","HeptacomAdminOpenAuthRuleActionsApiService"],mixins:[le.getByName("placeholder"),le.getByName("notification")],props:{clientId:{required:!0,type:String}},data(){return{isLoading:!0,isSaveSuccessful:!1,item:null,showDeleteModal:!1,redirectUri:null,metadataUri:null,actions:{},defaultActionTab:"",deletedRuleIds:[],deletedConditionIds:[],unconditionalAdminRules:[],showUnconditionalAdminModal:!1}},created(){this.loadData()},computed:{dynamicName(){return this.placeholder(this.item,"name",this.$t("heptacom-admin-open-auth-client.pages.edit.title"))},clientRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},ruleRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule")},ruleConditionRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client_rule_condition")},clientCriteria(){let e=new de;return e.getAssociation("rules").addSorting(de.sort("position","ASC")),e.addAssociation("rules.conditions"),e},clientUnconditionalAdminRuleIds(){let e=Array.from(this.item?.rules??[]).filter(t=>this.isAcknowledged(t)).map(t=>t.id);return this.unconditionalAdminRules.filter(t=>t.clientId===this.clientId&&!t.acknowledged).map(t=>t.ruleId).filter(t=>!e.includes(t))},providerSlug(){return(this.item&&this.item.provider?this.item.provider:"").replace(/_/g,"-")},providerSettingsComponent(){return`heptacom-admin-open-auth-provider-${this.providerSlug}-settings`},providerSettingsProps(){return{item:this.item}}},methods:{loadData(){this.isLoading=!0,Promise.all([this.loadClient(),this.loadActions(),this.loadUnconditionalAdminRules()]).finally(()=>{this.isLoading=!1})},async loadClient(){this.item=null,this.item=await this.clientRepository.get(this.clientId,p.api,this.clientCriteria),this.redirectUri=(await this.HeptacomAdminOpenAuthProviderApiService.getRedirectUri(this.item.id)).target,this.metadataUri=(await this.HeptacomAdminOpenAuthProviderApiService.getMetadataUri(this.item.id)).target},async loadActions(){this.actions={};let e=await this.HeptacomAdminOpenAuthRuleActionsApiService.list();for(let t of e)this.actions[t.name]=t;e.length>0&&(this.defaultActionTab=e[0].name)},loadUnconditionalAdminRules(){return this.HeptacomAdminOpenAuthRuleActionsApiService.listUnconditionalAdminRules().then(e=>{this.unconditionalAdminRules=e}).catch(()=>{this.unconditionalAdminRules=[]})},flattenConditions(e,t=null,i=[],n=new Set){return Array.from(e??[]).forEach(a=>{n.has(a.id)||(n.add(a.id),i.push({id:a.id,parentId:a.parentId??t,type:a.type}),this.flattenConditions(a.children,a.id,i,n))}),i},isAlwaysTrue(e){return this.evaluateChildren(this.flattenConditions(e),null,"andContainer")===!0},evaluateChildren(e,t,i){let n=e.filter(a=>a.parentId===t&&a.type!=="scriptRule").map(a=>this.evaluateCondition(e,a));switch(i){case"andContainer":return n.includes(!1)?!1:n.includes(null)?null:!0;case"orContainer":return n.includes(!0)?!0:n.includes(null)?null:!1;case"notContainer":return n.length!==1||n[0]===null?null:!n[0];case"xorContainer":return n.includes(null)?null:n.filter(a=>a).length===1;default:return null}},evaluateCondition(e,t){return t.type==="alwaysValid"?!0:["andContainer","orContainer","notContainer","xorContainer"].includes(t.type)?this.evaluateChildren(e,t.id,t.type):null},isAcknowledged(e){return e.actionConfig?.unconditionalAdminAcknowledged===!0},acknowledgeRules(e){e.forEach(t=>{t.actionConfig={...t.actionConfig,unconditionalAdminAcknowledged:!0}})},newUnconditionalAdminRules(){return Array.from(this.item.rules??[]).filter(e=>e.actionConfig?.userBecomeAdmin===!0&&!this.isAcknowledged(e)&&!this.unconditionalAdminRules.some(t=>t.ruleId===e.id)&&this.isAlwaysTrue(e.conditions))},onAcknowledgeClicked(){this.acknowledgeRules(Array.from(this.item.rules??[]).filter(e=>this.clientUnconditionalAdminRuleIds.includes(e.id)))},onSaveClicked(){if(this.newUnconditionalAdminRules().length>0){this.showUnconditionalAdminModal=!0;return}this.saveItem()},onConfirmUnconditionalAdmin(){this.showUnconditionalAdminModal=!1,this.acknowledgeRules(this.newUnconditionalAdminRules()),this.saveItem()},cancelEdit(){this.$router.push({name:this.$route.meta.parentPath})},saveItem(){this.isLoading=!0,this.saveClient().then(this.syncDeletedConditions).then(this.syncDeletedRules).then(()=>(this.isSaveSuccessful=!0,this.loadData())).catch(e=>{let t=this.client.name;throw this.createNotificationError({title:this.$tc("global.notification.notificationSaveErrorTitle"),message:this.$tc("global.notification.notificationSaveErrorMessage",0,{entityName:t})}),e}).finally(()=>{this.isLoading=!1})},saveClient(){return this.clientRepository.save(this.item,p.api)},syncDeletedRules(){if(this.deletedRuleIds.length>0)return this.ruleRepository.syncDeleted(this.deletedRuleIds,p.api).then(()=>{this.deletedRuleIds=[]})},syncDeletedConditions(){if(this.deletedConditionIds.length>0)return this.ruleConditionRepository.syncDeleted(this.deletedConditionIds,p.api).then(()=>{this.deletedConditionIds=[]})},onRuleDeleted(e){this.deletedRuleIds.push(e)},onConditionsDeleted(e){this.deletedConditionIds=[...this.deletedConditionIds,...e]},onConfirmDelete(){return this.showDeleteModal=!1,this.isLoading=!0,this.clientRepository.delete(this.item.id,p.api).then(()=>{this.$router.push({name:"heptacom.admin.open.auth.client.settings"})}).catch(e=>{let t=this.client.name;throw this.createNotificationError({title:this.$tc("global.notification.notificationSaveErrorTitle"),message:this.$tc("global.notification.notificationSaveErrorMessage",0,{entityName:t})}),e}).finally(()=>{this.isLoading=!1})}}}});var me,pe=o(()=>{me=`{% block heptacom_admin_open_auth_client_listing_page %}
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
            <mt-button
                v-if="acl.can('heptacom_admin_open_auth_client.creator')"
                @click="this.$router.push({ name: 'heptacom.admin.open.auth.client.create' })"
                variant="primary"
            >
                {{ $t('heptacom-admin-open-auth-client.pages.listing.actions.create') }}
            </mt-button>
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
                    <mt-icon
                        :color="getLoginColor(item)"
                        v-tooltip="{ message: $t('heptacom-admin-open-auth-client.pages.listing.iconTooltip.active') }"
                        name="regular-sign-in"
                        size="16px"
                    ></mt-icon>
                    <mt-icon
                        :color="getConnectColor(item)"
                        v-tooltip="{ message: $t('heptacom-admin-open-auth-client.pages.listing.iconTooltip.connection') }"
                        name="regular-share"
                        size="16px"
                    ></mt-icon>
                </template>
                {% endblock %}

                {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing_columns_unconditional_admin %}
                <template #column-unconditionalAdmin="{ item }">
                    <mt-icon
                        v-if="hasUnconditionalAdminRule(item)"
                        color="#de294c"
                        v-tooltip="{ message: $t('heptacom-admin-open-auth-client.unconditionalAdmin.listingTooltip') }"
                        name="regular-exclamation-triangle"
                        size="16px"
                    ></mt-icon>
                </template>
                {% endblock %}

                        {% block heptacom_admin_open_auth_client_listing_page_content_entity_listing_columns_created_at %}
                <template #column-createdAt="{ item }">
                    {{ dateFilter(item.createdAt, { hour: '2-digit', minute: '2-digit' }) }}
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
`});var he=o(()=>{});var ue={};r(ue,{default:()=>Qt});var Gt,Wt,Zt,b,Qt,_e=o(()=>{pe();he();({Context:Gt,Data:Wt,Mixin:Zt}=Shopware),{Criteria:b}=Wt,Qt={template:me,inject:["acl","repositoryFactory","HeptacomAdminOpenAuthRuleActionsApiService"],mixins:[Zt.getByName("listing")],data(){return{isLoading:!0,items:null,unconditionalAdminClientIds:[]}},created(){this.getList()},computed:{clientRepository(){return this.repositoryFactory.create("heptacom_admin_open_auth_client")},clientCriteria(){let e=new b,t=this.getMainListingParams();return e.addAssociation("userKeys"),e.setLimit(t.limit),e.setPage(t.page),e.addSorting(b.sort(t.sortBy||"name",t.sortDirection||"ASC")),t.term&&t.term.length&&e.addFilter(b.contains("name",t.term)),e},columns(){return[{property:"active",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.active"),allowResize:!1,width:"50px"},{property:"name",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.name"),routerLink:"heptacom.admin.open.auth.client.edit"},{property:"unconditionalAdmin",label:"",allowResize:!1,sortable:!1,width:"50px"},{property:"provider",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.provider")},{property:"userKeys.length",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.users"),width:"100px"},{property:"createdAt",label:this.$t("heptacom-admin-open-auth-client.pages.listing.columns.createdAt"),width:"200px"}]},dateFilter(){return Shopware.Filter.getByName("date")}},methods:{getList(){return this.loadData()},loadData(){this.isLoading=!0,Promise.all([this.loadClients(),this.loadUnconditionalAdminClients()]).then(()=>{this.isLoading=!1})},loadClients(){return this.items=null,this.clientRepository.search(this.clientCriteria,Gt.api).then(e=>{this.items=e})},loadUnconditionalAdminClients(){return this.HeptacomAdminOpenAuthRuleActionsApiService.listUnconditionalAdminRules().then(e=>{this.unconditionalAdminClientIds=e.filter(t=>!t.acknowledged).map(t=>t.clientId)}).catch(()=>{this.unconditionalAdminClientIds=[]})},hasUnconditionalAdminRule(e){return this.unconditionalAdminClientIds.includes(e.id)},getLoginColor(e){return e.active?e.login?"#00cc00":"#cc0000":"#333333"},getConnectColor(e){return e.active?e.connect?"#00cc00":"#cc0000":"#333333"}}}});var ke,we=o(()=>{ke=`{% block heptacom_admin_open_auth_provider_cidaas_settings %}
    <mt-card position-identifier="heptacom-admin-open-auth-provider-cidaas-settings">
        <heptacom-admin-open-auth-url-field
            required
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.organizationUrl')"
            placeholder="my-company.cidaas.eu"
            v-model:value="item.config.organizationUrl"
        ></heptacom-admin-open-auth-url-field>
        <mt-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.clientId')"
            v-model="item.config.clientId"
        ></mt-text-field>
        <mt-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.clientSecret')"
            v-model="item.config.clientSecret"
        ></mt-password-field>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.cidaas.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
    </mt-card>
{% endblock %}
`});var ye={};r(ye,{default:()=>oi});var oi,Ce=o(()=>{we();oi={template:ke,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Oe,xe=o(()=>{Oe=`{% block heptacom_admin_open_auth_client_google_cloud_settings %}
    <mt-card
        position-identifier="heptacom-admin-open-auth-provider-google-cloud-settings"
    >
        <mt-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.google_cloud.clientId')"
            v-model="item.config.clientId"
        ></mt-text-field>
        <mt-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.google_cloud.clientSecret')"
            v-model="item.config.clientSecret"
        ></mt-password-field>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.google_cloud.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
    </mt-card>
{% endblock %}
`});var $e={};r($e,{default:()=>ri});var ri,Se=o(()=>{xe();ri={template:Oe,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Re,Pe=o(()=>{Re=`{% block heptacom_admin_open_auth_provider_jira_settings %}
    <mt-card position-identifier="heptacom-admin-open-auth-provider-jira-settings">
        <mt-text-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.jira.clientId')"
            v-model="item.config.clientId"
        ></mt-text-field>
        <mt-password-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.jira.clientSecret')"
            v-model="item.config.clientSecret"
        ></mt-password-field>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.jira.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
    </mt-card>
{% endblock %}
`});var Ue={};r(Ue,{default:()=>di});var di,Fe=o(()=>{Pe();di={template:Re,props:{item:{required:!0}}}});var Ie,Me=o(()=>{Ie=`{% block heptacom_admin_open_auth_provider_jumpcloud_settings %}
    {% block heptacom_admin_open_auth_provider_jumpcloud_settings_idp %}
        <mt-card
            :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderCardTitle')"
            position-identifier="heptacom-admin-open-auth-provider-jumpcloud-settings-idp"
        >
            <!-- auto config -->
            <mt-textarea
                :disabled="!!item.config.identityProviderMetadataUrl"
                :label="$t('heptacomAdminOpenAuthClient.providerFields.jumpcloud.identityProviderMetadataXml')"
                v-model="item.config.identityProviderMetadataXml"
            ></mt-textarea>
        </mt-card>
    {% endblock %}

    {% block heptacom_admin_open_auth_provider_jumpcloud_settings_attribute_mapping %}
        <mt-card
            :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.cardTitle')"
            position-identifier="heptacom-admin-open-auth-provider-jumpcloud-settings-attribute-mapping"
        >
            {% block heptacom_admin_open_auth_provider_jumpcloud_settings_attribute_mapping_inner %}
            <template v-for="mappedProperty of availableProperties">
                <mt-text-field
                    :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.field.' + mappedProperty)"
                    v-model="item.config.attributeMapping[mappedProperty]"
                ></mt-text-field>
            </template>
            {% endblock %}
        </mt-card>
    {% endblock %}
{% endblock %}
`});var qe={};r(qe,{default:()=>ci});var ci,Le=o(()=>{Me();ci={template:Ie,props:{item:{required:!0}},data(){return{availableProperties:["firstName","lastName","email","timezone","locale","roles"]}},watch:{item(e){e.config.attributeMapping||(e.config.attributeMapping={})}}}});var De,Te=o(()=>{De=`{% block heptacom_admin_open_auth_provider_keycloak_settings %}
    <mt-card
        position-identifier="heptacom-admin-open-auth-provider-keycloak-settings"
    >
        <mt-textarea
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.keycloak.keycloakOidcJson')"
            :placeholder="jsonPlaceholder"
            v-model="item.config.keycloakOidcJson"
        ></mt-textarea>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.keycloak.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
    </mt-card>
{% endblock %}
`});var Ee={};r(Ee,{default:()=>mi});var mi,je=o(()=>{Te();mi={template:De,props:{item:{required:!0}},data(){return{jsonPlaceholder:JSON.stringify({realm:"master","auth-server-url":"https://keycloak.my-company.com/auth/","ssl-required":"external",resource:"my-client",credentials:{secret:"abcdefghijgklmnopqrstuvwxyz"},"confidential-port":0},null,"	")}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Ne,He=o(()=>{Ne=`{% block heptacom_admin_open_auth_provider_microsoft_entra_id_oidc_settings %}
    <mt-card
        position-identifier="heptacom-admin-open-auth-provider-microsoft-entra-id-oidc-settings"
    >
        <mt-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_entra_id_oidc.tenantId')"
            v-model="item.config.tenantId"
        ></mt-text-field>
        <mt-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_entra_id_oidc.clientId')"
            v-model="item.config.clientId"
        ></mt-text-field>
        <mt-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_entra_id_oidc.clientSecret')"
            v-model="item.config.clientSecret"
        ></mt-password-field>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_entra_id_oidc.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
        <mt-switch
            :label="$t('heptacomAdminOpenAuthClient.providerFields.microsoft_entra_id_oidc.fetchPicture')"
            v-model="item.config.fetchPicture"
        ></mt-switch>
    </mt-card>
{% endblock %}
`});var Be={};r(Be,{default:()=>ui});var ui,ze=o(()=>{He();ui={template:Ne,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Xe,Ke=o(()=>{Xe=`{% block heptacom_admin_open_auth_provider_okta_settings %}
    <mt-card position-identifier="heptacom-admin-open-auth-provider-okta-settings">
        <heptacom-admin-open-auth-url-field
            required
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.organizationUrl')"
            placeholder="my-company.okta.com"
            v-model:value="item.config.organizationUrl"
        ></heptacom-admin-open-auth-url-field>
        <mt-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.clientId')"
            v-model="item.config.clientId"
        ></mt-text-field>
        <mt-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.clientSecret')"
            v-model="item.config.clientSecret"
        ></mt-password-field>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.okta.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
    </mt-card>
{% endblock %}
`});var Je={};r(Je,{default:()=>gi});var gi,Ge=o(()=>{Ke();gi={template:Xe,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var Ze,We=o(()=>{Ze=`{% block heptacom_admin_open_auth_provider_onelogin_settings %}
    <mt-card
        position-identifier="heptacom-admin-open-auth-provider-onelogin-settings"
    >
        <heptacom-admin-open-auth-url-field
            required
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.organizationUrl')"
            placeholder="my-company.onelogin.com"
            v-model:value="item.config.organizationUrl"
        ></heptacom-admin-open-auth-url-field>
        <mt-text-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.clientId')"
            v-model="item.config.clientId"
        ></mt-text-field>
        <mt-password-field
            required
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.clientSecret')"
            v-model="item.config.clientSecret"
        ></mt-password-field>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.onelogin.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
    </mt-card>
{% endblock %}
`});var Qe={};r(Qe,{default:()=>vi});var vi,Ye=o(()=>{We();vi={template:Ze,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var et,Ve=o(()=>{et=`{% block sw_condition_value_content %}
    <div
        class="heptacom-admin-open-auth-condition-authenticated-request sw-condition__condition-value"
    >
        {% block sw_condition_authenticated_request_field_redirect_url %}
        <heptacom-admin-open-auth-url-field
            v-model:value="requestUrl"
            placeholder="my-company.my-idp.com/api/v1/profile/groups"
            size="default"
            omitUrlHash
            required
            :disabled="disabled"
        />
        {% endblock %}

        {% block sw_condition_authenticated_request_field_jmes_path_expression %}
        <mt-text-field
            v-model="jmesPathExpression"
            placeholder="JMESPath query"
            size="default"
            required
            :disabled="disabled"
        />
        <mt-link
            type="external"
            as="a"
            class="heptacom-admin-open-auth-condition-authenticated-request--documentation-link"
            href="https://jmespath.org/"
        >
            {{ $tc('heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.jmesPathDocumentation') }}
        </mt-link>
        {% endblock %}
    </div>
{% endblock %}
`});var tt=o(()=>{});var it={};r(it,{default:()=>ki});var Ai,wi,ki,nt=o(()=>{Ve();tt();({Component:Ai}=Shopware),{mapPropertyErrors:wi}=Ai.getComponentHelper(),ki={template:et,computed:{requestUrl:{get(){return this.ensureValueExist(),this.condition.value.requestUrl||null},set(e){this.ensureValueExist(),this.condition.value={...this.condition.value,requestUrl:e}}},jmesPathExpression:{get(){return this.ensureValueExist(),this.condition.value.jmesPathExpression||null},set(e){this.ensureValueExist(),this.condition.value={...this.condition.value,jmesPathExpression:e}}},...wi("condition",["value.requestUrl","value.jmesPathExpression"]),currentError(){return this.conditionValueRequestUrlError||this.conditionValueJmesPathExpressionError}}}});var at,ot=o(()=>{at=`{% block sw_condition_value_content %}
    <div
        class="heptacom-admin-open-auth-condition-id-token sw-condition__condition-value"
    >
        {% block sw_condition_id_token_field_jmes_path_expression %}
        <mt-text-field
            v-model="jmesPathExpression"
            placeholder="JMESPath query"
            size="default"
            required
            :disabled="disabled"
        />
        <mt-link
            as="a"
            type="external"
            class="heptacom-admin-open-auth-condition-id-token--documentation-link"
            href="https://jmespath.org/"
        >
            {{ $tc('heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.jmesPathDocumentation') }}
        </mt-link>
        {% endblock %}
    </div>
{% endblock %}
`});var rt=o(()=>{});var lt={};r(lt,{default:()=>Oi});var Ci,xi,Oi,dt=o(()=>{ot();rt();({Component:Ci}=Shopware),{mapPropertyErrors:xi}=Ci.getComponentHelper(),Oi={template:at,computed:{jmesPathExpression:{get(){return this.ensureValueExist(),this.condition.value.jmesPathExpression||null},set(e){this.ensureValueExist(),this.condition.value={...this.condition.value,jmesPathExpression:e}}},...xi("condition",["value.jmesPathExpression"]),currentError(){return this.conditionValueJmesPathExpressionError}}}});var ct,st=o(()=>{ct=`{% block heptacom_admin_open_auth_provider_open_id_connect_settings %}
    <mt-card
        position-identifier="heptacom-admin-open-auth-provider-open-id-connect-settings"
    >
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.discoveryDocumentUrl')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.discoveryDocumentUrl-help')"
            :placeholder="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.discoveryDocumentUrl-placeholder')"
            v-model:value="item.config.discoveryDocumentUrl"
        ></heptacom-admin-open-auth-url-field>
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :disabled="!!item.config.discoveryDocumentUrl"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.authorization_endpoint')"
            v-model:value="item.config.authorization_endpoint"
        ></heptacom-admin-open-auth-url-field>
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :disabled="!!item.config.discoveryDocumentUrl"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.token_endpoint')"
            v-model:value="item.config.token_endpoint"
        ></heptacom-admin-open-auth-url-field>
        <heptacom-admin-open-auth-url-field
            :omitUrlHash="true"
            :omitUrlSearch="true"
            :disabled="!!item.config.discoveryDocumentUrl"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.userinfo_endpoint')"
            v-model:value="item.config.userinfo_endpoint"
        ></heptacom-admin-open-auth-url-field>
        <mt-text-field
            :required="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.clientId')"
            v-model="item.config.clientId"
        ></mt-text-field>
        <mt-password-field
            :required="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.clientSecret')"
            v-model="item.config.clientSecret"
        ></mt-password-field>
        <sw-tagged-field
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.additionalScopes')"
            v-model:value="item.config.scopes"
        ></sw-tagged-field>
        <mt-switch
            :label="$t('heptacomAdminOpenAuthClient.providerFields.open_id_connect.fetchPicture')"
            v-model="item.config.fetchPicture"
        ></mt-switch>
    </mt-card>
{% endblock %}
`});var pt={};r(pt,{default:()=>Si});var Si,mt=o(()=>{st();Si={template:ct,props:{item:{required:!0}},watch:{item(e){e.config.scopes||(e.config.scopes=[])}}}});var ut,ht=o(()=>{ut=`{% block heptacom_admin_open_auth_provider_saml2_settings %}
    <div>
        {% block heptacom_admin_open_auth_provider_saml2_settings_idp %}
        <mt-card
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
                v-model:value="item.config.identityProviderMetadataUrl"
            ></heptacom-admin-open-auth-url-field>
            <mt-textarea
                :disabled="!!item.config.identityProviderMetadataUrl"
                :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderMetadataXml')"
                :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderMetadataXml-help')"
                v-model="item.config.identityProviderMetadataXml"
            ></mt-textarea>
            <!-- manual config -->
            <mt-text-field
                :disabled="!!item.config.identityProviderMetadataUrl || !!item.config.identityProviderMetadataXml"
                :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderEntityId')"
                v-model="item.config.identityProviderEntityId"
            ></mt-text-field>
            <heptacom-admin-open-auth-url-field
                :omitUrlHash="true"
                :omitUrlSearch="true"
                :disabled="!!item.config.identityProviderMetadataUrl || !!item.config.identityProviderMetadataXml"
                :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderSsoUrl')"
                v-model:value="item.config.identityProviderSsoUrl"
            ></heptacom-admin-open-auth-url-field>
            <mt-textarea
                :disabled="!!item.config.identityProviderMetadataUrl || !!item.config.identityProviderMetadataXml"
                :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.identityProviderCertificate')"
                v-model="item.config.identityProviderCertificate"
            ></mt-textarea>
        </mt-card>
        {% endblock %}

        {% block heptacom_admin_open_auth_provider_saml2_settings_security %}
        <mt-card
            :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.cardTitle')"
            position-identifier="heptacom-admin-open-auth-provider-saml2-settings-security"
        >
            <sw-multi-select
                :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.requestedAuthnContexts')"
                :options="availableAuthnContexts"
                :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.requestedAuthnContextsHelp')"
                :placeholder="$t('heptacomAdminOpenAuthClient.providerFields.saml2.security.requestedAuthnContextsPlaceholder')"
                v-model:value="item.config.requestedAuthnContext"
            >
                </sw-multi-select>
        </mt-card>
        {% endblock %}

        {% block heptacom_admin_open_auth_provider_saml2_settings_attribute_mapping %}
        <mt-card
            :title="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.cardTitle')"
            position-identifier="heptacom-admin-open-auth-provider-saml2-settings-attribute-mapping"
        >
            {% block heptacom_admin_open_auth_provider_saml2_settings_attribute_mapping_inner %}
            <mt-select
                :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.templateSelect')"
                :placeholder="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.templateSelect-placeholder')"
                :options="mappingTemplateOptions"
                label-property="label"
                value-property="value"
                v-model="selectedMappingTemplate"
            ></mt-select>
            <div class="sw-field">
                <mt-button
                    :block="true"
                    size="small"
                    :disabled="!selectedMappingTemplate"
                    @click="onApplyMappingTemplate(selectedMappingTemplate)"
                    variant="secondary"
                >
                    {{ $t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.templateApply') }}
                </mt-button>
            </div>
            <template v-for="mappedProperty of availableProperties">
                <mt-text-field
                    :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.field.' + mappedProperty)"
                    v-model="item.config.attributeMapping[mappedProperty]"
                ></mt-text-field>
            </template>
            {% endblock %}
        </mt-card>
        {% endblock %}
    </div>
{% endblock %}
`});var _t={};r(_t,{default:()=>Ri});var Ri,gt=o(()=>{ht();Ri={template:ut,props:{item:{required:!0}},data(){return{selectedMappingTemplate:null,availableProperties:["firstName","lastName","email","timezone","locale","roles"],availableAuthnContexts:["urn:oasis:names:tc:SAML:2.0:ac:classes:unspecified","urn:oasis:names:tc:SAML:2.0:ac:classes:Kerberos","urn:oasis:names:tc:SAML:2.0:ac:classes:Password","urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport","urn:oasis:names:tc:SAML:2.0:ac:classes:Smartcard","urn:oasis:names:tc:SAML:2.0:ac:classes:SmartcardPKI","urn:oasis:names:tc:SAML:2.0:ac:classes:TLSClient","urn:oasis:names:tc:SAML:2.0:ac:classes:TimeSyncToken","urn:oasis:names:tc:SAML:2.0:ac:classes:X509","urn:federation:authentication:windows"].map(e=>({value:e,label:e.startsWith("urn:oasis:names:tc:SAML:2.0:ac:classes:")?e.substring(39):e})),attributeMappingTemplates:{friendlyNames:{firstName:"givenName",lastName:"surName",email:"emailAddress",roles:"memberOf"},x500:{firstName:"urn:oid:2.5.4.42",lastName:"urn:oid:2.5.4.4",email:"urn:oid:1.2.840.113549.1.9.1",roles:"urn:oid:1.3.6.1.4.1.5923.1.5.1.1"},entraId:{firstName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname",lastName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname",email:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",roles:"http://schemas.microsoft.com/ws/2008/06/identity/claims/role"}}}},computed:{mappingTemplateOptions(){return Object.keys(this.attributeMappingTemplates).map(e=>({value:e,label:this.$t(`heptacomAdminOpenAuthClient.providerFields.saml2.attributeMapping.template.${e}`)}))}},watch:{item(e){e.config.attributeMapping||(e.config.attributeMapping={})}},methods:{onApplyMappingTemplate(e){let t=this.attributeMappingTemplates[e];this.item.config.attributeMapping=Object.assign(this.item.config.attributeMapping,t)}}}});var{Component:v}=Shopware;v.extend("heptacom-admin-open-auth-url-field","sw-url-field",()=>Promise.resolve().then(()=>(O(),x)));v.register("heptacom-admin-open-auth-user-confirm-login",()=>Promise.resolve().then(()=>(F(),U)));v.register("heptacom-admin-open-auth-url-clients",()=>Promise.resolve().then(()=>(L(),q)));var T=`{% block sw_profile_index_general_password %}
    <template v-if="!denyPasswordLogin">
        {% parent %}
    </template>

    {% block sw_profile_index_admin_open_auth %}
        <heptacom-admin-open-auth-url-clients
            :isUserLoading="isUserLoading"
            :userId="userId"
        />
    {% endblock %}
{% endblock %}
`;var{Component:Ut}=Shopware;Ut.override("sw-profile-index-general",{template:T,inject:["loginService"],data(){return{denyPasswordLogin:window.heptacomAdminOpenAuthSettings?.disablePasswordLogin??!1,userId:null}},created(){this.userId=Shopware.Store.get("session")?.currentUser.id}});var D=`{% block sw_setting_user_detail_card_integrations %}
    <heptacom-admin-open-auth-url-clients
        :isUserLoading="isLoading"
        :userId="userId"
    />
    {% parent %}
{% endblock %}
`;var{Component:Mt}=Shopware;Mt.override("sw-users-permissions-user-detail",{template:D});var E=`{% block sw_settings_user_detail_content_confirm_password_modal_input__confirm_password %}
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
<<<<<<< HEAD
`;var{Component:qt}=Shopware;qt.override("sw-verify-user-modal",{template:E,inject:["systemConfigApiService"],data(){return{denyPasswordLogin:!1}},created(){this.systemConfigApiService.getValues("KskHeptacomAdminOpenAuth.config").then(e=>{this.denyPasswordLogin=e["KskHeptacomAdminOpenAuth.config.denyPasswordLogin"]})},methods:{onCloseConfirmPasswordModal(){return this.$refs.heptacomAdminOpenAuthUserConfirmLogin.abortAuthFlow(),this.$super("onCloseConfirmPasswordModal")},heptacomAdminOpenAuthUserConfirm(e){this.$emit("verified",e)}}});Shopware.Service("privileges").addPrivilegeMappingEntry({category:"permissions",parent:"settings",key:"heptacom_admin_open_auth_client",roles:{viewer:{privileges:["heptacom_admin_open_auth_client:read","heptacom_admin_open_auth_user_key:read","heptacom_admin_open_auth_client_rule:read","heptacom_admin_open_auth_client_rule_condition:read"],dependencies:[]},editor:{privileges:["heptacom_admin_open_auth_client:update","heptacom_admin_open_auth_client_rule:create","heptacom_admin_open_auth_client_rule:update","heptacom_admin_open_auth_client_rule:delete","heptacom_admin_open_auth_client_rule_condition:create","heptacom_admin_open_auth_client_rule_condition:update","heptacom_admin_open_auth_client_rule_condition:delete","user:read","acl_role:read"],dependencies:["heptacom_admin_open_auth_client.viewer"]},creator:{privileges:["heptacom_admin_open_auth_client:create"],dependencies:["heptacom_admin_open_auth_client.editor"]},deleter:{privileges:["heptacom_admin_open_auth_client:delete"],dependencies:["heptacom_admin_open_auth_client.viewer"]}}});var{Component:c,Module:Vt}=Shopware;c.register("heptacom-admin-open-auth-role-assignment-action-config",()=>Promise.resolve().then(()=>(B(),N)));c.register("heptacom-admin-open-auth-client-rule-container",()=>Promise.resolve().then(()=>(J(),X)));c.register("heptacom-admin-open-auth-client-rule-item",()=>Promise.resolve().then(()=>(V(),Q)));c.register("heptacom-admin-open-auth-client-create-page",()=>Promise.resolve().then(()=>(ne(),ie)));c.register("heptacom-admin-open-auth-client-edit-page",()=>Promise.resolve().then(()=>(ce(),se)));c.register("heptacom-admin-open-auth-client-listing-page",()=>Promise.resolve().then(()=>(_e(),ue)));Vt.register("heptacom-admin-open-auth-client",{type:"plugin",name:"heptacom-admin-open-auth-client.module.name",title:"heptacom-admin-open-auth-client.module.title",description:"heptacom-admin-open-auth-client.module.description",color:"#FFC2A2",icon:"regular-sign-in",routes:{create:{component:"heptacom-admin-open-auth-client-create-page",path:"create",meta:{parentPath:"heptacom.admin.open.auth.client.settings",privilege:"heptacom_admin_open_auth_client.creator"}},edit:{component:"heptacom-admin-open-auth-client-edit-page",path:"edit/:id",meta:{parentPath:"heptacom.admin.open.auth.client.settings",privilege:"heptacom_admin_open_auth_client.editor"},props:{default(e){return{clientId:e.params.id}}}},settings:{component:"heptacom-admin-open-auth-client-listing-page",path:"settings",meta:{parentPath:"sw.settings.index.system",privilege:"heptacom_admin_open_auth_client.viewer"}}},settingsItem:[{to:"heptacom.admin.open.auth.client.settings",group:"system",icon:"regular-sign-in",privilege:"heptacom_admin_open_auth_client.viewer"}]});var ge=e=>(e.addCondition("heptacomAdminOpenAuthMicrosoftEntraIdOidcGroups",{component:"sw-condition-generic",label:"heptacomAdminOpenAuthClient.providerFields.microsoft_entra_id_oidc.condition.rule.groupIds",scopes:["microsoft_entra_id_oidc"],group:"user"}),e);var fe=e=>(e.addCondition("heptacomAdminOpenAuthAuthenticatedRequest",{component:"heptacom-admin-open-auth-condition-authenticated-request",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.authenticatedRequest",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_entra_id_oidc","okta","onelogin"],group:"user"}),e.addCondition("heptacomAdminOpenAuthAuthenticatedODataRequest",{component:"heptacom-admin-open-auth-condition-authenticated-request",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.authenticatedODataRequest",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_entra_id_oidc","okta","onelogin"],group:"user"}),e.addCondition("heptacomAdminOpenAuthIdToken",{component:"heptacom-admin-open-auth-condition-jmes-path",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.idToken",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_entra_id_oidc","okta","onelogin"],group:"user"}),e);var ve=e=>(e.addCondition("heptacomAdminOpenAuthSaml2Role",{component:"sw-condition-generic",label:"heptacomAdminOpenAuthClient.providerFields.saml2.condition.rule.roles",scopes:["saml2"],group:"user"}),e);var be=`{% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_store_user_token %}
=======
`;var{Component:It}=Shopware;It.override("sw-verify-user-modal",{template:E,data(){return{denyPasswordLogin:window.heptacomAdminOpenAuthSettings?.disablePasswordLogin??!1}},methods:{onCloseConfirmPasswordModal(){return this.$refs.heptacomAdminOpenAuthUserConfirmLogin.abortAuthFlow(),this.$super("onCloseConfirmPasswordModal")},heptacomAdminOpenAuthUserConfirm(e){this.$emit("verified",e)}}});Shopware.Service("privileges").addPrivilegeMappingEntry({category:"permissions",parent:"settings",key:"heptacom_admin_open_auth_client",roles:{viewer:{privileges:["heptacom_admin_open_auth_client:read","heptacom_admin_open_auth_user_key:read","heptacom_admin_open_auth_client_rule:read","heptacom_admin_open_auth_client_rule_condition:read"],dependencies:[]},editor:{privileges:["heptacom_admin_open_auth_client:update","heptacom_admin_open_auth_client_rule:create","heptacom_admin_open_auth_client_rule:update","heptacom_admin_open_auth_client_rule:delete","heptacom_admin_open_auth_client_rule_condition:create","heptacom_admin_open_auth_client_rule_condition:update","heptacom_admin_open_auth_client_rule_condition:delete"],dependencies:["heptacom_admin_open_auth_client.viewer"]},creator:{privileges:["heptacom_admin_open_auth_client:create"],dependencies:["heptacom_admin_open_auth_client.editor"]},deleter:{privileges:["heptacom_admin_open_auth_client:delete"],dependencies:["heptacom_admin_open_auth_client.viewer"]}}});var{Component:c,Module:Yt}=Shopware;c.register("heptacom-admin-open-auth-role-assignment-action-config",()=>Promise.resolve().then(()=>(B(),N)));c.register("heptacom-admin-open-auth-client-rule-container",()=>Promise.resolve().then(()=>(J(),X)));c.register("heptacom-admin-open-auth-client-rule-item",()=>Promise.resolve().then(()=>(Y(),Q)));c.register("heptacom-admin-open-auth-client-create-page",()=>Promise.resolve().then(()=>(ne(),ie)));c.register("heptacom-admin-open-auth-client-edit-page",()=>Promise.resolve().then(()=>(ce(),se)));c.register("heptacom-admin-open-auth-client-listing-page",()=>Promise.resolve().then(()=>(_e(),ue)));Yt.register("heptacom-admin-open-auth-client",{type:"plugin",name:"heptacom-admin-open-auth-client.module.name",title:"heptacom-admin-open-auth-client.module.title",description:"heptacom-admin-open-auth-client.module.description",color:"#FFC2A2",icon:"regular-sign-in",routes:{create:{component:"heptacom-admin-open-auth-client-create-page",path:"create",meta:{parentPath:"heptacom.admin.open.auth.client.settings",privilege:"heptacom_admin_open_auth_client.creator"}},edit:{component:"heptacom-admin-open-auth-client-edit-page",path:"edit/:id",meta:{parentPath:"heptacom.admin.open.auth.client.settings",privilege:"heptacom_admin_open_auth_client.editor"},props:{default(e){return{clientId:e.params.id}}}},settings:{component:"heptacom-admin-open-auth-client-listing-page",path:"settings",meta:{parentPath:"sw.settings.index.system",privilege:"heptacom_admin_open_auth_client.viewer"}}},settingsItem:[{to:"heptacom.admin.open.auth.client.settings",group:"system",icon:"regular-sign-in",privilege:"heptacom_admin_open_auth_client.viewer"}]});var ge=e=>(e.addCondition("heptacomAdminOpenAuthMicrosoftEntraIdOidcGroups",{component:"sw-condition-generic",label:"heptacomAdminOpenAuthClient.providerFields.microsoft_entra_id_oidc.condition.rule.groupIds",scopes:["microsoft_entra_id_oidc"],group:"user"}),e);var fe=e=>(e.addCondition("heptacomAdminOpenAuthAuthenticatedRequest",{component:"heptacom-admin-open-auth-condition-authenticated-request",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.authenticatedRequest",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_entra_id_oidc","okta","onelogin"],group:"user"}),e.addCondition("heptacomAdminOpenAuthAuthenticatedODataRequest",{component:"heptacom-admin-open-auth-condition-authenticated-request",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.authenticatedODataRequest",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_entra_id_oidc","okta","onelogin"],group:"user"}),e.addCondition("heptacomAdminOpenAuthIdToken",{component:"heptacom-admin-open-auth-condition-jmes-path",label:"heptacomAdminOpenAuthClient.providerFields.open_id_connect.condition.rule.idToken",scopes:["open_id_connect","cidaas","google_cloud","keycloak","microsoft_entra_id_oidc","okta","onelogin"],group:"user"}),e);var ve=e=>(e.addCondition("heptacomAdminOpenAuthSaml2Role",{component:"sw-condition-generic",label:"heptacomAdminOpenAuthClient.providerFields.saml2.condition.rule.roles",scopes:["saml2"],group:"user"}),e);var be=`{% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_store_user_token %}
>>>>>>> 1062ca8c (Allow SSO actions in the user profile without provider permissions)
    <template v-if="!item || item.provider !== 'jumpcloud'">
        {% parent %}
    </template>
{% endblock %}
{% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner %}
    {% parent() %}

    <template v-if="item && item.provider === 'jumpcloud'">
        <mt-textarea
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate-help')"
            v-model="item.config.serviceProviderCertificate"
        ></mt-textarea>
        <mt-textarea
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey-help')"
            v-model="item.config.serviceProviderPublicKey"
        ></mt-textarea>
    </template>
{% endblock %}
`;var{Component:ei}=Shopware;ei.override("heptacom-admin-open-auth-client-edit-page",{template:be,data(){return{availableProperties:["firstName","lastName","email","timezone","locale"]}},watch:{item(e){e&&e.provider==="jumpcloud"&&(e.config.attributeMapping||(e.config.attributeMapping={}))}}});var Ae=`{% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner_store_user_token %}
    <template v-if="!item || item.provider !== 'saml2'">
        {% parent %}
    </template>
{% endblock %}
{% block heptacom_admin_open_auth_client_edit_page_content_base_settings_inner %}
    {% parent() %}

    <template v-if="item && item.provider === 'saml2'">
        <mt-textarea
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderCertificate-help')"
            v-model="item.config.serviceProviderCertificate"
        ></mt-textarea>
        <mt-textarea
            :disabled="true"
            :label="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey')"
            :help-text="$t('heptacomAdminOpenAuthClient.providerFields.saml2.serviceProviderPublicKey-help')"
            v-model="item.config.serviceProviderPublicKey"
        ></mt-textarea>
    </template>
{% endblock %}
<<<<<<< HEAD
`;var{Component:ii}=Shopware;ii.override("heptacom-admin-open-auth-client-edit-page",{template:Ae,data(){return{selectedMappingTemplate:null,availableProperties:["firstName","lastName","email","timezone","locale"],attributeMappingTemplates:{friendlyNames:{firstName:"givenName",lastName:"surName",email:"emailAddress"},x500:{firstName:"urn:oid:2.5.4.42",lastName:"urn:oid:2.5.4.4",email:"urn:oid:1.2.840.113549.1.9.1"},entraId:{firstName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname",lastName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname",email:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"}}}},watch:{item(e){e&&e.provider==="saml2"&&(e.config.attributeMapping||(e.config.attributeMapping={}))}},methods:{onApplyMappingTemplate(e){let t=this.attributeMappingTemplates[e];this.item.config.attributeMapping=Object.assign(this.item.config.attributeMapping,t)}}});var{Application:A,Component:d}=Shopware;d.register("heptacom-admin-open-auth-provider-cidaas-settings",()=>Promise.resolve().then(()=>(Ce(),ye)));d.register("heptacom-admin-open-auth-provider-google-cloud-settings",()=>Promise.resolve().then(()=>(Se(),$e)));d.register("heptacom-admin-open-auth-provider-jira-settings",()=>Promise.resolve().then(()=>(Fe(),Ue)));d.register("heptacom-admin-open-auth-provider-jumpcloud-settings",()=>Promise.resolve().then(()=>(Le(),qe)));d.register("heptacom-admin-open-auth-provider-keycloak-settings",()=>Promise.resolve().then(()=>(je(),Ee)));d.register("heptacom-admin-open-auth-provider-microsoft-entra-id-oidc-settings",()=>Promise.resolve().then(()=>(ze(),Be)));A.addServiceProviderDecorator("heptacomOauthRuleDataProvider",ge);d.register("heptacom-admin-open-auth-provider-okta-settings",()=>Promise.resolve().then(()=>(Ge(),Je)));d.register("heptacom-admin-open-auth-provider-onelogin-settings",()=>Promise.resolve().then(()=>(Ve(),Qe)));d.extend("heptacom-admin-open-auth-condition-authenticated-request","sw-condition-base",()=>Promise.resolve().then(()=>(nt(),it)));d.extend("heptacom-admin-open-auth-condition-jmes-path","sw-condition-base",()=>Promise.resolve().then(()=>(dt(),lt)));d.register("heptacom-admin-open-auth-provider-open-id-connect-settings",()=>Promise.resolve().then(()=>(mt(),pt)));A.addServiceProviderDecorator("heptacomOauthRuleDataProvider",fe);d.register("heptacom-admin-open-auth-provider-saml2-settings",()=>Promise.resolve().then(()=>(gt(),_t)));A.addServiceProviderDecorator("heptacomOauthRuleDataProvider",ve);var{Classes:Ui}=Shopware,{ApiService:m}=Ui,w=class extends m{constructor(t,i,n="heptacom_admin_open_auth_provider"){super(t,i,n)}list(){let t=this.getBasicHeaders();return this.httpClient.get(`_action/${this.getApiBasePath()}/list`,{headers:t}).then(i=>m.handleResponse(i))}factorize(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/factorize`,{provider_key:t},{headers:i}).then(n=>m.handleResponse(n))}getRedirectUri(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/client-redirect-url`,{client_id:t},{headers:i}).then(n=>m.handleResponse(n))}getMetadataUri(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/client-metadata-url`,{client_id:t},{headers:i}).then(n=>m.handleResponse(n))}},ft=w;var{Classes:Fi}=Shopware,{ApiService:k}=Fi,y=class extends k{constructor(t,i,n="heptacom_admin_open_auth_rule_actions"){super(t,i,n)}list(){let t=this.getBasicHeaders();return this.httpClient.get(`_action/${this.getApiBasePath()}/list`,{headers:t}).then(i=>k.handleResponse(i))}listUnconditionalAdminRules(){let t=this.getBasicHeaders();return this.httpClient.get(`_action/${this.getApiBasePath()}/unconditional-admin-rules`,{headers:t}).then(i=>k.handleResponse(i))}},vt=y;var u=class{$store={};operators={lowerThanEquals:{identifier:"<=",label:"global.sw-condition.operator.lowerThanEquals"},equals:{identifier:"=",label:"global.sw-condition.operator.equals"},greaterThanEquals:{identifier:">=",label:"global.sw-condition.operator.greaterThanEquals"},notEquals:{identifier:"!=",label:"global.sw-condition.operator.notEquals"},greaterThan:{identifier:">",label:"global.sw-condition.operator.greaterThan"},lowerThan:{identifier:"<",label:"global.sw-condition.operator.lowerThan"},isOneOf:{identifier:"=",label:"global.sw-condition.operator.isOneOf"},isNoneOf:{identifier:"!=",label:"global.sw-condition.operator.isNoneOf"},gross:{identifier:!1,label:"global.sw-condition.operator.gross"},net:{identifier:!0,label:"global.sw-condition.operator.net"},empty:{identifier:"empty",label:"global.sw-condition.operator.empty"}};operatorSets={defaultSet:[this.operators.equals,this.operators.notEquals,this.operators.greaterThanEquals,this.operators.lowerThanEquals],singleStore:[this.operators.equals,this.operators.notEquals],multiStore:[this.operators.isOneOf,this.operators.isNoneOf],string:[this.operators.equals,this.operators.notEquals],bool:[this.operators.equals],number:[this.operators.equals,this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals,this.operators.notEquals],date:[this.operators.equals,this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals,this.operators.notEquals],isNet:[this.operators.gross,this.operators.net],empty:[this.operators.empty],zipCode:[this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals]};groups={general:{id:"general",name:"sw-settings-rule.detail.groups.general"},user:{id:"user",name:"heptacom-admin-open-auth.condition.group.user"}};getByType(t){if(!t)return this.getByType("placeholder");if(t==="scriptRule"){let i=this.getConditions().filter(n=>n.type==="scriptRule").shift();if(i)return i}return this.$store[t]}getOperatorSet(t){return this.operatorSets[t]}addEmptyOperatorToOperatorSet(t){return t.concat(this.operatorSets.empty)}getOperatorSetByComponent(t){let i=t.config.componentName,n=t.type;return i==="sw-single-select"?this.operatorSets.singleStore:i==="sw-multi-select"?this.operatorSets.multiStore:n==="bool"?this.operatorSets.bool:n==="text"?this.operatorSets.string:n==="int"?this.operatorSets.number:this.operatorSets.defaultSet}getOperatorOptionsByIdentifiers(t,i=!1){return t.map(n=>{let a=Object.entries(this.operators).find(([l,s])=>i&&["equals","notEquals"].includes(l)||!i&&["isOneOf","isNoneOf"].includes(l)?!1:n===s.identifier);return a?a.pop():{identifier:n,label:`global.sw-condition.operator.${n}`}})}getByGroup(t){let i=Object.values(this.$store),n=[];return i.forEach(a=>{a.group===t&&n.push(a)}),n}getGroups(){return this.groups}upsertGroup(t,i){this.groups[t]={...this.groups[t],...i}}removeGroup(t){delete this.groups[t]}addCondition(t,i){i.type=t,this.$store[i.scriptId??t]=i}getConditions(t=null){let i=Object.values(this.$store);return t!==null&&(i=i.filter(n=>t.some(a=>n.scopes.indexOf(a)!==-1))),i}getComponentByCondition(t){if(this.isAndContainer(t))return"sw-condition-and-container";if(this.isOrContainer(t))return"sw-condition-or-container";if(this.isAllLineItemsContainer(t))return"sw-condition-all-line-items-container";if(!t.type)return"sw-condition-base";let i=this.getByType(t.type);return typeof i>"u"||!i.component?"sw-condition-not-found":i.component}getAndContainerData(){return{type:"andContainer",value:{}}}isAndContainer(t){return t.type==="andContainer"}getOrContainerData(){return{type:"orContainer",value:{}}}isOrContainer(t){return t.type==="orContainer"}getPlaceholderData(){return{type:null,value:{}}}isAllLineItemsContainer(t){return t.type==="allLineItemsContainer"}};var bt=e=>(e.addCondition("alwaysValid",{component:"sw-condition-is-always-valid",label:"global.sw-condition.condition.alwaysValidRule",scopes:["global"],group:"general"}),e.addCondition("dateRange",{component:"sw-condition-date-range",label:"global.sw-condition.condition.dateRangeRule.label",scopes:["global"],group:"general"}),e.addCondition("timeRange",{component:"sw-condition-time-range",label:"global.sw-condition.condition.timeRangeRule",scopes:["global"],group:"general"}),e.addCondition("heptacomAdminOpenAuthEmail",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.email",scopes:["global"],group:"user"}),e.addCondition("heptacomAdminOpenAuthTimeZone",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.timeZone",scopes:["jira","jumpcloud","keycloak","okta","open_id_connect","saml2"],group:"user"}),e.addCondition("heptacomAdminOpenAuthLocale",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.locale",scopes:["google_cloud","jumpcloud","keycloak","okta","onelogin","open_id_connect","saml2"],group:"user"}),e.addCondition("heptacomAdminOpenAuthPrimaryKey",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.primaryKey",scopes:["global"],group:"user"}),e);var{Application:C}=Shopware;C.addServiceProvider("HeptacomAdminOpenAuthProviderApiService",e=>{let t=C.getContainer("init");return new ft(t.httpClient,e.loginService)}).addServiceProvider("HeptacomAdminOpenAuthRuleActionsApiService",e=>{let t=C.getContainer("init");return new vt(t.httpClient,e.loginService)}).addServiceProvider("heptacomOauthRuleDataProvider",()=>new u).addServiceProviderDecorator("heptacomOauthRuleDataProvider",bt);})();
=======
`;var{Component:ii}=Shopware;ii.override("heptacom-admin-open-auth-client-edit-page",{template:Ae,data(){return{selectedMappingTemplate:null,availableProperties:["firstName","lastName","email","timezone","locale"],attributeMappingTemplates:{friendlyNames:{firstName:"givenName",lastName:"surName",email:"emailAddress"},x500:{firstName:"urn:oid:2.5.4.42",lastName:"urn:oid:2.5.4.4",email:"urn:oid:1.2.840.113549.1.9.1"},entraId:{firstName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname",lastName:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname",email:"http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"}}}},watch:{item(e){e&&e.provider==="saml2"&&(e.config.attributeMapping||(e.config.attributeMapping={}))}},methods:{onApplyMappingTemplate(e){let t=this.attributeMappingTemplates[e];this.item.config.attributeMapping=Object.assign(this.item.config.attributeMapping,t)}}});var{Application:A,Component:d}=Shopware;d.register("heptacom-admin-open-auth-provider-cidaas-settings",()=>Promise.resolve().then(()=>(Ce(),ye)));d.register("heptacom-admin-open-auth-provider-google-cloud-settings",()=>Promise.resolve().then(()=>(Se(),$e)));d.register("heptacom-admin-open-auth-provider-jira-settings",()=>Promise.resolve().then(()=>(Fe(),Ue)));d.register("heptacom-admin-open-auth-provider-jumpcloud-settings",()=>Promise.resolve().then(()=>(Le(),Ie)));d.register("heptacom-admin-open-auth-provider-keycloak-settings",()=>Promise.resolve().then(()=>(je(),Ee)));d.register("heptacom-admin-open-auth-provider-microsoft-entra-id-oidc-settings",()=>Promise.resolve().then(()=>(ze(),Be)));A.addServiceProviderDecorator("heptacomOauthRuleDataProvider",ge);d.register("heptacom-admin-open-auth-provider-okta-settings",()=>Promise.resolve().then(()=>(Ge(),Je)));d.register("heptacom-admin-open-auth-provider-onelogin-settings",()=>Promise.resolve().then(()=>(Ye(),Qe)));d.extend("heptacom-admin-open-auth-condition-authenticated-request","sw-condition-base",()=>Promise.resolve().then(()=>(nt(),it)));d.extend("heptacom-admin-open-auth-condition-jmes-path","sw-condition-base",()=>Promise.resolve().then(()=>(dt(),lt)));d.register("heptacom-admin-open-auth-provider-open-id-connect-settings",()=>Promise.resolve().then(()=>(mt(),pt)));A.addServiceProviderDecorator("heptacomOauthRuleDataProvider",fe);d.register("heptacom-admin-open-auth-provider-saml2-settings",()=>Promise.resolve().then(()=>(gt(),_t)));A.addServiceProviderDecorator("heptacomOauthRuleDataProvider",ve);var{Classes:Ui}=Shopware,{ApiService:m}=Ui,w=class extends m{constructor(t,i,n="heptacom_admin_open_auth_provider"){super(t,i,n)}list(){let t=this.getBasicHeaders();return this.httpClient.get(`_action/${this.getApiBasePath()}/list`,{headers:t}).then(i=>m.handleResponse(i))}factorize(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/factorize`,{provider_key:t},{headers:i}).then(n=>m.handleResponse(n))}getRedirectUri(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/client-redirect-url`,{client_id:t},{headers:i}).then(n=>m.handleResponse(n))}getMetadataUri(t){let i=this.getBasicHeaders();return this.httpClient.post(`_action/${this.getApiBasePath()}/client-metadata-url`,{client_id:t},{headers:i}).then(n=>m.handleResponse(n))}},ft=w;var{Classes:Fi}=Shopware,{ApiService:k}=Fi,y=class extends k{constructor(t,i,n="heptacom_admin_open_auth_rule_actions"){super(t,i,n)}list(){let t=this.getBasicHeaders();return this.httpClient.get(`_action/${this.getApiBasePath()}/list`,{headers:t}).then(i=>k.handleResponse(i))}listUnconditionalAdminRules(){let t=this.getBasicHeaders();return this.httpClient.get(`_action/${this.getApiBasePath()}/unconditional-admin-rules`,{headers:t}).then(i=>k.handleResponse(i))}},vt=y;var u=class{$store={};operators={lowerThanEquals:{identifier:"<=",label:"global.sw-condition.operator.lowerThanEquals"},equals:{identifier:"=",label:"global.sw-condition.operator.equals"},greaterThanEquals:{identifier:">=",label:"global.sw-condition.operator.greaterThanEquals"},notEquals:{identifier:"!=",label:"global.sw-condition.operator.notEquals"},greaterThan:{identifier:">",label:"global.sw-condition.operator.greaterThan"},lowerThan:{identifier:"<",label:"global.sw-condition.operator.lowerThan"},isOneOf:{identifier:"=",label:"global.sw-condition.operator.isOneOf"},isNoneOf:{identifier:"!=",label:"global.sw-condition.operator.isNoneOf"},gross:{identifier:!1,label:"global.sw-condition.operator.gross"},net:{identifier:!0,label:"global.sw-condition.operator.net"},empty:{identifier:"empty",label:"global.sw-condition.operator.empty"}};operatorSets={defaultSet:[this.operators.equals,this.operators.notEquals,this.operators.greaterThanEquals,this.operators.lowerThanEquals],singleStore:[this.operators.equals,this.operators.notEquals],multiStore:[this.operators.isOneOf,this.operators.isNoneOf],string:[this.operators.equals,this.operators.notEquals],bool:[this.operators.equals],number:[this.operators.equals,this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals,this.operators.notEquals],date:[this.operators.equals,this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals,this.operators.notEquals],isNet:[this.operators.gross,this.operators.net],empty:[this.operators.empty],zipCode:[this.operators.greaterThan,this.operators.greaterThanEquals,this.operators.lowerThan,this.operators.lowerThanEquals]};groups={general:{id:"general",name:"sw-settings-rule.detail.groups.general"},user:{id:"user",name:"heptacom-admin-open-auth.condition.group.user"}};getByType(t){if(!t)return this.getByType("placeholder");if(t==="scriptRule"){let i=this.getConditions().filter(n=>n.type==="scriptRule").shift();if(i)return i}return this.$store[t]}getOperatorSet(t){return this.operatorSets[t]}addEmptyOperatorToOperatorSet(t){return t.concat(this.operatorSets.empty)}getOperatorSetByComponent(t){let i=t.config.componentName,n=t.type;return i==="sw-single-select"?this.operatorSets.singleStore:i==="sw-multi-select"?this.operatorSets.multiStore:n==="bool"?this.operatorSets.bool:n==="text"?this.operatorSets.string:n==="int"?this.operatorSets.number:this.operatorSets.defaultSet}getOperatorOptionsByIdentifiers(t,i=!1){return t.map(n=>{let a=Object.entries(this.operators).find(([l,s])=>i&&["equals","notEquals"].includes(l)||!i&&["isOneOf","isNoneOf"].includes(l)?!1:n===s.identifier);return a?a.pop():{identifier:n,label:`global.sw-condition.operator.${n}`}})}getByGroup(t){let i=Object.values(this.$store),n=[];return i.forEach(a=>{a.group===t&&n.push(a)}),n}getGroups(){return this.groups}upsertGroup(t,i){this.groups[t]={...this.groups[t],...i}}removeGroup(t){delete this.groups[t]}addCondition(t,i){i.type=t,this.$store[i.scriptId??t]=i}getConditions(t=null){let i=Object.values(this.$store);return t!==null&&(i=i.filter(n=>t.some(a=>n.scopes.indexOf(a)!==-1))),i}getComponentByCondition(t){if(this.isAndContainer(t))return"sw-condition-and-container";if(this.isOrContainer(t))return"sw-condition-or-container";if(this.isAllLineItemsContainer(t))return"sw-condition-all-line-items-container";if(!t.type)return"sw-condition-base";let i=this.getByType(t.type);return typeof i>"u"||!i.component?"sw-condition-not-found":i.component}getAndContainerData(){return{type:"andContainer",value:{}}}isAndContainer(t){return t.type==="andContainer"}getOrContainerData(){return{type:"orContainer",value:{}}}isOrContainer(t){return t.type==="orContainer"}getPlaceholderData(){return{type:null,value:{}}}isAllLineItemsContainer(t){return t.type==="allLineItemsContainer"}};var bt=e=>(e.addCondition("alwaysValid",{component:"sw-condition-is-always-valid",label:"global.sw-condition.condition.alwaysValidRule",scopes:["global"],group:"general"}),e.addCondition("dateRange",{component:"sw-condition-date-range",label:"global.sw-condition.condition.dateRangeRule.label",scopes:["global"],group:"general"}),e.addCondition("timeRange",{component:"sw-condition-time-range",label:"global.sw-condition.condition.timeRangeRule",scopes:["global"],group:"general"}),e.addCondition("heptacomAdminOpenAuthEmail",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.email",scopes:["global"],group:"user"}),e.addCondition("heptacomAdminOpenAuthTimeZone",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.timeZone",scopes:["jira","jumpcloud","keycloak","okta","open_id_connect","saml2"],group:"user"}),e.addCondition("heptacomAdminOpenAuthLocale",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.locale",scopes:["google_cloud","jumpcloud","keycloak","okta","onelogin","open_id_connect","saml2"],group:"user"}),e.addCondition("heptacomAdminOpenAuthPrimaryKey",{component:"sw-condition-generic",label:"heptacom-admin-open-auth.condition.rule.primaryKey",scopes:["global"],group:"user"}),e);var{Application:C}=Shopware;C.addServiceProvider("HeptacomAdminOpenAuthProviderApiService",e=>{let t=C.getContainer("init");return new ft(t.httpClient,e.loginService)}).addServiceProvider("HeptacomAdminOpenAuthRuleActionsApiService",e=>{let t=C.getContainer("init");return new vt(t.httpClient,e.loginService)}).addServiceProvider("heptacomOauthRuleDataProvider",()=>new u).addServiceProviderDecorator("heptacomOauthRuleDataProvider",bt);})();
>>>>>>> 1062ca8c (Allow SSO actions in the user profile without provider permissions)
