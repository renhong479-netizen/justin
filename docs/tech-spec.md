# 技术规范

## 技术栈

| 层面 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | React | 18.3.1 | UI 组件渲染 |
| 类型系统 | TypeScript | 5.6.3 | 静态类型检查 |
| 构建工具 | Vite | 6.0.3 | 开发服务器 + 生产构建 |
| 样式 | Tailwind CSS | 3.4.16 | 原子化 CSS |
| 状态管理 | Zustand | 5.0.0 | 全局流水线状态 |
| 后端（生产） | Express | 4.21.1 | API 代理 + 静态文件服务 |
| 运行时 | Node.js | ≥18.0 | JavaScript 运行时 |

---

## 项目结构

```
c:/Users/27271/Desktop/工作流/
├── index.html                  # HTML 入口
├── package.json                # 依赖与脚本
├── vite.config.ts              # Vite 配置，注册 apiPlugin
├── vite-api-plugin.ts          # ⚠️ 核心文件：Vite 中间件代理 API
├── server.js                   # 生产环境 Express 服务器
├── tsconfig.json               # TypeScript 配置
├── tsconfig.node.json          # Node 端 TypeScript 配置
├── tailwind.config.js          # Tailwind 颜色/动画扩展
├── postcss.config.js           # PostCSS 配置
├── start.bat                   # ⚠️ 一键启动脚本（Windows）
├── start.ps1                   # PowerShell 备用启动脚本
├── .env                        # API Key 配置（不入 Git）
├── .env.example                # .env 模板
├── docs/                       # 项目文档
│   ├── requirements.md         # 需求文档
│   ├── tech-spec.md            # 本文件：技术规范
│   ├── design-spec.md          # 设计规范
│   └── execution-plan.md       # 执行步骤
├── dev-log/                    # 开发日志
│   └── template.md
├── public/                     # 静态资源
├── dist/                       # 生产构建输出
└── src/
    ├── main.tsx                # React 入口
    ├── App.tsx                 # 根组件：Header + 步骤渲染 + Footer
    ├── index.css               # Tailwind 指令 + 全局样式 + 字体
    ├── types/
    │   └── index.ts            # 全部 TypeScript 类型定义
    ├── store/
    │   └── appStore.ts         # Zustand 全局状态（流水线状态 + 操作）
    ├── services/
    │   └── api.ts              # API 调用封装 + 工具函数
    └── components/
        ├── layout/
        │   └── Header.tsx      # 顶栏（Logo + 流水线进度条）
        ├── pipeline/
        │   ├── ThemeInput.tsx   # Step 1: 产品主题输入表单
        │   ├── CopyGenerator.tsx # Step 2: 文案展示 + 编辑
        │   ├── ImageGenerator.tsx # Step 3: 图片生成进度
        │   ├── ImageGallery.tsx  # Step 4: 图片画廊 + 下载
        │   └── PipelineProgress.tsx # 顶部 4 步进度条
        └── shared/
            ├── Button.tsx       # 通用按钮（4 变体 × 3 尺寸 + 加载态）
            └── Card.tsx         # 通用卡片（可选悬停效果）
```

---

## 架构设计

### 系统架构

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│   浏览器     │────▶│  Vite Dev Server  │────▶│ DeepSeek API │
│  React App  │     │  (vite-api-plugin) │     │ /chat/      │
│  :5173      │◀────│  :5173            │◀────│ completions │
└─────────────┘     └──────────────────┘     └─────────────┘
                           │
                           │
                    ┌──────▼──────────┐
                    │ 火山引擎 Ark API │
                    │ /images/        │
                    │ generations     │
                    └────────────────┘
```

- **开发环境**: Vite Dev Server 通过 `vite-api-plugin.ts` 内置 API 代理中间件，无需独立后端进程
- **生产环境**: `server.js` (Express) 同时提供 API 代理和静态文件服务

### 数据流

```
用户输入产品信息 (ThemeInput)
        │
        ▼
ProductTheme 对象
        │
        ▼
POST /api/deepseek/copy  ────▶ DeepSeek API  ────▶ GeneratedCopy
        │
        ▼
用户确认/编辑文案 (CopyGenerator)
        │
        ▼
POST /api/seedream/image ────▶ 即梦 Seedream ────▶ GeneratedImage[]
  (逐张调用，n 次)                                       │
        │                                                ▼
        └──────────────────────────────▶ ImageGallery (预览+下载)
