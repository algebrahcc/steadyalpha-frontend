import { request } from '../request';

/** 获取用户列表 */
export function fetchUserList(params?: Api.SystemManage.UserSearchParams) {
  return request<Api.SystemManage.UserList>({
    url: '/users/',
    method: 'get',
    params
  });
}

/** 获取用户详情 */
export function fetchUserDetail(userId: number) {
  return request<Api.SystemManage.User>({
    url: `/users/${userId}`,
    method: 'get'
  });
}

/** 创建用户 */
export function createUser(data: Api.SystemManage.UserEditParams) {
  return request<Api.SystemManage.User>({
    url: '/users',
    method: 'post',
    data
  });
}

/** 更新用户 */
export function updateUser(userId: number, data: Api.SystemManage.UserEditParams) {
  return request<Api.SystemManage.User>({
    url: `/users/${userId}`,
    method: 'put',
    data
  });
}

/** 删除用户 */
export function deleteUser(userId: number) {
  return request({
    url: `/users/${userId}`,
    method: 'delete'
  });
}

/** 获取用户角色 */
export function fetchUserRoles(userId: number) {
  return request<{ roles: string[] }>({
    url: `/users/${userId}/roles`,
    method: 'get'
  });
}

/** 获取用户权限 */
export function fetchUserPermissions(userId: number) {
  return request<{ permissions: string[] }>({
    url: `/users/${userId}/permissions`,
    method: 'get'
  });
}

/** 为用户分配角色 */
export function assignUserRoles(userId: number, roleIds: number[]) {
  return request({
    url: '/user-roles/assign',
    method: 'post',
    data: {
      user_id: userId,
      role_ids: roleIds
    }
  });
}

/** 从用户移除角色 */
export function removeUserRole(userId: number, roleId: number) {
  return request({
    url: '/user-roles/remove',
    method: 'delete',
    data: {
      user_id: userId,
      role_id: roleId
    }
  });
}

/** 获取用户的可用角色 */
export function fetchAvailableRoles(userId: number) {
  return request<{
    current_roles: Api.SystemManage.Role[];
    available_roles: Api.SystemManage.Role[];
  }>({
    url: `/user-roles/${userId}/available-roles`,
    method: 'get'
  });
}
