# 大麦抢票模拟器 · 手速训练

100% 还原大麦 App 抢票体验的网页训练工具，支持模拟支付宝/微信人脸识别支付，练习手速，查看订单创建时间。

## ✨ 功能

- 🎫 **演出详情页**：海报、演出者头像、场次选择、票档选择
- ⚡ **倒计时抢票**：毫秒级高精度倒计时，归零瞬间记录反应耗时
- 🎭 **排队模拟**：随机排队延迟，70% 成功率
- 😀 **人脸识别支付**：支付宝/微信支付弹窗，人脸扫描动画
- 📋 **订单管理**：订单列表、创建时间戳、订单详情时间线
- 📊 **手速统计**：反应耗时分布、成功率、手速等级

## 🛠 技术栈

- React 18 + TypeScript
- Vite 6
- TailwindCSS 3
- Zustand（状态管理）
- React Router 6（HashRouter）
- LocalStorage（数据持久化，无后端）

## 🚀 本地开发

```bash
pnpm install
pnpm run dev
```

## 📦 部署到 GitHub Pages

### 方法一：自动部署（推荐）

1. 在 GitHub 创建新仓库
2. 推送代码到仓库：
   ```bash
   git remote add origin https://github.com/<用户名>/<仓库名>.git
   git push -u origin main
   ```
3. 进入仓库 **Settings → Pages**
4. **Source** 选择 **GitHub Actions**
5. 推送代码后，GitHub Actions 会自动构建并部署
6. 部署完成后访问 `https://<用户名>.github.io/<仓库名>/`

### 方法二：手动部署

```bash
pnpm run build
# 将 dist/ 目录内容部署到任意静态托管服务
```

## 📁 项目结构

```
src/
├── components/      # 组件（支付弹窗、海报、订单卡片等）
├── pages/           # 页面（首页、演出详情、订单、统计）
├── store/           # Zustand 状态管理
├── hooks/           # 自定义 Hooks（倒计时引擎）
├── data/            # 模拟演出数据
├── utils/           # 工具函数
└── types/           # TypeScript 类型定义
```

## 📝 说明

本项目为纯前端模拟器，不产生真实交易，所有数据存储在浏览器 LocalStorage 中。