```

### 状态管理 (Zustand)

全局状态存储在 `useAppStore` 中，单一 Store 包含：

```typescript
interface PipelineState {
  currentStep: 'theme' | 'copy' | 'generate' | 'gallery'
  theme: ProductTheme | null        // Step 1 产出
  copy: GeneratedCopy | null        // Step 2 产出
  images: GeneratedImage[]          // Step 3 产出
  isCopyLoading: boolean
  isImageLoading: boolean
  error: string | null
  copyStatus: string                // 文案生成进度文本
  imageStatus: string               // 图片生成进度文本
}
```

- **状态变更规则**: 步骤只能前进不能跨越未完成步骤，已完成的步骤可回退
- **reset()**: 清空所有状态回到 Step 1

---

## API 设计

### 1. DeepSeek 文案生成

**端点**: `POST /api/deepseek/copy`

**请求体**:
```json
{
  "productName": "护手霜",
  "sellingPoints": "深层滋润、持久保湿",
  "targetAudience": "25-35岁都市白领女性",
  "style": "minimal",
  "extraNotes": "色调偏暖"
}
```

**响应体**:
```json
{
  "headline": "冬天包里必备の神仙护手霜",
  "subheadline": "一抹化水，3秒吸收不粘腻",
  "sellingPoints": ["深层滋润", "持久保湿", "天然成分"],
  "bodyText": "正文内容...",
  "imagePrompts": [
    {
      "prompt": "护手霜产品放在白色丝绸上，柔和的侧光从左侧窗户射入...",
      "style": "清新自然",
      "composition": "产品居中，俯拍视角"
    }
  ]
}
```

**API 参数**:
| 参数 | 值 |
|------|-----|
| Model | `deepseek-chat` |
| Temperature | 0.8 |
| Max Tokens | 4096 |

**错误处理**: JSON 解析容错（去除 markdown 代码块标记、正则提取 JSON）

### 2. Seedream 图片生成

**端点**: `POST /api/seedream/image`

**请求体**:
```json
{
  "prompt": "中文图片生成提示词...",
  "size": "1:1",
  "n": 1,
  "watermark": false
}
```

**响应体**:
```json
{
  "model": "doubao-seedream-5-0-260128",
  "data": [
    {
      "url": "https://ark-acg-cn-beijing.tos-cn-beijing.volces.com/...",
      "size": "2048x2048"
    }
  ],
  "usage": {
    "generated_images": 1,
    "output_tokens": 16384,
    "total_tokens": 16384
  }
}
```

**API 参数**:
| 参数 | 值 |
|------|-----|
| Model | `doubao-seedream-5-0-260128` (即梦 Seedream 5.0 Lite) |
| Endpoint | `https://ark.cn-beijing.volces.com/api/v3/images/generations` |
| Response Format | `url` (24 小时有效直链) |

**尺寸映射**:
| 前端标识 | API 参数 | 用途 |
|----------|----------|------|
| `1:1` | `2048x2048` | 主图/封面 |
| `3:4` | `1728x2304` | 详情页 |
| `9:16` | `1440x2560` | 短视频封面 |
| `16:9` | `2560x1440` | Banner |

> ⚠️ **像素下限**: Seedream 5.0 Lite 要求图片面积 ≥ 3,686,400 像素（约 1920×1920）

---

## 核心类型定义

参考 [src/types/index.ts](../src/types/index.ts)

| 类型 | 用途 |
|------|------|
| `ProductTheme` | 产品主题输入（7 个字段） |
| `GeneratedCopy` | AI 生成的文案（5 个字段） |
| `ImagePrompt` | 单条生图提示词（4 个字段） |
| `GeneratedImage` | 生成图片结果（6 个字段） |
| `PipelineStep` | 流水线步骤联合类型 |
| `PipelineState` | 全局状态 |
| `PipelineActions` | 状态操作方法 |

---

## 环境变量

| 变量 | 必需 | 说明 | 获取地址 |
|------|------|------|----------|
| `DEEPSEEK_API_KEY` | ✅ | DeepSeek API Key | https://platform.deepseek.com/api_keys |
| `VOLCENGINE_API_KEY` | ✅ | 火山引擎 Ark API Key | https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey |
| `PORT` | ❌ | 生产环境端口，默认 3001 | - |

> 🔒 **安全**: `.env` 文件仅服务端读取（`vite-api-plugin.ts` / `server.js`），不经过 Vite 构建打包

---

## Scripts

| 命令 | 用途 | 场景 |
|------|------|------|
| `npm run dev` | Vite 开发服务器 (端口 5173) | 日常开发 |
| `npm run build` | TypeScript 检查 + Vite 构建 → `dist/` | 部署前 |
| `npm run preview` | 预览生产构建 | 构建验证 |
| `npm run server` | Express 生产服务器 (端口 3001) | 生产部署 |
| `npm run start` | 同上 | 生产部署 |
