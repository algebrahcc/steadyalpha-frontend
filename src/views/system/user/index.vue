<script setup lang="ts">
import { h, onMounted, reactive, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { NAvatar, NButton, NPopconfirm, NSpace, NTag, NModal, NCard, NForm, NFormItem, NInput, NSwitch, type DataTableColumns } from 'naive-ui';
import { fetchUserList, deleteUser, fetchUserDetail, createUser, updateUser, fetchAvailableRoles, assignUserRoles } from '@/service/api/user';
import type { User, Role } from '@/typings/api/system';

defineOptions({
  name: 'SystemUserManage'
});

const router = useRouter();
const loading = ref(false);
const users = ref<User[]>([]);
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
  pageCount: 0
});

// 表单相关
const showFormDrawer = ref(false);
const isEditMode = ref(false);
const editingUserId = ref<number | null>(null);
const formRef = ref();
const formValue = reactive({
  username: '',
  email: '',
  full_name: '',
  phone: '',
  password: '',
  is_active: true
});

// 角色分配抽屉相关
const showRoleDrawer = ref(false);
const currentUserId = ref<number | null>(null);
const userInfo = ref<User | null>(null);
const currentRoles = ref<Role[]>([]);
const availableRoles = ref<Role[]>([]);

// 获取角色标签类型
function getRoleTagType(role: Role): string {
  if (role.is_system) return 'warning';
  if (role.is_default) return 'success';
  return 'info';
}

// 当前角色 ID 列表
const currentRoleIds = computed(() => currentRoles.value.map(r => r.id));

// 可分配的角色列表（排除当前已选）
const assignableRoles = computed(() => 
  availableRoles.value.filter(r => !currentRoleIds.value.includes(r.id))
);

