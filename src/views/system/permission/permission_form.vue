<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { NButton, NCard, NForm, NFormItem, NInput, NSelect, NSpace } from 'naive-ui';
import { fetchPermissionDetail, createPermission, updatePermission } from '@/service/api/permission';

defineOptions({
  name: 'SystemPermissionForm'
});

const router = useRouter();
const route = useRoute();
const isEdit = computed(() => !!route.params.id);
const permissionId = computed(() => Number(route.params.id));

const loading = ref(false);
const submitting = ref(false);
const formRef = ref();

// 模块选项
const moduleOptions = [
  { label: '用户管理', value: 'user' },
  { label: '角色管理', value: 'role' },
  { label: '权限管理', value: 'permission' },
  { label: '市场数据', value: 'market' },
  { label: '策略管理', value: 'strategy' },
  { label: '调度管理', value: 'scheduler' }
];

// 操作选项
const actionOptions = [
  { label: '读取', value: 'read' },
  { label: '创建', value: 'create' },
  { label: '更新', value: 'update' },
  { label: '删除', value: 'delete' },
  { label: '管理', value: 'manage' }
];

const formValue = reactive({
  name: '',
  code: '',
  module: null as string | null,
  action: null as string | null,
  description: ''
});

const formRules = {
  name: [
    { required: true, message: '请输入权限名称', trigger: ['blur', 'input'] }
  ],
  code: [
    { required: true, message: '请输入权限代码', trigger: ['blur', 'input'] },
    { pattern: /^[a-z:_*]+$/, message: '权限代码格式不正确，如：user:read:list', trigger: ['blur', 'input'] }
  ],
  module: [
    { required: true, message: '请选择模块', trigger: ['blur', 'change'] }
  ]
};

// 加载权限详情
async function loadPermissionDetail() {
  if (!isEdit.value) return;
  
  loading.value = true;
  try {
    const { data } = await fetchPermissionDetail(permissionId.value);
    Object.assign(formValue, {
      name: data.name,
      code: data.code,
      module: data.module,
      action: data.action,
      description: data.description || ''
    });
  } catch (error) {
    console.error('加载权限详情失败:', error);
    window.$message?.error('加载权限详情失败');
  } finally {
    loading.value = false;
  }
}

// 自动生成权限代码
function autoGenerateCode() {
  if (!formValue.module) return;
  
  const parts: string[] = [formValue.module];
  
  if (formValue.action) {
    parts.push(formValue.action);
    if (formValue.name.includes('列表')) {
      parts.push('list');
    } else if (formValue.name.includes('详情')) {
      parts.push('detail');
    } else if (formValue.name.includes('角色')) {
      parts.push('roles');
    } else if (formValue.name.includes('权限')) {
      parts.push('permissions');
    } else if (formValue.name.includes('用户')) {
      parts.push('users');
    }
  }
  
  formValue.code = parts.join(':');
}

// 提交表单
async function handleSubmit() {
  await formRef.value?.validate();
  
  submitting.value = true;
  try {
    const submitData = {
      ...formValue,
      module: formValue.module || undefined,
      action: formValue.action || undefined
    };
    
    if (isEdit.value) {
      await updatePermission(permissionId.value, submitData);
      window.$message?.success('更新成功');
    } else {
      await createPermission(submitData);
      window.$message?.success('创建成功');
    }
    router.push('/system/permission');
  } catch (error) {
    console.error('提交失败:', error);
    window.$message?.error(isEdit.value ? '更新失败' : '创建失败');
  } finally {
    submitting.value = false;
  }
}

// 取消
function handleCancel() {
  router.back();
}

onMounted(() => {
  loadPermissionDetail();
});
</script>

<template>
  <div class="permission-form">
    <NSpin :show="loading">
      <NCard :title="isEdit ? '编辑权限' : '新增权限'">
        <NForm
          ref="formRef"
          :model="formValue"
          :rules="formRules"
          label-placement="left"
          label-width="100px"
          require-mark-placement="right-hanging"
        >
          <NFormItem label="权限名称" path="name">
            <NInput
              v-model:value="formValue.name"
              placeholder="请输入权限名称，如：查看用户列表"
              @update:value="autoGenerateCode"
            />
          </NFormItem>
          
          <NFormItem label="权限代码" path="code">
            <NInput
              v-model:value="formValue.code"
              placeholder="请输入权限代码，如：user:read:list"
              :disabled="isEdit"
            />
          </NFormItem>
          
          <NFormItem label="所属模块" path="module">
            <NSelect
              v-model:value="formValue.module"
              :options="moduleOptions"
              placeholder="请选择所属模块"
              @update:value="autoGenerateCode"
            />
          </NFormItem>
          
          <NFormItem label="操作类型" path="action">
            <NSelect
              v-model:value="formValue.action"
              :options="actionOptions"
              placeholder="请选择操作类型"
              clearable
              @update:value="autoGenerateCode"
            />
          </NFormItem>
          
          <NFormItem label="描述" path="description">
            <NInput
              v-model:value="formValue.description"
              type="textarea"
              placeholder="请输入权限描述"
              :autosize="{ minRows: 3, maxRows: 6 }"
            />
          </NFormItem>
        </NForm>
        
        <template #footer>
          <NSpace justify="end">
            <NButton @click="handleCancel">取消</NButton>
            <NButton type="primary" :loading="submitting" @click="handleSubmit">
              {{ isEdit ? '更新' : '创建' }}
            </NButton>
          </NSpace>
        </template>
      </NCard>
    </NSpin>
  </div>
</template>

<style scoped>
.permission-form {
  padding: 20px;
  max-width: 800px;
}
</style>
