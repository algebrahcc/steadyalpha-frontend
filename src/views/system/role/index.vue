<script setup lang="ts">
import { h, onMounted, reactive, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { NButton, NPopconfirm, NSpace, NTag, type DataTableColumns, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NSwitch, NCheckbox, NDIVider } from 'naive-ui';
import { fetchRoleList, deleteRole, fetchRoleDetail, createRole, updateRole, fetchAllPermissions, assignRolePermissions } from '@/service/api/role';
import type { Role, Permission } from '@/typings/api/system';

defineOptions({
  name: 'SystemRoleManage'
});

const router = useRouter();
// 使用 router 来触发页面刷新或导航（如果需要）
void router;
const loading = ref(false);
const roles = ref<Role[]>([]);
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
  pageCount: 0
});

// 表单抽屉相关
const showFormDrawer = ref(false);
const isEditMode = ref(false);
const editingRoleId = ref<number | null>(null);
const formRef = ref();
const formValue = reactive({
  name: '',
  code: '',
  description: '',
  is_default: false,
  is_system: false
});

const formRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: ['blur', 'input'] },
    { min: 2, message: '角色名称至少 2 个字符', trigger: ['blur', 'input'] }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: ['blur', 'input'] },
    { 
      pattern: /^[a-z_]+$/, 
      message: '角色编码只能包含小写字母和下划线', 
      trigger: ['blur', 'input'] 
    }
  ]
};

// 权限分配抽屉相关
const showPermissionDrawer = ref(false);
const currentRoleId = ref<number | null>(null);
const roleInfo = ref<Role | null>(null);
const currentPermissions = ref<Permission[]>([]);
const allPermissions = ref<Permission[]>([]);

// 按模块分组后的权限
const permissionsByModule = computed(() => {
  const grouped: Record<string, Permission[]> = {};
  allPermissions.value.forEach(perm => {
    if (!grouped[perm.module]) {
      grouped[perm.module] = [];
    }
    grouped[perm.module].push(perm);
  });
  return grouped;
});

// 当前选中的权限 ID 列表
const selectedPermissionIds = computed(() => currentPermissions.value.map(p => p.id));

// 获取角色标签类型
function getRoleTagType(role: Role): string {
  if (role.is_system) return 'warning';
  if (role.is_default) return 'success';
  return 'info';
}

const columns: DataTableColumns<Role> = [
  { title: 'ID', key: 'id', width: 80 },
  { 
    title: '角色名称', 
    key: 'name',
    render(row) {
      return h('div', { class: 'role-name' }, [
        h('div', row.name),
        h(NTag, { size: 'small', type: 'info' }, { default: () => row.code })
      ]);
    }
  },
  { title: '描述', key: 'description', ellipsis: { tooltip: true } },
  {
    title: '用户数',
    key: 'user_count',
    width: 100,
    render(row) {
      return h('span', { class: 'count-badge' }, row.user_count);
    }
  },
  {
    title: '权限数',
    key: 'permission_count',
    width: 100,
    render(row) {
      return h('span', { class: 'count-badge' }, row.permission_count);
    }
  },
  {
    title: '标签',
    key: 'tags',
    width: 180,
    render(row) {
      const tags = [];
      if (row.is_system) {
        tags.push(h(NTag, { type: 'warning', size: 'small' }, { default: () => '系统角色' }));
      }
      if (row.is_default) {
        tags.push(h(NTag, { type: 'success', size: 'small' }, { default: () => '默认角色' }));
      }
      return h(NSpace, { size: 'small' }, () => tags);
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 280,
    render(row) {
      return h(NSpace, { size: 'small' }, () => [
        h(
          NButton,
          {
            size: 'small',
            type: 'primary',
            onClick: () => handleAssignPermissions(row.id)
          },
          { default: () => '分配权限' }
        ),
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
                default: () => '确定删除此角色？',
                trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' })
              }
            )
      ]);
    }
  }
];

