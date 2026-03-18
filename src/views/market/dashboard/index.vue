<script setup lang="ts">
import { ref, onMounted, nextTick, shallowRef } from 'vue';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, TitleComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useThemeStore } from '@/store/modules/theme';
import { fetchDashboard } from '@/service/api/market';

// 注册必要的组件
echarts.use([BarChart, GridComponent, TooltipComponent, TitleComponent, CanvasRenderer]);

interface FactorItem {
  code: string;
  name: string;
  increase_rt: number;
}

interface FactorPerf {
  label: string;
  count: number;
  avg: number | null;
  median: number | null;
  rise: number;
  fall: number;
  items: FactorItem[];
}

interface MarketOverview {
  total: number;
  rise: number;
  fall: number;
  flat: number;
  eq_increase: number;
  total_amount_yi: number;
  price_median: number | null;
  premium_median: number | null;
  distribution: { range: string; count: number }[];
}

interface LayerAnalysis {
  price_range: { range: string; count: number; avg_increase: number | null }[];
  premium_layer: { layer: string; count: number; avg_increase: number | null }[];
  amt_layer: { layer: string; count: number; avg_increase: number | null }[];
}

interface DashboardData {
  today_date: string;
  prev_date: string;
  market_overview: MarketOverview;
  layer_analysis: LayerAnalysis;
  factors: FactorPerf[];
}

const loading = ref(false);
const data = ref<DashboardData | null>(null);
const topN = ref(20);
const themeStore = useThemeStore();

// 图表 DOM 引用
const priceRef = shallowRef<HTMLElement | null>(null);
const premiumRef = shallowRef<HTMLElement | null>(null);
const amtRef = shallowRef<HTMLElement | null>(null);

// 图表实例
let priceChart: echarts.ECharts | null = null;
let premiumChart: echarts.ECharts | null = null;
let amtChart: echarts.ECharts | null = null;

// 涨跌颜色
const riseColor = '#10B981';
const fallColor = '#EF4444';
const neutralColor = '#6B7280';
const violetColor = '#8B5CF6';
const amberColor = '#F59E0B';
const blueColor = '#3B82F6';


async function loadData() {
  loading.value = true;
  try {
    const res = await fetchDashboard({ top_n: topN.value });
    if (res.data) {
      data.value = res.data;
      await nextTick();
      updateCharts();
    }
  } finally {
    loading.value = false;
  }
}

