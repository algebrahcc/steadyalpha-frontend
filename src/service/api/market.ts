import { request } from '../request';

/** Remove null/undefined/empty-string keys before sending */
function cleanParams(params: Record<string, any>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
  );
}

/**
 * Get bond list with pagination and sorting
 *
 * @param params Query parameters
 */
export function fetchBondList(params: Api.Market.BondListParams) {
  return request<Api.Market.BondListResponse>({
    url: '/market/bonds',
    method: 'get',
    params: cleanParams(params as Record<string, any>)
  });
}

/**
 * Trigger JSL crawler to fetch data
 */
export function triggerJslFetch() {
  return request({
    url: '/market/fetch/jsl',
    method: 'post'
  });
}

/**
 * Get dashboard data: factor performance comparison
 */
export function fetchDashboard(params: { top_n?: number }) {
  return request<Api.Market.DashboardResponse>({
    url: '/market/dashboard',
    method: 'get',
    params: cleanParams(params as Record<string, any>)
  });
}
