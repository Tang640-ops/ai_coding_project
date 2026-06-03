# Design: 漫剧制作人工作台

## 技术选型

| 层级 | 技术 | 说明 |
|------|------|------|
| 框架 | Vue 2.6+ | 用户指定 |
| 路由 | Vue Router 3.x | SPA 页面路由 |
| UI 组件库 | Element UI | 表格、表单、Tab、导航等 |
| Markdown 渲染 | marked + highlight.js | 渲染 .md 文件 |
| 数据存储 | 本地 JSON 文件 | 放在 `public/projects/` 下 |
| HTTP 请求 | axios / fetch | 加载本地静态 JSON/MD 文件 |
| 构建 | Vue CLI / Webpack | 标准 Vue2 工程化 |

## 项目结构

```
manju-workbench/
├── public/
│   ├── projects/                    ← 项目数据目录
│   │   └── <项目名>/
│   │       ├── project.json         ← 项目元数据
│   │       ├── 封面.png
│   │       ├── 角色库/
│   │       │   └── <角色名>/
│   │       │       ├── README.md
│   │       │       └── *.png
│   │       ├── 场景库/
│   │       │   └── <场景名>/
│   │       │       ├── README.md
│   │       │       └── *.jpg
│   │       ├── 分镜/
│   │       │   ├── 分镜_01_xxx.md
│   │       │   └── ...
│   │       ├── 特效参考/
│   │       └── 素材产出/
│   └── knowledge/                   ← 全局知识库数据
│       ├── prompts.json             ← 提示词模板
│       ├── effects.json             ← 特效参考
│       └── notes/                   ← 制作笔记
│           └── *.md
├── src/
│   ├── views/
│   │   ├── projects/                ← 项目管理
│   │   │   ├── ProjectList.vue      ← 项目列表（首页）
│   │   │   └── ProjectDetail.vue    ← 项目详情（含 Tabs）
│   │   └── knowledge/               ← 知识库
│   │       ├── PromptTemplates.vue  ← 提示词模板库
│   │       ├── EffectReference.vue  ← 特效参考库
│   │       └── Notes.vue            ← 制作笔记
│   ├── components/                  ← 公共组件
│   │   ├── MarkdownViewer.vue       ← Markdown 渲染组件
│   │   ├── ShotCard.vue             ← 分镜卡片
│   │   └── ...
│   ├── router/
│   │   └── index.js
│   ├── api/                         ← 数据加载层
│   │   ├── project.js               ← 加载 project.json
│   │   ├── markdown.js              ← 加载 .md 文件
│   │   └── knowledge.js             ← 加载知识库数据
│   ├── utils/
│   │   └── markdown.js              ← marked 配置
│   └── App.vue
└── package.json
```

## 路由设计

```
/                              → redirect → /projects
/projects                      → ProjectList.vue（首页）
/projects/:id                  → ProjectDetail.vue（默认 tab=basic）
/projects/:id?tab=storyboard   → 分镜脚本
/projects/:id?tab=characters   → 角色库
/projects/:id?tab=scenes       → 场景库
/projects/:id?tab=prompts      → 提示词记录
/projects/:id?tab=effects      → 特效参考
/projects/:id?tab=assets       → 素材产出

/knowledge                     → redirect → /knowledge/prompts
/knowledge/prompts             → PromptTemplates.vue
/knowledge/effects             → EffectReference.vue
/knowledge/notes               → Notes.vue
```

## 页面布局

```
┌──────────────────────────────────────────────────────────┐
│  Header / Logo                                  ⚙️ 设置  │
├──────────┬───────────────────────────────────────────────┤
│ Sidebar  │  Main Content                                 │
│          │                                               │
│ 📋 项目  │  ┌─────────────────────────────────────────┐  │
│  ├列表   │  │       当前页面的主要内容区域             │  │
│  └详情   │  │                                         │  │
│ 📚 知识  │  │                                         │  │
│  ├提示词 │  │                                         │  │
│  ├特效   │  │                                         │  │
│  └笔记   │  │                                         │  │
│          │  └─────────────────────────────────────────┘  │
└──────────┴───────────────────────────────────────────────┘
```

### 项目详情页布局（核心页面）

