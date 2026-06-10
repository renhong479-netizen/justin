# 执行步骤

## 项目开发计划

项目采用 4 阶段渐进式开发，每阶段有明确的任务清单和验证标准。

---

## Phase 0: 需求确认 ✅ (已完成)

**目标**: 确认项目方向和技术选型
- ✅ 确定项目定位：AI 电商图生成器
- ✅ 确定技术栈：React + TypeScript + Vite + Tailwind + Zustand
- ✅ 确定 AI 服务：DeepSeek (文案) + 即梦 Seedream (图片)
- ✅ 确定 UI 形态：纯表单式流水线，非 React Flow 节点编辑器

---

## Phase 1: 项目脚手架 ✅ (已完成)

**目标**: 项目能跑起来，基础结构就位

### 任务清单

| # | 任务 | 文件 | 状态 |
|---|------|------|------|
| 1.1 | 初始化 Vite + React + TS 项目 | `package.json`, `vite.config.ts`, `tsconfig.json` | ✅ |
| 1.2 | 配置 Tailwind 暗色主题 | `tailwind.config.js`, `postcss.config.js` | ✅ |
| 1.3 | 创建 HTML 入口 | `index.html` | ✅ |
| 1.4 | 创建 React 入口 + 全局样式 | `src/main.tsx`, `src/index.css` | ✅ |
| 1.5 | 搭建 Vite API 代理插件 | `vite-api-plugin.ts` | ✅ |
| 1.6 | 创建一键启动脚本 | `start.bat`, `start.ps1` | ✅ |
| 1.7 | 设置环境变量模板 | `.env.example` | ✅ |

### 验证标准
- ✅ `npm run dev` 启动成功
- ✅ 浏览器打开 `http://localhost:5173` 无报错
- ✅ `start.bat` 双击正常启动（不闪退）
- ✅ 暗色主题渲染正确

---

## Phase 2: 后端 API 代理 ✅ (已完成)

**目标**: DeepSeek 和 Seedream API 代理正常工作

### 任务清单

| # | 任务 | 文件 | 状态 |
|---|------|------|------|
| 2.1 | 实现 DeepSeek 文案生成接口 | `vite-api-plugin.ts` → `/api/deepseek/copy` | ✅ |
| 2.2 | 实现 Seedream 图片生成接口 | `vite-api-plugin.ts` → `/api/seedream/image` | ✅ |
| 2.3 | 创建生产环境 Express 服务器 | `server.js` | ✅ |
| 2.4 | 配置 CORS + JSON 解析 | `server.js` | ✅ |
| 2.5 | 测试 DeepSeek API 连通性 | - | ✅ |
| 2.6 | 测试 Seedream API 连通性 | - | ✅ |
| 2.7 | 确认 Seedream 5.0 Lite 模型已开通 | - | ✅ |

### 验证标准
- ✅ DeepSeek API 返回有效文案 JSON
- ✅ Seedream API 返回有效图片 URL
- ✅ API Key 仅存在于 `.env` 文件和服务端代码
- ✅ 前端不包含任何 API Key

---

## Phase 3: 前端组件 ✅ (已完成)

**目标**: 完整的 4 步流水线 UI

### 任务清单

| # | 任务 | 文件 | 状态 |
|---|------|------|------|
| 3.1 | 定义 TypeScript 类型 | `src/types/index.ts` | ✅ |
| 3.2 | 创建 Zustand Store | `src/store/appStore.ts` | ✅ |
| 3.3 | 封装 API 服务层 | `src/services/api.ts` | ✅ |
| 3.4 | 创建通用组件 | `src/components/shared/Button.tsx`, `Card.tsx` | ✅ |
| 3.5 | 创建流水线进度条 | `src/components/pipeline/PipelineProgress.tsx` | ✅ |
| 3.6 | 创建产品主题输入组件 | `src/components/pipeline/ThemeInput.tsx` | ✅ |
| 3.7 | 创建文案展示编辑组件 | `src/components/pipeline/CopyGenerator.tsx` | ✅ |
| 3.8 | 创建图片生成进度组件 | `src/components/pipeline/ImageGenerator.tsx` | ✅ |
| 3.9 | 创建图片画廊下载组件 | `src/components/pipeline/ImageGallery.tsx` | ✅ |
| 3.10 | 搭建 App 主框架 | `src/App.tsx`, `Header.tsx` | ✅ |

### 验证标准
- ✅ TypeScript 编译零错误
- ✅ Vite 构建成功（168KB JS + 19KB CSS）
- ✅ 4 步流程 UI 完整可交互
- ✅ 表单验证正常
- ✅ 加载状态/错误状态/空状态均覆盖

---

## Phase 4: 联调打磨 ✅ (已完成)

**目标**: 前后端联调通过，全流程可用，异常处理完善

### 任务清单

| # | 任务 | 状态 |
|---|------|------|
| 4.1 | 全流程端到端测试（输入 → 文案 → 图片 → 下载） | ✅ |
| 4.2 | 异常处理测试（网络中断、API 报错、空返回） | ✅ |
| 4.3 | 动画精调（过渡自然、无卡顿） | ✅ |
| 4.4 | 修复 Seedream 模型版本问题（4.5 → 5.0 Lite） | ✅ |
| 4.5 | 更新 server.js 模型配置与 vite-api-plugin 保持一致 | ✅ |
| 4.6 | 创建项目文档 | ✅ |

### 验证标准
- ✅ 从输入产品到下载图片的完整流程可跑通
- ✅ API 报错时有友好的错误提示和重试/返回按钮
- ✅ 所有动画流畅无闪烁
- ✅ `start.bat` 一键启动可用
- ✅ 文档齐全

---

## 当前状态: Phase 4 完成 ✅

项目已达到 v2.0.0 生产可用状态。

### 下一阶段 (v2.1) 规划

| 优先级 | 任务 |
|--------|------|
| P1 | 文案/图片历史记录（localStorage 存储最近 10 次） |
| P1 | 图片重试生成（单张失败可独立重试） |
| P2 | 多套文案风格模板（小红书/知乎/朋友圈/淘宝） |
| P2 | 批量产品处理（CSV 导入） |
| P3 | 图片后处理（裁剪、滤镜、水印位置） |

---

## 开发日志索引

| 日期 | 文件 | 内容 |
|------|------|------|
| 2026-06-09 | `dev-log/2026-06-09.md` | 项目重构：从 React Flow → 流水线，搭建基础 |
| 2026-06-10 | `dev-log/2026-06-10.md` | Seedream 5.0 Lite 配置，项目文档创建 |

---

## 常见问题

### Q: start.bat 双击闪退？
- 检查 Node.js 已安装且 PATH 正确
- 检查 `.env` 文件存在且包含有效的 API Key
- 用记事本打开 start.bat → 另存为 → 编码选择 ANSI 或 UTF-8 with BOM

### Q: 图片生成失败？
- 确认在火山引擎控制台已开通 "即梦 Seedream 5.0 Lite" 模型
- 确认 `.env` 中 `VOLCENGINE_API_KEY` 正确
- 检查火山引擎账号余额是否充足

### Q: 文案生成的 JSON 格式错误？
- DeepSeek 偶尔返回非标准格式，代码已做容错处理
- 如果持续失败，在"补充说明"中添加："请严格返回 JSON 格式"
