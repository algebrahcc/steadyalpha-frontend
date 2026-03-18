<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NTag, type DataTableColumns } from 'naive-ui';
import { fetchPermissionList, deletePermission } from '@/service/api/permission';
import type { Permission } from '@/typings/api/system';

defineOptions({
  name: 'SystemPermissionManage'
});

const loading = ref(false);
const permissions = ref<Permission[]>([]);
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
  pageCount: 0
});

const columns: DataTableColumns<Permission> = [
  { title: 'ID', key: 'id', width: 80 },
  { 
    title: '权限名称', 
    key: 'name',
    render(row) {
      return h('div', { class: 'perm-name' }, [
        h('div', row.name),
        h(NTag, { size: 'small', type: 'info' }, { default: () => row.code })
      ]);
    }
  },
  { 
    title: '模块', 
    key: 'module',
    width: 120,
    render(row) {
      return h(NTag, { size: 'small' }, { default: () => getModuleLabel(row.module) });
    }
  },
  { title: '操作', key: 'action', width: 100 },
  { title: '描述', key: 'description', ellipsis: { tooltip: true } },
  {
    title: '关联角色数',
    key: 'role_count',
    width: 120,
    render(row) {
      return h('span', { class: 'count-badge' }, row.role_count);
    }
  },
  {
    title: '系统权限',
    key: 'is_system',
    width: 100,
    render(row) {
      return h(
        NTag,
        { type: row.is_system ? 'warning' : 'default', size: 'small' },
        { default: () => (row.is_system ? '是' : '否') }
      );
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render(row) {
      return h(NSpace, { size: 'small' }, () => [
        h(
          NButton,
          {
            size: 'small',
            onClick: () => handleEdit(row.id)
          },
          { default: () => '编辑' }
        ),
        row.is_system
          ? null
          : h(
              NPopconfirm,
              {
                onPositiveClick: () => handleDelete(row.id)
              },
              {
                default: () => '确定删除此权限？',
                trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' })
              }
            )
      ]);
    }
  }
];

function getModuleLabel(module: string): string {
  const labels: Record<string, string> = {
    user: '用户管理',
    role: '角色管理',
    permission: '权限管理',
    market: '市场数据',
    strategy: '策略管理',
    scheduler: '调度管理',
    other: '其他'
  };
  return labels[module] || module || '其他';
}

// 加载权限列表
async function loadPermissions() {
  loading.value = true;
  try {
    const { data, total, page, page_size, total_pages } = await fetchPermissionList({
      page: pagination.page,
      page_size: pagination.pageSize
    });
    permissions.value = data;
    pagination.total = total;
    pagination.pageCount = total_pages;
  } catch (error) {
    console.error('加载权限列表失败:', error);
    window.$message?.error('加载权限列表失败');
  } finally {
    loading.value = false;
  }
}

// 新增权限
function handleAdd() {
  router.push('/system/permission/create');
}

// 编辑权限
function handleEdit(id: number) {
  router.push(`/system/permission/edit/${id}`);
}

// 删除权限
async function handleDelete(id: number) {
  try {
    await deletePermission(id);
    window.$message?.success('删除成功');
    await loadPermissions();
  } catch (error) {
    console.error('删除权限失败:', error);
    window.$message?.error('删除权限失败');
  }
}

// 分页变化
function handlePageChange(page: number) {
  pagination.page = page;
  loadPermissions();
}

// 每页条数变化
function handlePageSizeChange(pageSize: number) {
  pagination.pageSize = pageSize;
  pagination.page = 1;
  loadPermissions();
}

onMounted(() => {
  loadPermissions();
});
</script>

<template>
  <div class="permission-manage">
    <div class="header">
      <h2>权限管理</h2>
      <NButton type="primary" @click="handleAdd">新增权限</NButton>
    </div>

    <n-data-table
      :columns="columns"
      :data="permissions"
      :loading="loading"
      :pagination="{
        page: pagination.page,
        pageSize: pagination.pageSize,
        itemCount: pagination.total,
        pageCount: pagination.pageCount,
        onChange: handlePageChange,
        onUpdatePageSize: handlePageSizeChange
      }"
      :bordered="false"
      size="medium"
    />
  </div>
</template>

<style scoped>
.permission-manage {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.perm-name {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.count-badge {
  display: inline-block;
  padding: 2px 8px;
  background: #f0f9ff;
  color: #0369a1;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}
</style>
