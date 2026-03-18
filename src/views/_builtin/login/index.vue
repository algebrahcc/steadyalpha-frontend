<script setup lang="ts">
import { useThemeStore } from '@/store/modules/theme';
import PwdLogin from './modules/pwd-login.vue';

const themeStore = useThemeStore();
</script>

<template>
  <div class="login-page">
    <!-- 深海背景动画层 -->
    <div class="bg-layer">
      <div class="grid-lines" />
      <div class="glow glow-1" />
      <div class="glow glow-2" />
      <div class="particles">
        <span v-for="i in 20" :key="i" class="particle" :style="{ '--i': i }" />
      </div>
    </div>

    <!-- 登录卡片 -->
    <div class="login-card">
      <!-- Logo 区域 -->
      <div class="brand">
        <div class="logo-wrap">
          <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="logo-svg">
            <!-- 章鱼头部（几何线条） -->
            <circle cx="32" cy="24" r="14" stroke="#8B5CF6" stroke-width="2" fill="rgba(139,92,246,0.08)" />
            <!-- 触手 -->
            <path d="M18 34 Q14 42 16 50" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <path d="M22 37 Q20 46 23 52" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <path d="M27 39 Q27 48 30 53" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <path d="M32 40 Q33 49 36 53" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <path d="M37 39 Q40 47 43 51" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <path d="M42 37 Q46 44 47 50" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <path d="M46 34 Q50 40 50 48" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <path d="M48 34 Q54 38 56 44" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none" />
            <!-- 眼睛 -->
            <circle cx="27" cy="22" r="3" fill="#8B5CF6" />
            <circle cx="37" cy="22" r="3" fill="#8B5CF6" />
            <circle cx="28" cy="21" r="1" fill="#0B0E14" />
            <circle cx="38" cy="21" r="1" fill="#0B0E14" />
            <!-- 装饰点 -->
            <circle cx="32" cy="16" r="1.5" fill="#F59E0B" opacity="0.8" />
            <circle cx="26" cy="14" r="1" fill="#10B981" opacity="0.7" />
            <circle cx="38" cy="14" r="1" fill="#3B82F6" opacity="0.7" />
          </svg>
        </div>
        <div class="brand-text">
          <h1 class="brand-name">OctoQuant</h1>
          <p class="brand-sub">章鱼 · 可转债智能分析</p>
        </div>
      </div>

      <!-- 登录表单区 -->
      <div class="form-section">
        <div class="theme-toggle" @click="themeStore.toggleThemeScheme">
          <div class="i-ph:sun-dim" v-if="themeStore.darkMode" />
          <div class="i-ph:moon" v-else />
        </div>
        <PwdLogin />
      </div>

      <!-- 底部版权 -->
      <p class="footer-text">© 2025 OctoQuant · 量化投资有风险，请谨慎决策</p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0B0E14;
  overflow: hidden;
  font-family: 'Inter', 'PingFang SC', sans-serif;
}

/* 背景层 */
.bg-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.grid-lines {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(139, 92, 246, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(139, 92, 246, 0.04) 1px, transparent 1px);
  background-size: 48px 48px;
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
}

.glow-1 {
  width: 500px;
  height: 500px;
  background: #8B5CF6;
  top: -150px;
  left: -100px;
  animation: drift 12s ease-in-out infinite alternate;
}

.glow-2 {
  width: 400px;
  height: 400px;
  background: #3B82F6;
  bottom: -100px;
  right: -80px;
  animation: drift 15s ease-in-out infinite alternate-reverse;
}

@keyframes drift {
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(30px, 20px) scale(1.1); }
}

/* 浮粒子 */
.particles { position: absolute; inset: 0; }

.particle {
  position: absolute;
  display: block;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: rgba(139, 92, 246, 0.6);
  left: calc(var(--i) * 5%);
  top: calc(var(--i) * 4.5% + 10%);
  animation: float calc(6s + var(--i) * 0.3s) ease-in-out infinite alternate;
}

@keyframes float {
  from { transform: translateY(0px); opacity: 0.3; }
  to { transform: translateY(-20px); opacity: 0.9; }
}

/* 登录卡片 */
.login-card {
  position: relative;
  z-index: 10;
  width: 420px;
  background: rgba(15, 17, 23, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(139, 92, 246, 0.2);
  border-radius: 20px;
  padding: 40px;
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.04),
    0 24px 64px rgba(0, 0, 0, 0.6),
    0 0 40px rgba(139, 92, 246, 0.08);
}

/* Logo 区域 */
.brand {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 36px;
}

.logo-wrap {
  width: 56px;
  height: 56px;
  background: rgba(139, 92, 246, 0.1);
  border: 1px solid rgba(139, 92, 246, 0.3);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-svg {
  width: 40px;
  height: 40px;
}

.brand-name {
  font-size: 26px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.02em;
  margin: 0;
  line-height: 1.2;
}

.brand-sub {
  font-size: 12px;
  color: rgba(139, 92, 246, 0.8);
  margin: 2px 0 0;
  letter-spacing: 0.05em;
}

/* 表单区 */
.form-section {
  position: relative;
}

.theme-toggle {
  position: absolute;
  top: -8px;
  right: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: rgba(210, 215, 225, 0.5);
  font-size: 18px;
  border-radius: 8px;
  transition: all 0.2s;
}

.theme-toggle:hover {
  color: #8B5CF6;
  background: rgba(139, 92, 246, 0.1);
}

/* 底部 */
.footer-text {
  margin-top: 28px;
  text-align: center;
  font-size: 11px;
  color: rgba(210, 215, 225, 0.25);
  letter-spacing: 0.03em;
}

/* 亮色模式适配 */
:global(.light) .login-page {
  background: #f0f2f8;
}

:global(.light) .login-card {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(139, 92, 246, 0.15);
  box-shadow:
    0 0 0 1px rgba(0,0,0,0.04),
    0 24px 64px rgba(0, 0, 0, 0.1),
    0 0 40px rgba(139, 92, 246, 0.05);
}

:global(.light) .brand-name {
  color: #1a1a2e;
}

:global(.light) .grid-lines {
  opacity: 0.4;
}
</style>
