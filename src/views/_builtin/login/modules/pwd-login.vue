<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/store/modules/auth';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { $t } from '@/locales';

defineOptions({ name: 'PwdLogin' });

const authStore = useAuthStore();
const { formRef, validate } = useNaiveForm();

interface FormModel {
  userName: string;
  password: string;
}

const model: FormModel = reactive({
  userName: 'admin',
  password: '123456'
});

const rules = computed<Record<keyof FormModel, App.Global.FormRule[]>>(() => {
  const { formRules } = useFormRules();
  return {
    userName: formRules.userName,
    password: formRules.pwd
  };
});

async function handleSubmit() {
  await validate();
  await authStore.login(model.userName, model.password);
}
</script>

<template>
  <NForm
    ref="formRef"
    :model="model"
    :rules="rules"
    size="large"
    :show-label="false"
    @keyup.enter="handleSubmit"
  >
    <NFormItem path="userName">
      <NInput
        v-model:value="model.userName"
        :placeholder="$t('page.login.common.userNamePlaceholder')"
        class="oq-input"
      />
    </NFormItem>
    <NFormItem path="password">
      <NInput
        v-model:value="model.password"
        type="password"
        show-password-on="click"
        :placeholder="$t('page.login.common.passwordPlaceholder')"
        class="oq-input"
      />
    </NFormItem>
    <NButton
      type="primary"
      size="large"
      block
      :loading="authStore.loginLoading"
      class="oq-btn mt-8px"
      @click="handleSubmit"
    >
      登录
    </NButton>
  </NForm>
</template>

<style scoped>
:deep(.oq-input .n-input__wrapper) {
  background: rgba(139, 92, 246, 0.06);
  border: 1px solid rgba(139, 92, 246, 0.2);
  border-radius: 10px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

:deep(.oq-input .n-input__wrapper:hover),
:deep(.oq-input.n-input--focus .n-input__wrapper) {
  border-color: rgba(139, 92, 246, 0.6);
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.12);
}

:deep(.oq-input .n-input__placeholder),
:deep(.oq-input .n-input__input-el) {
  font-size: 14px;
}

.oq-btn {
  border-radius: 10px !important;
  background: linear-gradient(135deg, #8B5CF6, #6D28D9) !important;
  border: none !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  letter-spacing: 0.05em;
  height: 46px !important;
  transition: opacity 0.2s, transform 0.1s !important;
}

.oq-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

.oq-btn:active {
  transform: translateY(0);
}
</style>
