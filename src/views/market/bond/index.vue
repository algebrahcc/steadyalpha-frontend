<script setup lang="ts">
import { ref, reactive, onMounted, h } from 'vue';
import { NCard, NDataTable, NButton, NSpace, NInput, NDatePicker, NPagination } from 'naive-ui';
import type { DataTableColumns, DataTableSortState } from 'naive-ui';
import { fetchBondList, triggerJslFetch } from '@/service/api';

interface BondItem {
 code: string;
 name: string;
 price: number | null;
 increase_rt: number | null;
 volume: number | null;
 amount: number | null;
 turnover_rt: number | null;
 stock_code: string;
 stock_name: string;
 sprice: number | null;
 sincrease_rt: number | null;
 pb: number | null;
 convert_value: number | null;
 premium_rate: number | null;
 double_low: number | null;
 ytm: number | null;
 curr_iss_amt: number | null;
 year_left: number | null;
 rating: string;
 redeem_icon: string;
}

const loading = ref(false);
const syncing = ref(false);
const bondData = ref<BondItem[]>([]);
const total = ref(0);
const dataDate = ref('');

// 时间戳转 YYYY-MM-DD 字符串
function tsToDateStr(ts: number | null): string | null {
  if (!ts) return null;
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// 查询参数
const queryParams = reactive({
  page: 1,
  page_size: 20,
  sort_by: 'double_low',
  order: 'asc' as 'asc' | 'desc',
  keyword: '',
  trade_date_ts: null as number | null
});

// 表格列定义
const columns: DataTableColumns<BondItem> = [
  {
    title: '代码',
    key: 'code',
    width: 100,
    fixed: 'left'
  },
  {
    title: '名称',
    key: 'name',
    width: 100,
    fixed: 'left'
  },
  {
    title: '现价',
    key: 'price',
    width: 80,
    sorter: true,
    render: (row) => {
      if (row.price === null) return '--';
      const color = row.increase_rt && row.increase_rt > 0 ? '#d63031' : row.increase_rt < 0 ? '#00b894' : '#2d3436';
      return h('span', { style: { color, fontWeight: 'bold' } }, row.price.toFixed(2));
    }
  },
  {
    title: '涨幅 (%)',
    key: 'increase_rt',
    width: 90,
    sorter: true,
    render: (row) => {
      if (row.increase_rt === null) return '--';
      const color = row.increase_rt > 0 ? '#d63031' : row.increase_rt < 0 ? '#00b894' : '#2d3436';
      return h('span', { style: { color } }, `${row.increase_rt.toFixed(2)}%`);
    }
  },
  {
    title: '正股价',
    key: 'sprice',
    width: 80,
    sorter: true,
    render: (row) => row.sprice ? row.sprice.toFixed(2) : '--'
  },
  {
    title: '正股涨幅 (%)',
    key: 'sincrease_rt',
    width: 100,
    sorter: true,
    render: (row) => row.sincrease_rt ? `${row.sincrease_rt.toFixed(2)}%` : '--'
  },
  {
    title: '溢价率 (%)',
    key: 'premium_rate',
    width: 90,
    sorter: true,
    render: (row) => row.premium_rate ? `${row.premium_rate.toFixed(2)}%` : '--'
  },
  {
    title: '双低值',
    key: 'double_low',
    width: 90,
    sorter: true,
    defaultSortOrder: 'ascend',
    render: (row) => row.double_low ? row.double_low.toFixed(2) : '--'
  },
  {
    title: '到期收益率 (%)',
    key: 'ytm',
    width: 110,
    sorter: true,
    render: (row) => row.ytm ? `${row.ytm.toFixed(2)}%` : '--'
  },
  {
    title: '转债余额 (亿)',
    key: 'curr_iss_amt',
    width: 100,
    sorter: true,
    render: (row) => row.curr_iss_amt ? row.curr_iss_amt.toFixed(2) : '--'
  },
  {
    title: '剩余年限',
    key: 'year_left',
    width: 90,
    sorter: true,
    render: (row) => row.year_left ? row.year_left.toFixed(2) : '--'
  },
  {
    title: '评级',
    key: 'rating',
    width: 70
  },
  {
    title: '强赎',
    key: 'redeem_icon',
    width: 70,
    render: (row) => row.redeem_icon === 'Y' ? '是' : '否'
  }
];

// 获取数据
async function fetchData() {
  loading.value = true;
  try {
    const params = {
      page: queryParams.page,
      page_size: queryParams.page_size,
      sort_by: queryParams.sort_by,
      order: queryParams.order,
      keyword: queryParams.keyword || null,
      trade_date: tsToDateStr(queryParams.trade_date_ts)
    };

    const { data, error } = await fetchBondList(params);

    if (!error && data) {
      const bondResponse = data as any;
      bondData.value = bondResponse.items || [];
      total.value = bondResponse.total || 0;
      dataDate.value = bondResponse.data_date || '';
    }
  } catch {
    window.$message?.error('获取数据失败');
  } finally {
    loading.value = false;
  }
}

// 手动触发同步
async function handleFetchJsl() {
  syncing.value = true;
  try {
    const { error } = await triggerJslFetch();
    if (!error) {
      window.$message?.success('数据同步任务已启动，大约需要 30-60 秒，完成后请刷新数据');
    } else {
      window.$message?.error('启动同步任务失败');
    }
  } catch {
    window.$message?.error('操作失败');
  } finally {
    syncing.value = false;
  }
}

// 搜索
function handleSearch() {
  queryParams.page = 1;
  fetchData();
}

// 分页变化
function handlePageChange(page: number) {
  queryParams.page = page;
  fetchData();
}

// 表头点击排序
function handleSorterChange(sorter: DataTableSortState) {
  if (!sorter || !sorter.columnKey) return;
  queryParams.sort_by = String(sorter.columnKey);
  queryParams.order = sorter.order === 'descend' ? 'desc' : 'asc';
  queryParams.page = 1;
  fetchData();
}

onMounted(() => {
 fetchData();
});
</script>

<template>
 <div class="p-24px">
  <NCard title="可转债行情" :bordered="false" class="mb-16px">
   <NSpace vertical size="medium">
    <NSpace wrap>
     <NInput
      v-model:value="queryParams.keyword"
      placeholder="输入代码/名称搜索"
      clearable
      style="width: 200px"
      @keyup.enter="handleSearch"
     />

     <NDatePicker
      v-model:value="queryParams.trade_date_ts"
      type="date"
      placeholder="选择日期"
      clearable
      style="width: 180px"
      @update:value="fetchData"
     />

     <NButton type="primary" @click="handleSearch">
      查询
     </NButton>

     <NButton type="warning" :loading="syncing" @click="handleFetchJsl">
      同步最新数据
     </NButton>
    </NSpace>

    <div v-if="dataDate" class="text-sm text-gray-500">
     数据日期：{{ dataDate }}
    </div>
   </NSpace>
  </NCard>

  <NCard :bordered="false">
   <NDataTable
    :columns="columns"
    :data="bondData"
    :loading="loading"
    :scroll-x="1500"
    :single-line="false"
    striped
    remote
    @update:sorter="handleSorterChange"
   />

   <div class="flex justify-end mt-16px">
    <NPagination
     v-model:page="queryParams.page"
     :item-count="total"
     :page-size="queryParams.page_size"
     show-size-picker
     :page-sizes="[10, 20, 50, 100]"
     @update:page="handlePageChange"
    />
   </div>
  </NCard>
 </div>
</template>

<style scoped>
:deep(.n-data-table-th) {
 font-weight: 600;
}
</style>
