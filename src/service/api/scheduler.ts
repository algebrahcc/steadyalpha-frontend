import { request } from '../request';

/**
 * 获取所有定时任务配置列表
 */
export function fetchSchedulerConfigs(skip?: number, limit?: number) {
  return request({
    url: '/scheduler/configs',
    method: 'get',
    params: { skip, limit }
  });
}

/**
 * 获取启用的定时任务配置
 */
export function fetchEnabledConfigs() {
  return request({
    url: '/scheduler/configs/enabled',
    method: 'get'
  });
}

/**
 * 获取单个定时任务配置详情
 */
export function fetchSchedulerConfig(configId: number) {
  return request({
    url: `/scheduler/configs/${configId}`,
    method: 'get'
  });
}

/**
 * 创建定时任务配置
 */
export function createSchedulerConfig(data: any) {
  return request({
    url: '/scheduler/configs',
    method: 'post',
    data
  });
}

/**
 * 更新定时任务配置
 */
export function updateSchedulerConfig(configId: number, data: any) {
  return request({
    url: `/scheduler/configs/${configId}`,
    method: 'put',
    data
  });
}

/**
 * 删除定时任务配置
 */
export function deleteSchedulerConfig(configId: number) {
  return request({
    url: `/scheduler/configs/${configId}`,
    method: 'delete'
  });
}

/**
 * 启用/禁用定时任务
 */
export function toggleSchedulerConfig(configId: number) {
  return request({
    url: `/scheduler/configs/${configId}/toggle`,
    method: 'post'
  });
}
