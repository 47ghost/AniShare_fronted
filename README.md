# AniShare Frontend

AniShare 是一个基于 Vue 3 + Vite 的前端项目，用于动漫图片分享和管理。

## 🚀 功能特性

- 📸 图片浏览和分享
- ❤️ 图片点赞和收藏
- 👤 用户认证和个人资料管理
- 📤 图片和资源上传
- 🔍 图片搜索和筛选
- 📱 响应式设计
- 🎨 现代化UI（基于 Naive UI）

## 🛠️ 技术栈

- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **UI 库**: Naive UI
- **路由**: Vue Router 4
- **HTTP 客户端**: Axios
- **图标**: Ionicons5
- **样式**: CSS3

## 📋 项目结构

```
src/
├── api/                 # API 接口
├── assets/              # 静态资源
├── components/          # 公共组件
├── resources/           # 项目资源文件
├── router/              # 路由配置
├── utils/               # 工具函数
├── views/               # 页面组件
│   ├── profile/         # 个人资料相关页面
│   ├── GalleryView.vue  # 图片画廊
│   ├── HomeView.vue     # 首页
│   ├── LoginView.vue    # 登录页
│   └── ...
├── App.vue              # 根组件
└── main.js             # 入口文件
```

## ⚙️ 环境配置

### 开发环境

项目使用环境变量来区分开发和生产环境：

- `.env.development` - 开发环境配置
- `.env.production` - 生产环境配置（已被.gitignore忽略）
- `.env.production.template` - 生产环境配置模板

### 配置后端服务器地址

1. **开发环境**：
   - 修改 `vite.config.js` 中的代理配置
   - 修改 `target` 为你的后端服务器地址

2. **生产环境**：
   - 复制 `.env.production.template` 为 `.env.production`
   - 修改 `VITE_API_BASE_URL` 为实际的后端服务器地址



## 🌐 API 接口

项目通过以下 API 与后端通信：

- `GET /images/defaultload` - 获取图片列表
- `GET /images/liked` - 获取用户喜欢的图片
- `GET /images/myimages` - 获取用户上传的图片
- `POST /images` - 上传图片
- `PUT /images` - 更新图片信息
- `DELETE /images/:id` - 删除图片
- `POST /auth/login` - 用户登录
- `POST /auth/register` - 用户注册

## 🔑 认证机制

项目使用 JWT Token 进行用户认证：

- Token 存储在 localStorage 中
- 请求拦截器自动添加 Authorization 头
- Token 格式：直接使用 token 值（不使用 Bearer 前缀）

## 📝 开发注意事项

1. **环境变量**：所有以 `VITE_` 开头的环境变量才会被 Vite 暴露到客户端
2. **代理配置**：开发环境使用 Vite 代理转发 API 请求，避免跨域问题
3. **路由模式**：使用 HTML5 History 模式，部署时需要配置服务器支持 SPA
4. **图片上传**：支持拖拽上传和点击上传，自动压缩和预览

## 🐛 常见问题

### CORS 错误
如果遇到跨域错误，检查：
1. 后端是否配置了正确的 CORS 策略
2. 前端 API 基础 URL 是否正确
3. 开发环境代理配置是否正确

### 构建错误
如果构建时遇到错误：
1. 检查 Node.js 版本是否符合要求
2. 删除 `node_modules` 重新安装依赖
3. 检查环境变量配置是否正确

## 📄 许可证

MIT License

