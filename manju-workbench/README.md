# 漫剧制作人工作台 (Manju Workbench)

一个面向 AI 辅助漫剧制作的本地化管理工具，帮助创作者管理项目、分镜脚本、角色/场景库、提示词模板和特效参考。

## 功能概览

### 项目管理
- **项目列表**：卡片网格展示，支持状态筛选（策划中/制作中/后期/完成）、名称搜索、新建和删除
- **项目详情**：多 Tab 页面
  - **基本信息**：项目名称、封面、状态、目标时长、简介，支持编辑
  - **分镜脚本**：左右分栏布局，左侧分镜列表 + 右侧 Markdown 渲染，支持新增/删除/排序
  - **角色库**：卡片网格展示角色，点击查看 README.md 详情
  - **场景库**：卡片网格展示场景，点击查看 README.md 详情
  - **提示词记录**：按分镜展示实际使用的提示词，支持复制和评分
  - **特效参考**：项目关联的特效参考卡片
  - **素材产出**：按分镜分组汇总素材产出记录

### 全局知识库
- **提示词模板库**：表格展示，支持分类（人物/场景/特效/画质增强）和工具筛选，CRUD + 复制
- **特效参考库**：卡片网格展示，分类筛选，支持 prompt 复制，CRUD
- **制作笔记**：左右分栏（笔记列表 + Markdown 渲染），支持新增/编辑/删除

### 路由与页面
- 404 页面处理
- 全局前置守卫自动设置页面标题
- 响应式布局（桌面/平板/手机）

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue | 2.7.x | 前端框架 |
| Vue Router | 3.6.x | 路由管理 |
| Element UI | 2.15.x | UI 组件库 |
| marked | 4.3.x | Markdown 渲染 |
| highlight.js | 11.9.x | 代码语法高亮 |
| axios | 1.6.x | HTTP 请求 |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run serve

# 访问 http://localhost:8080
```

## 项目结构

```
manju-workbench/
├── public/                       # 静态资源（示例数据）
│   ├── projects/                 # 项目数据
│   │   ├── index.json            # 项目列表索引
│   │   ├── 星辰变-序章/           # 单个项目文件夹
│   │   │   ├── project.json      # 项目基本信息
│   │   │   ├── 分镜/              # 分镜脚本 .md 文件
│   │   │   │   ├── 001-开篇.md
│   │   │   │   └── 002-相遇.md
│   │   │   ├── 角色库/            # 角色数据
│   │   │   │   ├── 秦羽/
│   │   │   │   │   └── README.md  # 角色设定文档
│   │   │   │   └── ...
│   │   │   └── 场景库/            # 场景数据
│   │   │       └── 星辰阁/
│   │   │           └── README.md  # 场景设定文档
│   │   └── 剑来-序章/            # 另一个示例项目
│   └── knowledge/                # 全局知识库
│       ├── prompts.json           # 提示词模板
│       ├── effects.json           # 特效参考
│       └── notes/                 # 制作笔记
│           ├── index.json
│           └── *.md
├── src/
│   ├── api/                      # 数据加载 API 模块
│   │   ├── project.js            # 项目数据加载
│   │   ├── markdown.js           # Markdown 文件加载
│   │   └── knowledge.js          # 知识库数据加载
│   ├── assets/
│   │   └── global.css            # 全局样式（CSS 变量 + 响应式）
│   ├── components/
│   │   ├── Layout.vue            # 布局组件（侧边栏 + 顶栏 + 内容区）
│   │   └── MarkdownViewer.vue    # Markdown 渲染组件
│   ├── router/
│   │   └── index.js              # 路由配置
│   ├── utils/
│   │   └── markdown.js           # Markdown 工具函数
│   ├── views/
│   │   ├── projects/
│   │   │   ├── ProjectList.vue   # 项目列表页
│   │   │   └── ProjectDetail.vue # 项目详情页（含 7 个 Tab）
│   │   ├── knowledge/
│   │   │   ├── PromptTemplates.vue  # 提示词模板库
│   │   │   ├── EffectReference.vue  # 特效参考库
│   │   │   └── Notes.vue           # 制作笔记
│   │   └── NotFound.vue          # 404 页面
│   ├── App.vue
│   └── main.js
├── package.json
└── vue.config.js
```

## 数据格式说明

### 项目索引 (`public/projects/index.json`)

```json
[
  {
    "id": "星辰变-序章",
    "name": "星辰变·序章",
    "status": "制作中",
    "cover": "cover.jpg",
    "targetDuration": 180,
    "description": "项目简介",
    "updatedAt": "2025-06-01"
  }
]
```

### 项目详情 (`project.json`)

```json
{
  "id": "星辰变-序章",
  "name": "星辰变·序章",
  "status": "制作中",
  "cover": "cover.jpg",
  "targetDuration": 180,
  "description": "项目简介",
  "shots": [
    {
      "id": "001",
      "name": "开篇",
      "status": "完成",
      "duration": 15,
      "file": "分镜/001-开篇.md"
    }
  ],
  "characters": [
    { "id": "qinyu", "name": "秦羽", "folder": "角色库/秦羽" }
  ],
  "scenes": [
    { "id": "xingchen-ge", "name": "星辰阁", "folder": "场景库/星辰阁" }
  ],
  "prompts": [...],
  "effects": [...],
  "assets": [...]
}
```

### 分镜 Markdown 文件

分镜脚本以 `.md` 文件存储，使用 Markdown 格式编写镜头描述、对白、提示词等信息，由 `MarkdownViewer` 组件渲染展示。

### 知识库数据

- `prompts.json`：提示词模板数组，每个模板包含 `id`, `category`, `tool`, `content`, `tags`, `rating`
- `effects.json`：特效参考数组，每个特效包含 `id`, `name`, `category`, `description`, `prompt`, `referenceImage`
- `notes/index.json`：笔记列表索引，包含笔记标题和文件路径

## 样式系统

项目使用 CSS 变量体系统一管理配色、字体和间距，定义在 `src/assets/global.css`：

- `--color-primary`: 主题色 #409EFF
- `--bg-page` / `--bg-card` / `--bg-sidebar`: 背景色
- `--text-primary` / `--text-regular` / `--text-secondary` / `--text-placeholder`: 文字色阶
- `--spacing-xs` ~ `--spacing-xl`: 间距系统
- `--font-size-xs` ~ `--font-size-xl`: 字号系统

响应式断点：
- **≤1024px**（平板）：侧边栏缩窄
- **≤768px**（手机）：侧边栏隐藏、卡片单列、左右分栏改上下
- **≥1600px**（超宽屏）：内容居中限制最大宽度
