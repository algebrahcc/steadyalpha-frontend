declare namespace Api.SystemManage {
  /** 用户 */
  interface User {
    id: number;
    username: string;
    email: string;
    full_name?: string;
    phone?: string;
    avatar?: string;
    is_active: boolean;
    is_superuser: boolean;
    roles: string[];
    permissions: string[];
    created_at: number;
    updated_at?: number;
    last_login?: number;
  }

  /** 用户查询参数 */
  type UserSearchParams = {
    page?: number;
    page_size?: number;
    keyword?: string;
    is_active?: boolean;
    role?: string;
  };

  /** 用户编辑参数 */
  type UserEditParams = {
    username?: string;
    email?: string;
    full_name?: string;
    phone?: string;
    avatar?: string;
    password?: string;
    is_active?: boolean;
  };

  /** 用户列表 */
  type UserList = {
    code: number;
    message: string;
    data: User[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  };

  /** 角色 */
  interface Role {
    id: number;
    name: string;
    code: string;
    description?: string;
    is_default: boolean;
    is_system: boolean;
    user_count: number;
    permission_count: number;
    permissions: number[] | Permission[];
    created_at: number;
    updated_at?: number;
  }

  /** 角色查询参数 */
  type RoleSearchParams = {
    page?: number;
    page_size?: number;
    keyword?: string;
  };

  /** 角色编辑参数 */
  type RoleEditParams = {
    name?: string;
    code?: string;
    description?: string;
    is_default?: boolean;
  };

  /** 角色列表 */
  type RoleList = {
    code: number;
    message: string;
    data: Role[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  };

  /** 角色权限 */
  type RolePermissions = {
    permissions: Permission[];
  };

  /** 权限 */
  interface Permission {
    id: number;
    name: string;
    code: string;
    module?: string;
    action?: string;
    description?: string;
    is_system: boolean;
    role_count: number;
    created_at: number;
    updated_at?: number;
  }

  /** 权限查询参数 */
  type PermissionSearchParams = {
    page?: number;
    page_size?: number;
    module?: string;
    keyword?: string;
  };

  /** 权限编辑参数 */
  type PermissionEditParams = {
    name?: string;
    code?: string;
    module?: string;
    action?: string;
    description?: string;
  };

  /** 权限列表 */
  type PermissionList = {
    code: number;
    message: string;
    data: Permission[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  };

  /** 用户角色分配参数 */
  interface UserRoleAssignParams {
    user_id: number;
    role_ids: number[];
  }

  /** 用户角色移除参数 */
  interface UserRoleRemoveParams {
    user_id: number;
    role_id: number;
  }
}