// 加载角色列表
async function loadRoles() {
  loading.value = true;
  try {
    const { data, total, total_pages } = await fetchRoleList({
      page: pagination.page,
      page_size: pagination.pageSize
    });
    roles.value = data;
    pagination.total = total;
    pagination.pageCount = total_pages;
  } catch (error) {
    console.error('加载角色列表失败:', error);
    window.$message?.error('加载角色列表失败');
  } finally {
    loading.value = false;
  }
}

// 新增角色
async function handleAdd() {
  isEditMode.value = false;
  editingRoleId.value = null;
  // 重置表单
  formValue.name = '';
  formValue.code = '';
  formValue.description = '';
  formValue.is_default = false;
  formValue.is_system = false;
  showFormDrawer.value = true;
}

// 编辑角色
async function handleEdit(id: number) {
  isEditMode.value = true;
  editingRoleId.value = id;
  try {
    const data = await fetchRoleDetail(id);
    console.log('获取到的角色数据:', data);
    
    // 使用 Object.assign 确保响应式更新
    Object.assign(formValue, {
      name: data.data.name || '',
      code: data.data.code || '',
      description: data.data.description || '',
      is_default: data.data.is_default ?? false,
      is_system: data.data.is_system ?? false
    });
    
    showFormDrawer.value = true;
  } catch (error) {
    console.error('加载角色详情失败:', error);
    window.$message?.error('加载角色详情失败');
  }
}

// 分配权限
async function handleAssignPermissions(id: number) {
  currentRoleId.value = id;
  try {
    // 获取所有权限
    const permResponse = await fetchAllPermissions();
    allPermissions.value = permResponse.data || [];
    
    // 获取角色的当前权限
    const roleData = await fetchRoleDetail(id);
    roleInfo.value = roleData.data || null;
    
    // 从后端返回的角色数据中获取权限 ID 列表
    const permissionIds: number[] = roleData.data.permissions || [];
    
    // 根据权限 ID 找到对应的权限对象
    currentPermissions.value = allPermissions.value.filter(p => 
      permissionIds.includes(p.id)
    );
    
    showPermissionDrawer.value = true;
  } catch (error) {
    console.error('加载权限数据失败:', error);
    window.$message?.error('加载权限数据失败');
  }
}

// 保存角色
async function handleSaveRole() {
  try {
    await formRef.value?.validate();
    
    const submitData: any = { ...formValue };
    
    if (isEditMode.value && editingRoleId.value) {
      await updateRole(editingRoleId.value, submitData);
      window.$message?.success('更新成功');
    } else {
      await createRole(submitData);
      window.$message?.success('创建成功');
    }
    
    showFormDrawer.value = false;
    await loadRoles();
  } catch (error: any) {
    console.error('保存失败:', error);
    if (error?.errors) {
      // 验证错误
      return;
    }
    window.$message?.error(isEditMode.value ? '更新失败' : '创建失败');
  }
}

// 保存权限分配
async function handleSavePermissions() {
  try {
    if (!currentRoleId.value) return;
    
    // 获取选中的权限 ID 列表
    const selectedIds = selectedPermissionIds.value;
    
    await assignRolePermissions(currentRoleId.value, { permission_ids: selectedIds });
    window.$message?.success('权限分配成功');
    showPermissionDrawer.value = false;
    await loadRoles();
  } catch (error) {
    console.error('保存权限失败:', error);
    window.$message?.error('保存权限失败');
  }
}

// 切换权限选中状态
function togglePermission(permissionId: number) {
  const index = currentPermissions.value.findIndex(p => p.id === permissionId);
  if (index > -1) {
    // 取消选中
    currentPermissions.value.splice(index, 1);
  } else {
    // 添加选中
    const permission = allPermissions.value.find(p => p.id === permissionId);
    if (permission) {
      currentPermissions.value.push(permission);
    }
  }
}

// 检查权限是否已选中
function isPermissionSelected(permissionId: number): boolean {
  return currentPermissions.value.some(p => p.id === permissionId);
}

