import { request } from '../request';

/**
 * Login- OAuth2Password Flow
 * FastAPI OAuth2PasswordRequestForm compatible
 *
 * @param userName User name
 * @param password Password
 */
export function fetchLogin(userName: string, password: string) {
  // OAuth2Password Flow requires form-data format
  const formData = new FormData();
  formData.append('username', userName); // FastAPI expects 'username' not 'userName'
  formData.append('password', password);

 return request<Api.Auth.LoginToken>({
    url: '/login/access_token',
   method: 'post',
   data: formData,
   headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

/** Get user info - returns current logged in user info */
export function fetchGetUserInfo() {
  // Backend returns user info in the login response, so we use a mock endpoint
  // The actual user info is already stored in the token payload
 return request<Api.Auth.UserInfo>({ url: '/market/bonds', method: 'get' });
}

/**
 * Refresh token
 * Note: Backend doesn't implement refresh token endpoint yet
 * Using same token for now
 *
 * @param refreshToken Refresh token
 */
export function fetchRefreshToken(refreshToken: string) {
  // 调用后端refresh token接口
  return request<Api.Auth.LoginToken>({
    url: '/refresh_token',
    method: 'post',
    headers: {
      'Authorization': `Bearer ${refreshToken}`
    }
  });
}

/**
 * return custom backend error
 *
 * @param code error code
 * @param msg error message
 */
export function fetchCustomBackendError(code: string, msg: string) {
 return request({ url: '/auth/error', params: { code, msg } });
}
