/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 大麦品牌色
        damai: {
          DEFAULT: "#FF2E2E",
          50: "#FFF1F1",
          100: "#FFDEDE",
          200: "#FFBFBF",
          300: "#FF9494",
          400: "#FF5757",
          500: "#FF2E2E",
          600: "#E63E3E",
          700: "#C92E2E",
          800: "#A52626",
          900: "#872222",
        },
        // 支付宝蓝
        alipay: {
          DEFAULT: "#1677FF",
          light: "#E8F1FF",
          dark: "#0950B5",
        },
        // 微信绿
        wechat: {
          DEFAULT: "#07C160",
          light: "#E7F8EE",
          dark: "#069654",
        },
        // 大麦中性色（浅色主题）
        ink: {
          900: "#18181A", // 主文字
          700: "#303133", // 正文
          500: "#626366", // 次要文字
          400: "#949599", // 辅助文字
          300: "#C9C9CC", // 占位
        },
        // 浅色背景系（沿用 stage 命名以兼容旧引用）
        stage: {
          950: "#FFFFFF", // 卡片白
          900: "#F2F3F5", // 页面背景
          800: "#FFFFFF", // 卡片
          700: "#FFFFFF", // 卡片
          600: "#F7F8FA", // 悬停/禁用
          500: "#E4E4E6", // 分割线
          400: "#949599", // 辅助文字
          300: "#E4E4E6",
        },
        gold: "#FF8A00",
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
        display: ['"Oswald"', '"Noto Sans SC"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      animation: {
        "pulse-red": "pulse-red 1.2s ease-in-out infinite",
        "countdown-tick": "countdown-tick 1s ease-in-out infinite",
        "breath": "breath 2s ease-in-out infinite",
        "shake": "shake 0.4s ease-in-out",
        "pop-in": "pop-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "slide-up": "slide-up 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
        "fade-in": "fade-in 0.25s ease-out",
        "spin-slow": "spin 1.5s linear infinite",
        "success-burst": "success-burst 0.6s ease-out",
        "scan-line": "scan-line 2s linear infinite",
      },
      keyframes: {
        "pulse-red": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(255, 46, 46, 0.7)" },
          "50%": { boxShadow: "0 0 0 16px rgba(255, 46, 46, 0)" },
        },
        "countdown-tick": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.15)" },
        },
        "breath": {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.03)", opacity: "0.92" },
        },
        "shake": {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-8px)" },
          "75%": { transform: "translateX(8px)" },
        },
        "pop-in": {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "success-burst": {
          "0%": { transform: "scale(0)", opacity: "1" },
          "100%": { transform: "scale(2.5)", opacity: "0" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
    },
  },
  plugins: [],
};
