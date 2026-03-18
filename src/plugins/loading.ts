// @unocss-include
import { getColorPalette, getRgb } from '@sa/color';
import { DARK_CLASS } from '@/constants/app';
import { localStg } from '@/utils/storage';
import { toggleHtmlClass } from '@/utils/common';
import { $t } from '@/locales';

export function setupLoading() {
  const themeColor = localStg.get('themeColor') || '#646cff';
  const darkMode = localStg.get('darkMode') || false;
  const palette = getColorPalette(themeColor);

  const { r, g, b } = getRgb(themeColor);

  const primaryColor = `--primary-color: ${r} ${g} ${b}`;

  const svgCssVars = Array.from(palette.entries())
    .map(([key, value]) => `--logo-color-${key}: ${value}`)
    .join(';');

  const cssVars = `${primaryColor}; ${svgCssVars}`;

  if (darkMode) {
    toggleHtmlClass(DARK_CLASS).add();
  }

  const loadingClasses = [
    'left-0 top-0',
    'left-0 bottom-0 animate-delay-500',
    'right-0 top-0 animate-delay-1000',
    'right-0 bottom-0 animate-delay-1500'
  ];

  const dot = loadingClasses
    .map(item => {
      return `<div class="absolute w-16px h-16px bg-primary rounded-8px animate-pulse ${item}"></div>`;
    })
    .join('\n');

  const loading = `
<div class="fixed-center flex-col bg-layout" style="${cssVars}">
  <div class="w-128px h-128px">
    ${getLogoSvg()}
  </div>
  <div class="w-56px h-56px my-36px">
    <div class="relative h-full animate-spin">
      ${dot}
    </div>
  </div>
  <h2 class="text-28px font-500 text-primary">${$t('system.title')}</h2>
</div>`;

  const app = document.getElementById('app');

  if (app) {
    app.innerHTML = loading;
  }
}

function getLogoSvg() {
  const logoSvg = `<svg
        width="100%"
        height="100%"
        version="1.1"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- 背景圆 -->
        <circle cx="32" cy="32" r="30" fill="#0B0E14" stroke="#8B5CF6" stroke-width="2"/>
        <!-- 章鱼头部 -->
        <circle cx="32" cy="24" r="14" stroke="#8B5CF6" stroke-width="2.5" fill="rgba(139,92,246,0.12)"/>
        <!-- 触手 -->
        <path d="M18 34 Q14 42 16 50" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M22 36 Q18 44 20 52" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M26 38 Q24 46 26 54" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M32 38 Q32 48 32 56" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M38 38 Q40 46 38 54" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M42 36 Q46 44 44 52" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M46 34 Q50 42 48 50" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M24 32 Q20 38 22 46" stroke="#8B5CF6" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <!-- 眼睛 -->
        <circle cx="27" cy="22" r="3" fill="#8B5CF6"/>
        <circle cx="37" cy="22" r="3" fill="#8B5CF6"/>
        <!-- 高光 -->
        <circle cx="28" cy="21" r="1" fill="#FFFFFF"/>
        <circle cx="38" cy="21" r="1" fill="#FFFFFF"/>
        <!-- 装饰点 -->
        <circle cx="16" cy="48" r="2" fill="#F59E0B"/>
        <circle cx="48" cy="48" r="2" fill="#10B981"/>
        <circle cx="32" cy="58" r="2" fill="#3B82F6"/>
      </svg>
  `;

  return logoSvg;
}
