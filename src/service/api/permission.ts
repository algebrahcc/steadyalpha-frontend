import { request } from '../request';

/** 获取权限列表 */
export function fetchPermissionList(params?: Api.SystemManage.PermissionSearchParams) {
  return request<Api.SystemManage.PermissionList>({
    url: '/permissions/',
    method: 'get',
    params
  });
}

/** 获取权限详情 */
export function fetchPermissionDetail(permissionId: number) {
  return request<Api.SystemManage.Permission>({
    url: `/permissions/${permissionId}`,
    method: 'get'
  });
}

/** 创建权限 */
export function createPermission(data: Api.SystemManage.PermissionEditParams) {
  return request<Api.SystemManage.Permission>({
    url: '/permissions',
    method: 'post',
    data
  });
}

/** 更新权限 */
export function updatePermission(permissionId: number, data: Api.SystemManage.PermissionEditParams) {
  return request<Api.SystemManage.Permission>({
    url: `/permissions/${permissionId}`,
    method: 'put',
    data
  });
}

/** 删除权限 */
export function deletePermission(permissionId: number) {
  return request({
    url: `/permissions/${permissionId}`,
    method: 'delete'
  });
}

/** 获取所有权限模块 */
export function fetchPermissionModules() {
  return request<{ modules: string[] }>({
    url: '/permissions/modules/list',
    method: 'get'
  });
}
