declare namespace Api {
  /**
   * namespace Auth
   *
   * backend api module: "auth"
   */
  namespace Auth {
interface LoginToken {
      accessToken: string;
      token?: string; // 兼容旧字段
      refreshToken?: string;
      // Extended fields from backend response
      username?: string;
      userName?: string;
      roles?: string[];
      permissions?: string[];
      userId?: string | number;
    }

    interface UserInfo {
     userId: string;
     userName: string;
      roles: string[];
      buttons: string[];
    }
  }
}