```
┌──────────────────────────────────────────────────────────┐
│  ← 返回    星辰变·序章    状态: 制作中    [编辑基本信息]   │
├──────────────────────────────────────────────────────────┤
│  [基本信息] [分镜脚本] [角色库] [场景库] [提示词] [特效] [素材] │ ← Tabs
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Tab = 分镜脚本:                                         │
│  ┌────────────┬─────────────────────────────────────┐    │
│  │ 分镜列表   │  分镜详情 (Markdown 渲染)            │    │
│  │            │                                     │    │
│  │ 01 开场    │  # 分镜 01：开场                     │    │
│  │ 02 特写    │                                     │    │
│  │ 03 全景    │  渲染后的 Markdown 内容...           │    │
│  │ 04 打斗    │                                     │    │
│  │ ...        │                                     │    │
│  └────────────┴─────────────────────────────────────┘    │
│                                                          │
│  Tab = 角色库:                                           │
│  ┌──────────────────────────────────────────────────┐    │
│  │ 角色卡片网格 / 列表                                │    │
│  │ ┌────────┐ ┌────────┐ ┌────────┐                 │    │
│  │ │ 叶凡   │ │ 林月   │ │ 反派   │                 │    │
│  │ │ [封面] │ │ [封面] │ │ [封面] │                 │    │
│  │ └────────┘ └────────┘ └────────┘                 │    │
│  └──────────────────────────────────────────────────┘    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

## 核心数据模型

### project.json 结构

```json
{
  "id": "proj_001",
  "name": "星辰变·序章",
  "cover": "封面.png",
  "description": "项目简介",
  "status": "制作中",
  "statusOptions": ["策划中", "制作中", "后期", "完成"],
  "targetDuration": 120,
  "shots": [
    {
      "id": "shot_01",
      "name": "开场",
      "description": "星空下，古堡耸立...",
      "dialogue": "(旁白) 在遥远的星域...",
      "duration": 5,
      "status": "脚本完成",
      "characters": ["主角-叶凡"],
      "scenes": ["青云山"],
      "mdFile": "分镜/分镜_01_开场.md",
      "assets": [
        {
          "id": "asset_01",
          "tool": "即梦",
          "prompt": "...",
          "resultFile": "素材产出/镜01_尝试1.png",
          "rating": 3,
          "adopted": false,
          "note": "眼神不够坚定"
        }
      ]
    }
  ],
  "characters": [
    {
      "id": "char_01",
      "name": "主角-叶凡",
      "folder": "角色库/主角-叶凡/",
      "mdFile": "角色库/主角-叶凡/README.md"
    }
  ],
  "scenes": [
    {
      "id": "scene_01",
      "name": "青云山",
      "folder": "场景库/青云山/",
      "mdFile": "场景库/青云山/README.md"
    }
  ],
  "prompts": [
    {
      "id": "prompt_01",
      "tool": "即梦",
      "category": "角色-正面特写",
      "content": "一位18岁中国少年...",
      "relatedShot": "shot_01",
      "rating": 4
    }
  ],
  "effects": [],
  "createdAt": "2026-06-03",
  "updatedAt": "2026-06-03"
}
```

### 全局提示词模板 (knowledge/prompts.json)

```json
{
  "templates": [
    {
      "id": "tpl_01",
      "name": "国漫画风通用画质增强",
      "tool": "即梦",
      "category": "画质增强",
      "content": "高质量，精致线条，柔和光影，国漫画风...",
      "tags": ["通用", "画质"],
      "createdAt": "2026-06-03"
    }
  ]
}
```

## 关键设计决策

1. **Markdown 渲染**：使用 `marked` 库解析 .md 文件，配合 `highlight.js` 代码高亮。通过 axios 加载静态 .md 文件内容后渲染。

2. **数据加载**：Vue 应用启动时加载项目索引（遍历 `public/projects/` 下的 project.json），按需加载 Markdown 详情。

3. **角色库/场景库**：通过 `project.json` 中的 `characters` 和 `scenes` 数组索引，加载对应文件夹下的 README.md 进行渲染。

4. **分镜管理交互**：采用左右分栏布局——左侧分镜列表（可拖拽排序），右侧渲染当前选中分镜的 Markdown 内容。

5. **状态管理**：不引入 Vuex，使用组件内部 data 和 props/events 传递。数据量小，无需复杂状态管理。
