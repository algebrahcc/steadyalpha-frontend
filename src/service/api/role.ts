import { request } from '../request';

/** 获取角色列表 */
export function fetchRoleList(params?: Api.SystemManage.RoleSearchParams) {
  return request<Api.SystemManage.RoleList>({
    url: '/roles/',
    method: 'get',
    params
  });
}

/** 获取角色详情 */
export function fetchRoleDetail(roleId: number) {
  return request<Api.SystemManage.Role>({
    url: `/roles/${roleId}`,
    method: 'get'
  });
}

/** 创建角色 */
export function createRole(data: Api.SystemManage.RoleEditParams) {
  return request<Api.SystemManage.Role>({
    url: '/roles',
    method: 'post',
    data
  });
}

/** 更新角色 */
export function updateRole(roleId: number, data: Api.SystemManage.RoleEditParams) {
  return request<Api.SystemManage.Role>({
    url: `/roles/${roleId}`,
    method: 'put',
    data
  });
}

/** 删除角色 */
export function deleteRole(roleId: number) {
  return request({
    url: `/roles/${roleId}`,
    method: 'delete'
  });
}

/** 获取角色权限 */
export function fetchRolePermissions(roleId: number) {
  return request<Api.SystemManage.RolePermissions>({
    url: `/roles/${roleId}/permissions`,
    method: 'get'
  });
}

/** 获取所有权限列表 */
export function fetchAllPermissions() {
  return request<Api.SystemManage.Permission[]>({
    url: '/permissions/',
    method: 'get',
    params: { page: 1, page_size: 100 } // 获取更多权限
  });
}

/** 为角色分配权限 */
export function assignRolePermissions(roleId: number, data: { permission_ids: number[] }) {
  return request({
    url: `/roles/${roleId}/permissions`,
    method: 'post',
    data
  });
}

/** 获取拥有该角色的用户 */
export function fetchRoleUsers(roleId: number) {
  return request<{ users: Api.SystemManage.User[] }>({
    url: `/roles/${roleId}/users`,
    method: 'get'
  });
}
