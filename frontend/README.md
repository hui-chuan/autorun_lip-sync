# 视频口型同步平台 - 前端

基于React + TypeScript + Tailwind CSS构建的视频口型同步处理平台前端应用。

## 技术栈

- **React 18** + **TypeScript** - 现代React应用框架
- **Vite** - 快速开发构建工具  
- **Tailwind CSS** - 实用优先的CSS框架
- **shadcn/ui** - 高质量组件库
- **React Router** - 客户端路由
- **Lucide React** - 图标库
- **Zustand** - 状态管理 (已安装但未使用)
- **React Query** - 数据获取和缓存 (已安装但未使用)

## 功能特性

- ✅ 用户认证 (登录/注册)
- ✅ 项目管理仪表板
- ✅ 文件上传和项目创建
- ✅ 实时处理进度跟踪
- ✅ 结果预览和对比
- ✅ 响应式设计
- ✅ 无障碍访问支持

## 页面结构

```
src/
├── components/           # 组件库
│   ├── ui/              # shadcn/ui基础组件
│   │   ├── button.tsx   # 按钮组件
│   │   ├── card.tsx     # 卡片组件
│   │   └── input.tsx    # 输入框组件
│   └── layout/          # 布局组件
│       └── Layout.tsx   # 主布局
├── pages/               # 页面组件
│   ├── LoginPage.tsx    # 登录页面
│   ├── DashboardPage.tsx # 项目仪表板
│   ├── CreateProjectPage.tsx # 创建项目
│   ├── ProjectDetailPage.tsx # 项目详情
│   └── PreviewPage.tsx  # 预览对比
├── lib/                 # 工具函数
│   └── utils.ts         # 通用工具
└── App.tsx              # 应用入口
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 设计系统

### 颜色主题

- **背景色**: #ffeaea (温暖淡粉)
- **主要色**: #000000 (黑色)
- **次要色**: #4a5568 (深灰)
- **强调色**: #2563eb (蓝色)
- **成功色**: #10b981 (绿色)
- **警告色**: #f59e0b (橙色)
- **错误色**: #ef4444 (红色)

### 组件设计

- 使用shadcn/ui组件库保证一致性
- Lucide图标替代emoji，保持专业性
- 响应式设计支持移动端和桌面端
- 友好的加载状态和错误处理

## 路由配置

- `/login` - 登录/注册页面
- `/dashboard` - 项目列表仪表板
- `/create` - 创建新项目
- `/project/:id` - 项目详情和处理状态
- `/preview/:id` - 结果预览和对比

## 状态管理

当前使用React内置状态管理，已预装Zustand和React Query供未来扩展。

## 部署

构建完成后，`dist` 文件夹包含可部署的静态文件，可直接部署到任何静态托管服务。

## 开发注意事项

- 遵循TypeScript严格模式
- 使用ESLint和Prettier保证代码质量
- 组件采用函数式编程和React Hooks
- 图标使用Lucide而非emoji
- 保持代码简洁，避免过度嵌套