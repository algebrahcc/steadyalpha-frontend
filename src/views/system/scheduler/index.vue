<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { NDataTable, NButton, NModal, NForm, NFormItem, NInput, NSelect, NSwitch, NTimePicker, useMessage } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { h } from 'vue'
import { fetchSchedulerConfigs, createSchedulerConfig, updateSchedulerConfig, deleteSchedulerConfig, toggleSchedulerConfig } from '@/service/api/scheduler'

interface SchedulerConfig {
  id: number
  name: string
  description?: string
  trigger_type: string
  cron_expression?: string
  exec_hour?: number
  exec_minute?: number
  target_date: string
  enabled: boolean
  last_executed_at?: string
  last_status?: string
}

const message = useMessage()
const loading = ref(false)
const showModal = ref(false)
const editingConfig = ref<SchedulerConfig | null>(null)
const configs = ref<SchedulerConfig[]>([])

const formModel = ref({
  name: '',
  description: '',
  job_type: 'fetch_jsl_bond',
  trigger_type: 'cron',
  cron_expression: '',
  exec_hour: undefined as number | undefined,
  exec_minute: undefined as number | undefined,
  target_date: 'trading_day',
  enabled: true
})

const triggerTypeOptions = [
  { label: 'Cron 表达式', value: 'cron' },
  { label: '间隔执行', value: 'interval' }
]

const targetDateOptions = [
  { label: '交易日', value: 'trading_day' },
  { label: '每天', value: 'every_day' }
]

const jobTypeOptions = [
  { label: '抓取集思录转债数据', value: 'fetch_jsl_bond' },
  { label: '同步股票数据（示例）', value: 'sync_stock_data' },
  { label: '生成报表（示例）', value: 'generate_report' },
  { label: '清理旧数据（示例）', value: 'clean_old_data' }
]

