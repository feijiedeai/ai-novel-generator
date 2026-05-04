# AI小说生成小程序 - 项目说明

## 📖 项目简介

一款基于AI技术的小说创作辅助工具，帮助用户快速生成小说大纲、角色设定、章节内容等。

## 🛠 技术栈

| 层级 | 技术 | 说明 |
|-----|------|------|
| 前端 | uni-app + Vue3 | 一套代码，可发布小程序/H5/App |
| UI组件 | uview-plus | 美观易用的UI组件库 |
| 后端 | 腾讯云开发 | 不需要自己买服务器 |
| AI服务 | 文心一言/通义千问 | 国内AI大模型 |

## 📁 项目结构

```
ai-novel-generator/
├── README.md                 # 项目说明
├── package.json              # 依赖配置
├── index.html                # H5入口
├── vite.config.js            # Vite配置
│
├── src/
│   ├── App.vue               # 应用入口
│   ├── main.js               # 主入口文件
│   ├── pages.json            # 页面路由配置
│   ├── uni.scss              # 全局样式变量
│   │
│   ├── api/                  # API接口
│   │   ├── index.js          # 接口统一导出
│   │   ├── novel.js          # 作品相关接口
│   │   └── ai.js             # AI生成接口
│   │
│   ├── components/           # 公共组件
│   │   ├── novel-card/       # 作品卡片组件
│   │   ├── chapter-item/     # 章节项组件
│   │   └── ai-generator/     # AI生成器组件
│   │
│   ├── pages/                # 页面
│   │   ├── index/            # 首页
│   │   ├── novel/            # 作品详情
│   │   ├── create/           # 创建作品
│   │   ├── editor/           # 章节编辑器
│   │   ├── ai-generate/      # AI生成页面
│   │   └── my/               # 个人中心
│   │
│   ├── static/               # 静态资源
│   │   ├── images/           # 图片
│   │   └── icons/            # 图标
│   │
│   ├── stores/               # 状态管理(Pinia)
│   │   ├── user.js           # 用户状态
│   │   └── novel.js          # 作品状态
│   │
│   └── utils/                # 工具函数
│       ├── request.js        # 请求封装
│       ├── storage.js        # 本地存储
│       └── ai-prompt.js      # AI提示词模板
│
└── cloudfunctions/          # 云开发云函数
    ├── novel/                # 作品相关云函数
    └── ai/                   # AI相关云函数
```

## 🚀 快速开始

### 1. 环境要求

- Node.js 18+
- HBuilderX (IDE推荐)
- 微信开发者工具

### 2. 安装步骤

```bash
# 克隆项目
git clone <项目地址>

# 进入目录
cd ai-novel-generator

# 安装依赖
npm install

# 运行开发版
npm run dev

# 发布小程序
npm run build:mp-weixin
```

### 3. 配置云开发

1. 打开微信公众平台，开通云开发
2. 在 `cloudfunctions/` 下创建云函数
3. 配置环境ID

## 📱 页面预览

| 页面 | 功能 |
|-----|------|
| 首页 | 作品列表、快捷AI生成入口 |
| 创建作品 | 设置小说类型、风格、世界观 |
| 章节编辑 | 富文本编辑、人工续写 |
| AI生成 | 生成大纲/角色/章节/续写 |
| 个人中心 | 会员管理、设置 |

## 💡 核心功能

- [x] 微信一键登录
- [x] 创建/编辑/删除作品
- [x] AI生成小说大纲
- [x] AI生成角色设定
- [x] AI生成章节内容
- [x] AI续写功能
- [ ] 会员系统
- [ ] 模板市场

## 📝 开发文档

详细开发文档请查看 [DEVELOPMENT.md](./DEVELOPMENT.md)

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License