// 删除角色
async function handleDelete(id: number) {
  try {
    await deleteRole(id);
    window.$message?.success('删除成功');
    await loadRoles();
  } catch (error) {
    console.error('删除角色失败:', error);
    window.$message?.error('删除角色失败');
  }
}

// 分页变化
function handlePageChange(page: number) {
  pagination.page = page;
  loadRoles();
}

// 每页条数变化
function handlePageSizeChange(pageSize: number) {
  pagination.pageSize = pageSize;
  pagination.page = 1;
  loadRoles();
}

onMounted(() => {
  loadRoles();
});
</script>

<template>
  <div class="role-manage">
    <div class="header">
      <h2>角色管理</h2>
      <NButton type="primary" @click="handleAdd">新增角色</NButton>
    </div>

    <n-data-table
      :columns="columns"
      :data="roles"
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
    
    <!-- 新增/编辑角色表单抽屉 -->
    <n-drawer v-model:show="showFormDrawer" :width="500">
      <n-drawer-content :title="isEditMode ? '编辑角色' : '新增角色'" closable>
        <n-form ref="formRef" :model="formValue" :rules="formRules" label-placement="left" label-width="100" :key="editingRoleId || 'create'">
          <n-form-item label="角色名称" path="name">
            <n-input v-model:value="formValue.name" placeholder="请输入角色名称" />
          </n-form-item>
          <n-form-item label="角色编码" path="code">
            <n-input v-model:value="formValue.code" placeholder="例如：admin, user_manager" />
          </n-form-item>
          <n-form-item label="描述" path="description">
            <n-input 
              v-model:value="formValue.description" 
              type="textarea" 
              placeholder="请输入角色描述"
              :rows="3"
            />
          </n-form-item>
          <n-form-item label="默认角色">
            <n-switch v-model:value="formValue.is_default" />
          </n-form-item>
          <n-form-item label="系统角色">
            <n-switch v-model:value="formValue.is_system" :disabled="isEditMode" />
          </n-form-item>
        </n-form>
        <template #footer>
          <n-space justify="end">
            <n-button @click="showFormDrawer = false">取消</n-button>
            <n-button type="primary" @click="handleSaveRole" :loading="loading">保存</n-button>
          </n-space>
        </template>
      </n-drawer-content>
    </n-drawer>
    
    <!-- 分配权限抽屉 -->
    <n-drawer v-model:show="showPermissionDrawer" :width="700">
      <n-drawer-content title="分配权限" closable>
        <div v-if="roleInfo" style="margin-bottom: 16px;">
          <p><strong>角色：</strong>{{ roleInfo.name }}（{{ roleInfo.code }}）</p>
          <p style="color: #999; font-size: 12px;">{{ roleInfo.description || '-' }}</p>
        </div>
        
        <n-divider title-style="margin-top: 12px;">权限列表</n-divider>
        <div v-for="(perms, module) in permissionsByModule" :key="module" style="margin-bottom: 24px;">
          <h4 style="margin: 12px 0 8px; font-size: 14px; color: #1890ff;">{{ module }}</h4>
          <n-space vertical>
            <div 
              v-for="perm in perms" 
              :key="perm.id"
              style="display: flex; align-items: center; padding: 8px 12px; background: #f5f5f5; border-radius: 4px; margin-bottom: 4px;"
            >
              <n-checkbox 
                :checked="isPermissionSelected(perm.id)"
                @update:checked="togglePermission(perm.id)"
                style="flex: 1;"
              >
                <div style="flex: 1;">
                  <div style="font-weight: 500;">{{ perm.name }}</div>
                  <div style="font-size: 12px; color: #999;">{{ perm.code }}</div>
                </div>
              </n-checkbox>
            </div>
          </n-space>
        </div>
        
        <template #footer>
          <n-space justify="end">
            <n-button @click="showPermissionDrawer = false">取消</n-button>
            <n-button type="primary" @click="handleSavePermissions">保存</n-button>
          </n-space>
        </template>
      </n-drawer-content>
    </n-drawer>
  </div>
</template>

<style scoped>
.role-manage {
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

.role-name {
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