const columns: DataTableColumns = [
  {
    title: 'ID',
    key: 'id',
    width: 60
  },
  {
    title: '任务名称',
    key: 'name',
    ellipsis: { tooltip: true },
    width: 120
  },
  {
    title: '描述',
    key: 'description',
    ellipsis: { tooltip: true },
    width: 150,
    render: (row) => row.description || '-'
  },
  {
    title: '任务类型',
    key: 'job_type',
    width: 130,
    render: (row) => {
      const label = jobTypeOptions.find(opt => opt.value === row.job_type)?.label || row.job_type
      return label.replace('（示例）', '')
    }
  },
  {
    title: '触发器类型',
    key: 'trigger_type',
    width: 90,
    render: (row) => row.trigger_type === 'cron' ? 'Cron 表达式' : '间隔执行'
  },
  {
    title: 'Cron 表达式',
    key: 'cron_expression',
    width: 130,
    ellipsis: { tooltip: true },
    render: (row) => row.cron_expression || '-'
  },
  {
    title: '执行时间',
    key: 'time',
    width: 90,
    render: (row) => {
      if (row.exec_hour !== undefined && row.exec_minute !== undefined) {
        return `${String(row.exec_hour).padStart(2, '0')}:${String(row.exec_minute).padStart(2, '0')}`
      }
      return '-'
    }
  },
  {
    title: '目标日期',
    key: 'target_date',
    width: 80,
    render: (row) => row.target_date === 'trading_day' ? '交易日' : '每天'
  },
  {
    title: '状态',
    key: 'enabled',
    width: 70,
    render: (row) => row.enabled ? '启用' : '禁用'
  },
  {
    title: '最后执行',
    key: 'last_executed_at',
    width: 160,
    render: (row) => row.last_executed_at || '-'
  },
  {
    title: '最后状态',
    key: 'last_status',
    width: 80,
    render: (row) => {
      if (!row.last_status) return '-'
      return h('span', { style: { color: row.last_status === 'success' ? '#10B981' : '#EF4444' } },
        row.last_status === 'success' ? '成功' : '失败')
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render: (row) => [
      h(NButton, {
        size: 'small',
        type: 'primary',
        onClick: () => handleEdit(row)
      }, { default: () => '编辑' }),
      h(NButton, {
        size: 'small',
        type: row.enabled ? 'warning' : 'success',
        style: { marginLeft: '8px' },
        onClick: () => handleToggle(row)
      }, { default: () => row.enabled ? '禁用' : '启用' }),
      h(NButton, {
        size: 'small',
        type: 'error',
        style: { marginLeft: '8px' },
        onClick: () => handleDelete(row)
      }, { default: () => '删除' })
    ]
  }
]

async function fetchConfigs() {
  loading.value = true
  try {
    const { data } = await fetchSchedulerConfigs()
    configs.value = data || []
  } catch {
    message.error('网络错误')
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingConfig.value = null
  formModel.value = {
    name: '',
    description: '',
    job_type: 'fetch_jsl_bond',
    trigger_type: 'cron',
    cron_expression: '',
    exec_hour: undefined,
    exec_minute: undefined,
    target_date: 'trading_day',
    enabled: true
  }
  showModal.value = true
}

function handleEdit(row: SchedulerConfig) {
  editingConfig.value = row
  formModel.value = {
    name: row.name,
    description: row.description || '',
    job_type: row.job_type || 'fetch_jsl_bond',
    trigger_type: row.trigger_type,
    cron_expression: row.cron_expression || '',
    exec_hour: row.exec_hour,
    exec_minute: row.exec_minute,
    target_date: row.target_date,
    enabled: row.enabled
  }
  showModal.value = true
}

async function handleSubmit() {
  try {
    // 处理 interval 类型的 cron_expression（数字转字符串）
    const submitData = { ...formModel.value }
    if (submitData.trigger_type === 'interval' && submitData.cron_expression) {
      submitData.cron_expression = String(submitData.cron_expression)
    }

    if (editingConfig.value) {
      // 更新
      await updateSchedulerConfig(editingConfig.value.id, submitData)
      message.success('更新成功')
    } else {
      // 创建
      await createSchedulerConfig(submitData)
      message.success('创建成功')
    }

    showModal.value = false
    fetchConfigs()
  } catch {
    message.error('操作失败')
  }
}

async function handleToggle(row: SchedulerConfig) {
  try {
    await toggleSchedulerConfig(row.id)
    message.success('操作成功')
    fetchConfigs()
  } catch {
    message.error('操作失败')
  }
}

async function handleDelete(row: SchedulerConfig) {
  if (!confirm(`确定要删除定时任务 "${row.name}" 吗？`)) return

  try {
    await deleteSchedulerConfig(row.id)
    message.success('删除成功')
    fetchConfigs()
  } catch {
    message.error('删除失败')
  }
}

onMounted(() => {
  fetchConfigs()
})
</script>

<template>
  <div class="p-6">
    <NCard title="定时任务配置">
      <template #header-extra>
        <NButton type="primary" @click="handleAdd">新增任务</NButton>
      </template>

      <NDataTable
        :columns="columns"
        :data="configs"
        :loading="loading"
        :bordered="false"
        :scroll-x="1200"
        :max-height="600"
        class="mt-4"
      />
    </NCard>

    <NModal v-model:show="showModal" preset="dialog" :title="editingConfig ? '编辑任务' : '新增任务'">
      <NForm :model="formModel" label-placement="left" label-width="100">
        <NFormItem label="任务名称" required>
          <NInput v-model:value="formModel.name" placeholder="输入任务名称" />
        </NFormItem>

        <NFormItem label="描述">
          <NInput v-model:value="formModel.description" placeholder="任务描述" />
        </NFormItem>

        <NFormItem label="任务类型" required>
          <NSelect v-model:value="formModel.job_type" :options="jobTypeOptions" />
        </NFormItem>

        <NFormItem label="触发器类型" required>
          <NSelect v-model:value="formModel.trigger_type" :options="triggerTypeOptions" />
        </NFormItem>

        <NFormItem v-if="formModel.trigger_type === 'cron'" label="Cron 表达式" required>
          <NInput v-model:value="formModel.cron_expression" placeholder="分 时 日 月 周，如：*/2 * * * *" />
          <NSpace vertical size="small" style="margin-top: 8px;">
            <NText depth="3" style="font-size: 12px;">常用示例：</NText>
            <NText depth="3" style="font-size: 12px;">• */2 * * * * - 每 2 分钟执行一次</NText>
            <NText depth="3" style="font-size: 12px;">• */5 * * * * - 每 5 分钟执行一次</NText>
            <NText depth="3" style="font-size: 12px;">• 30 2 * * * - 每天 2:30 执行</NText>
            <NText depth="3" style="font-size: 12px;">• 0 9-17 * * 1-5 - 工作日 9 点到 17 点整点</NText>
          </NSpace>
        </NFormItem>

        <NFormItem v-if="formModel.trigger_type === 'interval'" label="间隔时间（分钟）" required>
          <NInputNumber v-model:value="formModel.cron_expression" placeholder="输入间隔分钟数，如：1" :min="1" style="width: 100%" />
        </NFormItem>

        <NFormItem label="执行时间">
          <div class="flex gap-2">
            <NTimePicker v-model:value="formModel.exec_hour" format="HH" placeholder="小时" style="width: 120px" />
            <NTimePicker v-model:value="formModel.exec_minute" format="mm" placeholder="分钟" style="width: 120px" />
          </div>
        </NFormItem>

        <NFormItem label="目标日期">
          <NSelect v-model:value="formModel.target_date" :options="targetDateOptions" />
        </NFormItem>

        <NFormItem label="是否启用">
          <NSwitch v-model:value="formModel.enabled" />
        </NFormItem>
      </NForm>

      <template #action>
        <NButton @click="showModal = false">取消</NButton>
        <NButton type="primary" @click="handleSubmit">确定</NButton>
      </template>
    </NModal>
  </div>
</template>
