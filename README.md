# 在线笔记

基于 uni-app + uniCloud（阿里云免费版）的在线笔记应用。

## 技术栈

- **前端**：uni-app (Vue 3)
- **后端**：uniCloud 阿里云免费版（云函数 + 云数据库）
- **数据库**：uniCloud DB（MongoDB 兼容）

## 核心功能

- 用户注册 / 登录
- 笔记的新增、编辑、删除
- 笔记列表（下拉刷新）
- 权限控制：用户只能操作自己的笔记

## 项目结构

```
note-system-uni/
├── pages/
│   ├── index/          # 笔记列表页（首页）
│   ├── login/          # 登录页
│   ├── register/       # 注册页
│   └── note/           # 笔记详情/编辑页
├── components/
│   ├── note-card/      # 笔记卡片组件
│   └── note-form/      # 笔记表单组件
├── utils/
│   └── request.js      # uniCloud 调用封装（统一携带 token）
├── uniCloud-aliyun/
│   ├── cloudfunctions/ # 云函数
│   │   ├── user-register/
│   │   ├── user-login/
│   │   ├── note-create/
│   │   ├── note-update/
│   │   ├── note-delete/
│   │   └── note-list/
│   └── database/       # 数据库 Schema
│       ├── users.schema.json
│       └── notes.schema.json
├── App.vue
├── main.js
├── pages.json
├── manifest.json
└── uni.scss
```

## 快速开始

### 1. 环境准备

- 下载并安装 [HBuilderX](https://www.dcloud.io/hbuilderx.html)
- 注册 [DCloud 开发者账号](https://dev.dcloud.net.cn/)

### 2. 打开项目

HBuilderX → 文件 → 导入 → 从本地目录导入 → 选择本项目根目录

### 3. 关联 uniCloud 服务空间

1. 右键项目根目录下的 `uniCloud-aliyun` 文件夹
2. 选择「关联云服务空间或项目」
3. 新建服务空间（选择阿里云免费版）

### 4. 创建数据表

1. 打开 uniCloud Web 控制台 → 云数据库
2. 新建 `users` 表（schema 已配置，字段自动识别）
3. 新建 `notes` 表（schema 已配置，字段自动识别）

### 5. 上传云函数

右键每个云函数目录（`user-register`、`user-login`、`note-create`、`note-update`、`note-delete`、`note-list`），选择「上传部署」

### 6. 运行

点击 HBuilderX 工具栏「运行」→「运行到浏览器」或「运行到手机/模拟器」

## API 云函数说明

| 云函数 | 说明 | 主要参数 |
|--------|------|----------|
| user-register | 用户注册 | username, password, nickname |
| user-login | 用户登录 | username, password |
| note-create | 创建笔记 | title, content |
| note-update | 更新笔记 | noteId, title, content |
| note-delete | 删除笔记 | noteId |
| note-list | 笔记列表/详情 | noteId（可选） |

> 所有需要登录态的接口均通过 token 鉴权，前端 `utils/request.js` 自动注入。