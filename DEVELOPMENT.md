# 开发指南

## 一、项目初始化

### 1. 安装 Node.js

确保已安装 Node.js 18+ 版本：

```bash
# 检查版本
node -v

# 如果没有安装，下载：https://nodejs.org/
```

### 2. 安装 HBuilderX

推荐使用 HBuilderX 作为 IDE：
- 下载地址：https://www.dcloud.io/hbuilderx.html
- 下载 App 开发版（包含uni-app支持）

### 3. 克隆并打开项目

```bash
# 使用 HBuilderX 打开项目文件夹
# 文件 -> 打开目录 -> 选择 ai-novel-generator 文件夹
```

### 4. 安装依赖

在 HBuilderX 终端中运行：

```bash
npm install
```

## 二、项目配置

### 1. 配置云开发环境

1. 登录微信公众平台：https://mp.weixin.qq.com/
2. 开通云开发服务
3. 获取环境 ID
4. 修改 `src/App.vue` 中的环境 ID：

```javascript
// src/App.vue
wx.cloud.init({
  env: 'your-env-id', // 替换为你的云环境ID
  traceUser: true
})
```

### 2. 配置 API 地址

修改 `src/utils/request.js` 中的 BASE_URL：

```javascript
const BASE_URL = 'https://your-api-domain.com' // 替换为你的后端地址
```

## 三、页面说明

### 首页 (pages/index/index.vue)

- 展示作品列表
- 快捷入口（创建作品、AI创作）
- 用户统计信息

### 创建作品 (pages/create/index.vue)

- 选择作品类型
- 填写基本信息
- AI辅助设定

### AI生成 (pages/ai-generate/index.vue)

核心功能页面，包含：
- 生成大纲
- 生成角色
- 生成章节
- 续写内容

### 作品详情 (pages/novel/detail.vue)

- 作品信息展示
- 章节列表
- 操作功能

### 章节编辑器 (pages/editor/index.vue)

- 富文本编辑
- AI辅助工具
- 自动保存

### 个人中心 (pages/my/index.vue)

- 用户信息
- 配额管理
- 设置功能

## 四、AI 服务接入

### 1. 文心一言接入

推荐使用百度文心一言 API：

```javascript
// 安装百度智能云 SDK
npm install baidu-aip-sdk
```

### 2. 示例代码

```javascript
// cloudfunctions/ai/index.js
const AipNlp = require('baidu-aip-sdk').nlp

// 设置 APPID/AK/SK
const client = new AipNlp(APP_ID, API_KEY, SECRET_KEY)

exports.main = async (event) => {
  const { prompt } = event
  
  // 调用文心一言
  const result = await client.text(prompt)
  
  return {
    success: true,
    data: result.result
  }
}
```

### 3. Prompt 优化建议

- 使用角色设定：让AI扮演"金牌网文作家"
- 明确输出格式：使用Markdown结构化输出
- 添加限制条件：字数、风格、禁止内容

## 五、数据结构

### 作品 (Novel)

```javascript
{
  id: String,
  title: String,
  genre: String,          // 类型ID
  synopsis: String,       // 简介
  status: String,         // draft/ongoing/completed
  wordCount: Number,
  cover: String,
  outline: String,         // 大纲
  characters: Array,      // 角色设定
  createdAt: Number,
  updatedAt: Number
}
```

### 章节 (Chapter)

```javascript
{
  id: String,
  novelId: String,
  chapterNumber: Number,
  title: String,
  content: String,
  wordCount: Number,
  status: String,         // draft/published
  createdAt: Number,
  updatedAt: Number
}
```

## 六、运行调试

### 1. H5 预览

```
运行 -> 运行到浏览器 -> Chrome
```

### 2. 微信小程序

```
运行 -> 运行到小程序模拟器 -> 微信开发者工具
```

### 3. 常见问题

**Q: 安装依赖失败？**
A: 删除 node_modules，重新运行 npm install

**Q: 小程序真机调试失败？**
A: 检查 appid 是否配置正确

**Q: AI 接口调用失败？**
A: 检查 API Key 和网络配置

## 七、发布上线

### 1. 小程序发布

1. 在 HBuilderX 中执行 `npm run build:mp-weixin`
2. 导入到微信开发者工具
3. 提交审核

### 2. 后端部署

推荐使用腾讯云函数：
1. 在 `cloudfunctions/` 创建云函数
2. 上传到云开发控制台
3. 配置触发器

## 八、后续迭代建议

### V1.1 功能规划

- [ ] 会员系统
- [ ] 模板市场
- [ ] 社区功能
- [ ] 数据分析

### V1.2 功能规划

- [ ] 多语言支持
- [ ] AI插图生成
- [ ] 有声书功能
- [ ] IP衍生

## 九、联系方式

如有问题，请提交 Issue 或联系开发者。