const columns: DataTableColumns<User> = [
  {
    title: 'ID',
    key: 'id',
    width: 80
  },
  {
    title: '用户信息',
    key: 'username',
    render(row) {
      return h('div', { class: 'user-info' }, [
        h(NAvatar, {
          size: 'small',
          src: row.avatar,
          round: true,
          fallbackSrc: 'https://07akioni.oss-cn-beijing.aliyuncs.com/07akioni.jpeg'
        }),
        h('div', { class: 'user-details' }, [
          h('div', { class: 'username' }, row.username),
          h('div', { class: 'email' }, row.email)
        ])
      ]);
    }
  },
  {
    title: '姓名',
    key: 'full_name',
    width: 120
  },
  {
    title: '手机',
    key: 'phone',
    width: 120
  },
  {
    title: '角色',
    key: 'roles',
    width: 200,
    render(row) {
      return h(
        NSpace,
        { size: 'small' },
        () => row.roles.map(role => 
          h(NTag, { size: 'small', type: 'info' }, { default: () => role })
        )
      );
    }
  },
  {
    title: '状态',
    key: 'is_active',
    width: 100,
    render(row) {
      return h(
        NTag,
        { type: row.is_active ? 'success' : 'error', size: 'small' },
        { default: () => (row.is_active ? '正常' : '禁用') }
      );
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 320,
    render(row) {
      return h(NSpace, { size: 'small' }, () => [
        h(
          NButton,
          {
            size: 'small',
            type: 'primary',
            onClick: () => handleAssignRoles(row.id)
          },
          { default: () => '分配角色' }
        ),
        h(
          NButton,
          {
            size: 'small',
            onClick: () => handleEdit(row.id)
          },
          { default: () => '编辑' }
        ),
        row.is_superuser
          ? null
          : h(
              NPopconfirm,
              {
                onPositiveClick: () => handleDelete(row.id)
              },
              {
                default: () => '确定删除此用户？',
                trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' })
              }
            )
      ]);
    }
  }
];

// 加载用户列表
async function loadUsers() {
  loading.value = true;
  try {
    const { data, total, total_pages } = await fetchUserList({
      page: pagination.page,
      page_size: pagination.pageSize
    });
    users.value = data;
    pagination.total = total;
    pagination.pageCount = total_pages;
  } catch (error) {
    console.error('加载用户列表失败:', error);
    window.$message?.error('加载用户列表失败');
  } finally {
    loading.value = false;
  }
}

// 新增用户
async function handleAdd() {
  isEditMode.value = false;
  editingUserId.value = null;
  // 重置表单
  formValue.username = '';
  formValue.email = '';
  formValue.full_name = '';
  formValue.phone = '';
  formValue.password = '';
  formValue.is_active = true;
  showFormDrawer.value = true;
}

// 编辑用户
async function handleEdit(id: number) {
  isEditMode.value = true;
  editingUserId.value = id;
  try {
    const result = await fetchUserDetail(id);
    console.log('获取到的用户数据:', result);
    
    // 数据结构：result.data 才是后端返回的 user 对象
    const userData = result.data;
    
    // 使用 Object.assign 确保响应式更新
    Object.assign(formValue, {
      username: userData.username || '',
      email: userData.email || '',
      full_name: userData.full_name || '',
      phone: userData.phone || '',
      password: '', // 密码留空
      is_active: userData.is_active ?? true
    });
    
    showFormDrawer.value = true;
  } catch (error) {
    console.error('加载用户详情失败:', error);
    window.$message?.error('加载用户详情失败');
  }
}

// 分配角色
async function handleAssignRoles(id: number) {
  currentUserId.value = id;
  try {
    const response = await fetchAvailableRoles(id);
    userInfo.value = response.data.user_info || null;
    currentRoles.value = response.data.current_roles || [];
    availableRoles.value = response.data.available_roles || [];
    showRoleDrawer.value = true;
  } catch (error) {
    console.error('加载角色数据失败:', error);
    window.$message?.error('加载角色数据失败');
  }
}

// 保存用户
async function handleSaveUser() {
  try {
    await formRef.value?.validate();
    
    const submitData: any = { ...formValue };
    
    // 编辑模式下，如果密码为空则不提交密码字段
    if (isEditMode.value && !submitData.password) {
      delete submitData.password;
    }
    
    if (isEditMode.value && editingUserId.value) {
      await updateUser(editingUserId.value, submitData);
      window.$message?.success('更新成功');
    } else {
      await createUser(submitData);
      window.$message?.success('创建成功');
    }
    
    showFormDrawer.value = false;
    await loadUsers();
  } catch (error: any) {
    console.error('保存失败:', error);
    if (error?.errors) {
      // 验证错误
      return;
    }
    window.$message?.error(isEditMode.value ? '更新失败' : '创建失败');
  }
}

// 保存角色分配
async function handleSaveRoles() {
  try {
    if (!currentUserId.value) return;
    
    // 获取选中的角色 ID 列表（所有已选 + 新选）
    const selectedRoleIds = currentRoles.value.map(r => r.id);
    
    await assignUserRoles(currentUserId.value, { role_ids: selectedRoleIds });
    window.$message?.success('角色分配成功');
    showRoleDrawer.value = false;
    await loadUsers();
  } catch (error) {
    console.error('保存角色失败:', error);
    window.$message?.error('保存角色失败');
  }
}

// 移除当前角色
function handleRemoveRole(roleId: number) {
  currentRoles.value = currentRoles.value.filter(r => r.id !== roleId);
}

// 添加角色
function handleAddRole(roleId: number) {
  const roleToAdd = availableRoles.value.find(r => r.id === roleId);
  if (roleToAdd && !currentRoles.value.find(r => r.id === roleId)) {
    currentRoles.value.push(roleToAdd);
  }
}

// 删除用户
async function handleDelete(id: number) {
  try {
    await deleteUser(id);
    window.$message?.success('删除成功');
    await loadUsers();
  } catch (error) {
    console.error('删除用户失败:', error);
    window.$message?.error('删除用户失败');
  }
}

// 分页变化
function handlePageChange(page: number) {
  pagination.page = page;
  loadUsers();
}

// 每页条数变化
function handlePageSizeChange(pageSize: number) {
  pagination.pageSize = pageSize;
  pagination.page = 1;
  loadUsers();
}

onMounted(() => {
  loadUsers();
});
</script>

<template>
  <div class="user-manage">
    <div class="header">
      <h2>用户管理</h2>
      <NButton type="primary" @click="handleAdd">新增用户</NButton>
    </div>

    <n-data-table
      :columns="columns"
      :data="users"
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
    
    <!-- 新增/编辑用户表单抽屉 -->
    <n-drawer v-model:show="showFormDrawer" :width="500">
      <n-drawer-content :title="isEditMode ? '编辑用户' : '新增用户'" closable>
        <n-form ref="formRef" :model="formValue" :rules="formRules" label-placement="left" label-width="100" :key="editingUserId || 'create'">
          <n-form-item label="用户名" path="username">
            <n-input v-model:value="formValue.username" placeholder="请输入用户名" />
          </n-form-item>
          <n-form-item label="邮箱" path="email">
            <n-input v-model:value="formValue.email" placeholder="请输入邮箱" />
          </n-form-item>
          <n-form-item label="姓名" path="full_name">
            <n-input v-model:value="formValue.full_name" placeholder="请输入姓名" />
          </n-form-item>
          <n-form-item label="电话" path="phone">
            <n-input v-model:value="formValue.phone" placeholder="请输入电话" />
          </n-form-item>
          <n-form-item label="密码" path="password">
            <n-input 
              v-model:value="formValue.password" 
              type="password" 
              :placeholder="isEditMode ? '不修改请留空' : '请输入密码'" 
              :disabled="isEditMode"
            />
          </n-form-item>
          <n-form-item label="启用状态">
            <n-switch v-model:value="formValue.is_active" />
          </n-form-item>
        </n-form>
        <template #footer>
          <n-space justify="end">
            <n-button @click="showFormDrawer = false">取消</n-button>
            <n-button type="primary" @click="handleSaveUser" :loading="loading">保存</n-button>
          </n-space>
        </template>
      </n-drawer-content>
    </n-drawer>
    
    <!-- 分配角色抽屉 -->
    <n-drawer v-model:show="showRoleDrawer" :width="600">
      <n-drawer-content title="分配角色" closable>
        <div v-if="userInfo">
          <p><strong>用户：</strong>{{ userInfo.username }}（{{ userInfo.full_name || '-' }}）</p>
        </div>
        
        <n-divider title-style="margin-top: 12px;">当前角色</n-divider>
        <n-space v-if="currentRoles.length > 0" style="margin-bottom: 16px;">
          <n-tag
            v-for="role in currentRoles"
            :key="role.id"
            :type="getRoleTagType(role)"
            closable
            @close="handleRemoveRole(role.id)"
          >
            {{ role.name }}
          </n-tag>
        </n-space>
        <n-empty v-else description="暂无角色" />
        
        <n-divider title-style="margin-top: 12px;">可分配角色</n-divider>
        <n-space vertical>
          <div v-for="role in availableRoles" :key="role.id" style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0;">
            <div>
              <n-tag :type="getRoleTagType(role)">{{ role.name }}</n-tag>
              <span style="margin-left: 8px; font-size: 12px; color: #999;">{{ role.description || role.code }}</span>
            </div>
            <n-button 
              size="small" 
              :type="currentRoles.find(r => r.id === role.id) ? 'success' : 'default'"
              @click="handleAddRole(role.id)"
            >
              {{ currentRoles.find(r => r.id === role.id) ? '已添加' : '添加' }}
            </n-button>
          </div>
        </n-space>
        
        <template #footer>
          <n-space justify="end">
            <n-button @click="showRoleDrawer = false">取消</n-button>
            <n-button type="primary" @click="handleSaveRoles">保存</n-button>
          </n-space>
        </template>
      </n-drawer-content>
    </n-drawer>
  </div>
</template>

<style scoped>
.user-manage {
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

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.username {
  font-weight: 500;
  color: #333;
}

.email {
  font-size: 12px;
  color: #999;
}
</style>