function updateCharts() {
  if (!data.value?.layer_analysis) return;
  const { layer_analysis } = data.value;

  // 初始化或获取图表实例
  if (!priceChart && priceRef.value) {
    priceChart = echarts.init(priceRef.value, themeStore.darkMode ? 'dark' : 'light');
  }
  if (!premiumChart && premiumRef.value) {
    premiumChart = echarts.init(premiumRef.value, themeStore.darkMode ? 'dark' : 'light');
  }
  if (!amtChart && amtRef.value) {
    amtChart = echarts.init(amtRef.value, themeStore.darkMode ? 'dark' : 'light');
  }

  // 图表1：价格区间平均涨幅
  const priceData = layer_analysis.price_range;
  priceChart?.setOption({
    backgroundColor: 'transparent',
    title: {
      text: '价格区间平均涨幅',
      left: 'center',
      textStyle: { color: '#E5E7EB', fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `${p.name}<br/>数量: ${priceData[p.dataIndex].count}<br/>平均涨幅: ${p.value}%`;
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: priceData.map(d => d.range),
      axisLine: { lineStyle: { color: '#374151' } },
      axisLabel: { color: '#9CA3AF', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#1F2937' } },
      axisLabel: {
        color: '#9CA3AF',
        formatter: '{value}%'
      }
    },
    series: [
      {
        type: 'bar',
        data: priceData.map(d => d.avg_increase ?? 0),
        barWidth: '50%',
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: (params: any) => {
            const val = params.value;
            return val > 0 ? riseColor : val < 0 ? fallColor : neutralColor;
          }
        }
      }
    ]
  });

  // 图表2：溢价率分层表现
  const premiumData = layer_analysis.premium_layer;
  premiumChart?.setOption({
    backgroundColor: 'transparent',
    title: {
      text: '溢价率分层表现',
      left: 'center',
      textStyle: { color: '#E5E7EB', fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `${p.name}<br/>数量: ${premiumData[p.dataIndex].count}<br/>平均涨幅: ${p.value}%`;
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: premiumData.map(d => d.layer),
      axisLine: { lineStyle: { color: '#374151' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#1F2937' } },
      axisLabel: {
        color: '#9CA3AF',
        formatter: '{value}%'
      }
    },
    series: [
      {
        type: 'bar',
        data: premiumData.map(d => d.avg_increase ?? 0),
        barWidth: '50%',
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: (params: any) => {
            const colors = [blueColor, amberColor, violetColor];
            return colors[params.dataIndex % colors.length];
          }
        }
      }
    ]
  });

  // 图表3：规模分层表现
  const amtData = layer_analysis.amt_layer;
  amtChart?.setOption({
    backgroundColor: 'transparent',
    title: {
      text: '规模分层表现',
      left: 'center',
      textStyle: { color: '#E5E7EB', fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `${p.name}<br/>数量: ${amtData[p.dataIndex].count}<br/>平均涨幅: ${p.value}%`;
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: amtData.map(d => d.layer),
      axisLine: { lineStyle: { color: '#374151' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#1F2937' } },
      axisLabel: {
        color: '#9CA3AF',
        formatter: '{value}%'
      }
    },
    series: [
      {
        type: 'bar',
        data: amtData.map(d => d.avg_increase ?? 0),
        barWidth: '50%',
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: (params: any) => {
            const val = params.value;
            return val > 0 ? riseColor : val < 0 ? fallColor : neutralColor;
          }
        }
      }
    ]
  });
}

function formatPercent(val: number | null) {
  if (val === null || val === undefined) return '-';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(2)}%`;
}

function getPercentColor(val: number | null) {
  if (val === null || val === undefined) return 'text-gray-400';
  if (val > 0) return 'text-emerald-400';
  if (val < 0) return 'text-rose-400';
  return 'text-gray-400';
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="min-h-full p-6 space-y-6">
    <!-- 头部：标题和控制区 -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-white flex items-center gap-2">
          <span class="w-1.5 h-6 bg-violet-500 rounded-full"></span>
          转债行情看板
        </h1>
        <p class="text-gray-400 text-sm mt-1">
          数据日期：{{ data?.today_date || '-' }} | 对比基准：{{ data?.prev_date || '-' }}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <NSelect
          v-model:value="topN"
          :options="[
            { label: 'Top 10', value: 10 },
            { label: 'Top 20', value: 20 },
            { label: 'Top 30', value: 30 },
            { label: 'Top 50', value: 50 }
          ]"
          class="w-28"
          size="small"
        />
        <NButton type="primary" :loading="loading" @click="loadData">
          <template #icon>
            <icon-mdi-refresh class="text-base" />
          </template>
          刷新
        </NButton>
      </div>
    </div>

    <!-- 市场概览卡片 -->
    <div v-if="data" class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-[#0F1117] rounded-xl p-4 border border-gray-800">
        <div class="text-gray-400 text-xs mb-1">等权涨跌幅</div>
        <div class="text-2xl font-bold" :class="getPercentColor(data.market_overview.eq_increase)">
          {{ formatPercent(data.market_overview.eq_increase) }}
        </div>
      </div>
      <div class="bg-[#0F1117] rounded-xl p-4 border border-gray-800">
        <div class="text-gray-400 text-xs mb-1">成交额</div>
        <div class="text-2xl font-bold text-violet-400">
          {{ data.market_overview.total_amount_yi }}
          <span class="text-sm text-gray-500">亿</span>
        </div>
      </div>
      <div class="bg-[#0F1117] rounded-xl p-4 border border-gray-800">
        <div class="text-gray-400 text-xs mb-1">价格中位数</div>
        <div class="text-2xl font-bold text-white">
          {{ data.market_overview.price_median?.toFixed(2) ?? '-' }}
        </div>
      </div>
      <div class="bg-[#0F1117] rounded-xl p-4 border border-gray-800">
        <div class="text-gray-400 text-xs mb-1">溢价率中位数</div>
        <div class="text-2xl font-bold text-white">
          {{ data.market_overview.premium_median?.toFixed(2) ?? '-' }}<span class="text-sm text-gray-500">%</span>
        </div>
      </div>
    </div>

    <!-- 图表区 -->
    <div v-if="data" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="bg-[#0F1117] rounded-xl p-4 border border-gray-800">
        <div ref="priceRef" class="h-64 w-full"></div>
      </div>
      <div class="bg-[#0F1117] rounded-xl p-4 border border-gray-800">
        <div ref="premiumRef" class="h-64 w-full"></div>
      </div>
      <div class="bg-[#0F1117] rounded-xl p-4 border border-gray-800">
        <div ref="amtRef" class="h-64 w-full"></div>
      </div>
    </div>

    <!-- 因子表现对比 -->
    <div v-if="data" class="space-y-4">
      <h2 class="text-lg font-semibold text-white flex items-center gap-2">
        <span class="w-1.5 h-5 bg-violet-500 rounded-full"></span>
        因子筛选表现对比（{{ data.prev_date }} 筛选 → {{ data.today_date }} 涨幅）
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div
          v-for="factor in data.factors"
          :key="factor.label"
          class="bg-[#0F1117] rounded-xl p-4 border border-gray-800 hover:border-violet-500/50 transition-colors"
        >
          <!-- 因子标题和统计 -->
          <div class="flex items-center justify-between mb-3">
            <span class="text-white font-medium">{{ factor.label }}</span>
            <NTag size="small" :type="(factor.avg || 0) > 0 ? 'success' : (factor.avg || 0) < 0 ? 'error' : 'default'">
              平均 {{ formatPercent(factor.avg) }}
            </NTag>
          </div>

          <!-- 统计指标 -->
          <div class="grid grid-cols-3 gap-2 mb-4">
            <div class="text-center p-2 bg-[#161922] rounded-lg">
              <div class="text-xs text-gray-400">中位数</div>
              <div class="font-semibold" :class="getPercentColor(factor.median)">
                {{ formatPercent(factor.median) }}
              </div>
            </div>
            <div class="text-center p-2 bg-[#161922] rounded-lg">
              <div class="text-xs text-emerald-400">上涨</div>
              <div class="font-semibold text-white">{{ factor.rise }}</div>
            </div>
            <div class="text-center p-2 bg-[#161922] rounded-lg">
              <div class="text-xs text-rose-400">下跌</div>
              <div class="font-semibold text-white">{{ factor.fall }}</div>
            </div>
          </div>

          <!-- Top 表现列表 -->
          <div class="space-y-1.5">
            <div
              v-for="(item, idx) in factor.items.slice(0, 5)"
              :key="item.code"
              class="flex items-center justify-between px-2 py-1.5 rounded hover:bg-white/5"
            >
              <div class="flex items-center gap-2">
                <span class="w-5 h-5 flex items-center justify-center text-xs rounded" :class="
                  idx === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                  idx === 1 ? 'bg-gray-400/20 text-gray-300' :
                  idx === 2 ? 'bg-orange-600/20 text-orange-400' :
                  'text-gray-500'
                ">{{ idx + 1 }}</span>
                <span class="text-sm text-gray-300">{{ item.name }}</span>
                <span class="text-xs text-gray-500">{{ item.code }}</span>
              </div>
              <span class="font-mono text-sm" :class="getPercentColor(item.increase_rt)">
                {{ formatPercent(item.increase_rt) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && !data" class="flex flex-col items-center justify-center py-20">
      <icon-mdi-chart-box-outline class="text-6xl text-gray-600 mb-4" />
      <p class="text-gray-400">暂无数据</p>
      <NButton class="mt-4" @click="loadData">重新加载</NButton>
    </div>
  </div>
</template>
