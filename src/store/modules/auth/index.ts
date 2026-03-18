import { computed, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { defineStore } from 'pinia';
import { useLoading } from '@sa/hooks';
import { fetchLogin } from '@/service/api';
import { useRouterPush } from '@/hooks/common/router';
import { localStg } from '@/utils/storage';
import { SetupStoreId } from '@/enum';
import { $t } from '@/locales';
import { useRouteStore } from '../route';
import { useTabStore } from '../tab';
import { clearAuthStorage, getToken } from './shared';

export const useAuthStore = defineStore(SetupStoreId.Auth, () => {
  const route = useRoute();
  const routeStore = useRouteStore();
  const tabStore = useTabStore();
  const { toLogin, redirectFromLogin } = useRouterPush(false);
  const { loading: loginLoading, startLoading, endLoading } = useLoading();

  const token = ref('');

  const userInfo: Api.Auth.UserInfo = reactive({
   userId: '',
   userName: '',
    roles: [],
    buttons: []
  });

  /** is super role in static route */
  const isStaticSuper = computed(() => {
   const { VITE_AUTH_ROUTE_MODE, VITE_STATIC_SUPER_ROLE } = import.meta.env;

   return VITE_AUTH_ROUTE_MODE === 'static' && userInfo.roles.includes(VITE_STATIC_SUPER_ROLE);
  });

  /** Is login */
  const isLogin = computed(() => Boolean(token.value));

  /** Reset auth store */
  async function resetStore() {
   recordUserId();

    clearAuthStorage();

    // 手动重置状态，因为setup语法中$reset不可用
    token.value = '';
    Object.assign(userInfo, {
      userId: '',
      userName: '',
      roles: [],
      buttons: []
    });

    // 总是跳转到登录页
    await toLogin();

    tabStore.cacheTabs();
    routeStore.resetStore();
  }

  /** Record the user ID of the previous login session Used to compare with the current user ID on next login */
  function recordUserId() {
    if (!userInfo.userId) {
     return;
    }

    // Store current user ID locally for next login comparison
    localStg.set('lastLoginUserId', userInfo.userId);
  }

  /**
   * Check if current login user is different from previous login user If different, clear all tabs
   *
   * @returns {boolean} Whether to clear all tabs
   */
  function checkTabClear(): boolean {
    if (!userInfo.userId) {
     return false;
    }

   const lastLoginUserId = localStg.get('lastLoginUserId');

    // Clear all tabs if current user is different from previous user
    if (!lastLoginUserId || lastLoginUserId !== userInfo.userId) {
      localStg.remove('globalTabs');
      tabStore.clearTabs();

      localStg.remove('lastLoginUserId');
     return true;
    }

    localStg.remove('lastLoginUserId');
   return false;
  }

  /**
   * Login
   *
   * @param userName User name
   * @param password Password
   * @param [redirect=true] Whether to redirect after login. Default is `true`
   */
async function login(userName: string, password: string, redirect = true) {
    startLoading();

    const { data: loginToken, error } = await fetchLogin(userName, password);
    

    if (!error) {
      // Backend returns user info directly in login response (FastAPI OAuth2Password Flow)
      // Extract and store user info from the response
      const backendData = loginToken as any;
      const resolvedUserId = String(backendData.userId || backendData.id || userName);
      Object.assign(userInfo, {
        userId: resolvedUserId,
        userName: backendData.username || backendData.userName || userName,
        roles: backendData.roles || [import.meta.env.VITE_STATIC_SUPER_ROLE],
        buttons: backendData.permissions || []
      });

      // Backend uses accessToken field
      const accessToken = backendData.accessToken || backendData.token;
      const refreshToken = backendData.refreshToken;
      localStg.set('token', accessToken);
      localStg.set('refreshToken', refreshToken);
      token.value = accessToken;

      // Persist user info for page refresh
      localStg.set('userInfo', {
        userId: userInfo.userId || userName,
        userName: userInfo.userName,
        roles: userInfo.roles,
        buttons: userInfo.buttons
      });

      // Check if the tab needs to be cleared
     const isClear = checkTabClear();
      let needRedirect = redirect;

      if (isClear) {
        // If the tab needs to be cleared,it means we don't need to redirect.
        needRedirect = false;
      }

      await redirectFromLogin(needRedirect);

      window.$notification?.success({
        title: $t('page.login.common.loginSuccess'),
       content: $t('page.login.common.welcomeBack', { userName: userInfo.userName }),
        duration: 4500
      });
    } else {
     resetStore();
    }

    endLoading();
  }

  async function initUserInfo() {
    const maybeToken = getToken();

    if (maybeToken) {
      token.value = maybeToken;
      // Restore user info from localStorage
      const storedUserInfo = localStg.get('userInfo');
      if (storedUserInfo) {
        Object.assign(userInfo, storedUserInfo);
      } else {
        // fallback: set super role so all routes are accessible
        userInfo.userName = 'user';
        userInfo.userId = 'user';
        userInfo.roles = [import.meta.env.VITE_STATIC_SUPER_ROLE];
      }
    }
  }

 return {
    token,
   userInfo,
    isStaticSuper,
    isLogin,
    loginLoading,
   resetStore,
    login,
    initUserInfo
  };
});
