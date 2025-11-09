# 技术架构文档

## 整体架构

### 三层架构
```
前端界面 (Web Client)
    ↓
后端API服务 (Web Server)
    ↓
云端处理服务 (AI Model Service)
```

## 前端技术栈

### 推荐方案
- **框架**：React 18 + TypeScript
- **状态管理**：Zustand（轻量级）
- **路由**：React Router v6
- **UI组件**：Tailwind CSS + Headless UI
- **HTTP客户端**：Axios
- **视频播放**：Video.js
- **文件上传**：React Dropzone

### 目录结构
```
src/
├── components/         # 可复用组件
├── pages/             # 页面组件
├── hooks/             # 自定义hooks
├── store/             # 状态管理
├── services/          # API服务
├── types/             # TypeScript类型
└── utils/             # 工具函数
```

## 后端技术栈

### 推荐方案
- **框架**：Node.js + Express
- **数据库**：PostgreSQL + Prisma ORM
- **文件存储**：AWS S3 或 阿里云OSS
- **认证**：JWT + bcrypt
- **任务队列**：Redis + Bull Queue

### API设计原则
- RESTful API设计
- 统一错误处理
- 请求响应日志
- API版本控制

## 数据库设计

### 核心表结构
```sql
-- 用户表
users (
  id, email, password_hash, 
  created_at, updated_at
)

-- 项目表
projects (
  id, user_id, name, status,
  video_url, audio_url, result_url,
  created_at, updated_at, expires_at
)

-- 处理任务表
tasks (
  id, project_id, status, progress,
  start_time, end_time, error_message
)
```

## 云端处理集成

### 模型服务接口
```typescript
interface ModelService {
  // 提交处理任务
  submitTask(videoFile: File, audioFile: File): Promise<TaskId>
  
  // 查询任务状态
  getTaskStatus(taskId: string): Promise<TaskStatus>
  
  // 获取处理结果
  getResult(taskId: string): Promise<ResultUrl>
}
```

### 处理流程
1. 前端上传文件到后端
2. 后端将文件转发给云端模型
3. 云端模型开始处理（约4小时）
4. 定期轮询处理状态
5. 处理完成后获取结果文件

## 文件存储策略

### 存储方案
- **临时存储**：用户上传的原始文件
- **结果存储**：处理后的视频文件
- **CDN加速**：提升预览下载速度

### 生命周期管理
- 上传文件：立即存储
- 处理结果：30天后自动删除
- 清理策略：定时任务批量清理

## 安全考虑

### 数据安全
- 用户数据隔离
- 文件访问权限控制
- 敏感信息加密存储

### 接口安全
- JWT token认证
- 请求频率限制
- 文件类型和大小验证
- HTTPS传输加密

## 部署架构

### 容器化部署
```yaml
services:
  frontend:    # Nginx + React build
  backend:     # Node.js API server
  database:    # PostgreSQL
  redis:       # 缓存和队列
  storage:     # 文件存储服务
```

### 监控和日志
- 应用性能监控
- 错误日志收集
- 用户行为统计
- 服务健康检查

## 扩展考虑
- 水平扩展支持
- 微服务架构迁移路径
- 国际化支持准备
- 移动端适配预留