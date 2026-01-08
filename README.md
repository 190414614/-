# 🌲 班级树洞 V2.0

基于 Node.js + Express + SQLite 的匿名留言板系统

## 功能特性

- ✅ 匿名发布留言
- ❤️ 点赞互动功能
- 🗑️ 删除留言
- 🎨 现代化渐变UI设计
- 📱 响应式布局，支持移动端
- 💾 SQLite数据持久化

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务器

```bash
npm start
```

### 3. 访问应用

打开浏览器访问: http://localhost:3000

## 项目结构

```
├── server.js          # 后端服务器 (Express + SQLite)
├── package.json       # 项目配置
├── treehole.db        # SQLite数据库文件 (自动生成)
└── public/            # 前端静态文件
    ├── index.html     # 主页面
    ├── style.css      # 样式文件
    └── app.js         # 前端逻辑
```

## API接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/messages | 获取所有留言 |
| POST | /api/messages | 发布新留言 |
| POST | /api/messages/:id/like | 点赞 |
| DELETE | /api/messages/:id | 删除留言 |

## 技术栈

- 后端: Node.js + Express
- 数据库: SQLite (better-sqlite3)
- 前端: Bootstrap 5 + 原生JS
- 图标: Bootstrap Icons

---
信管专业《Web开发技术》课程实践项目
