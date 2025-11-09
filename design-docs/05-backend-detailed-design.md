# 后端详细设计文档

## API接口设计

### 认证相关接口
```typescript
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/refresh
POST /api/auth/reset-password
```

### 项目管理接口
```typescript
GET    /api/projects          // 获取用户项目列表
POST   /api/projects          // 创建新项目
GET    /api/projects/:id      // 获取项目详情
PUT    /api/projects/:id      // 更新项目信息
DELETE /api/projects/:id      // 删除项目

POST   /api/projects/:id/files/video   // 上传视频文件
POST   /api/projects/:id/files/audio   // 上传音频文件
POST   /api/projects/:id/process       // 开始处理
GET    /api/projects/:id/status        // 获取处理状态
GET    /api/projects/:id/result        // 获取处理结果
```

## 开源模型集成方案

### 模型服务接口设计
```typescript
// 模型服务客户端
class ModelServiceClient {
  async submitTask(options: {
    videoFile: Buffer,
    audioFile: Buffer,
    projectId: string
  }): Promise<TaskResponse> {
    // 1. 将文件上传到模型服务器
    // 2. 提交处理任务
    // 3. 返回任务ID和预估时间
  }

  async getTaskStatus(taskId: string): Promise<TaskStatus> {
    // 轮询任务状态
    // 返回进度百分比和当前阶段
  }

  async getResult(taskId: string): Promise<ResultFile> {
    // 获取处理完成的视频文件
    // 返回文件URL或文件流
  }
}
```

### 任务队列设计
```typescript
// 使用Redis + Bull Queue
interface ProcessingJob {
  projectId: string;
  videoPath: string;
  audioPath: string;
  userId: string;
  priority: number;
}

// 任务处理流程
class TaskProcessor {
  async process(job: ProcessingJob) {
    try {
      // 1. 更新项目状态为"处理中"
      await updateProjectStatus(job.projectId, 'processing');
      
      // 2. 调用模型服务
      const taskId = await modelService.submitTask({
        videoFile: await readFile(job.videoPath),
        audioFile: await readFile(job.audioPath),
        projectId: job.projectId
      });
      
      // 3. 定期检查状态
      await this.monitorTask(taskId, job.projectId);
      
    } catch (error) {
      // 错误处理和重试逻辑
      await this.handleTaskError(job, error);
    }
  }
}
```

## 文件存储策略

### 存储层级设计
```
文件存储结构：
/uploads/
├── users/{userId}/
│   ├── videos/
│   │   ├── original/     # 用户上传的原始视频
│   │   └── processed/    # 处理后的视频
│   ├── audios/          # 音频文件
│   └── thumbnails/      # 视频缩略图
```

### 文件生命周期管理
```typescript
// 定时清理任务
class FileCleanupService {
  // 每日执行清理
  async cleanupExpiredFiles() {
    const expiredProjects = await getExpiredProjects(); // 30天过期
    
    for (const project of expiredProjects) {
      // 1. 删除云存储文件
      await deleteFiles(project.filePaths);
      
      // 2. 清理数据库记录
      await deleteProject(project.id);
      
      // 3. 记录清理日志
      logger.info(`Cleaned up project ${project.id}`);
    }
  }
  
  // 临时文件清理
  async cleanupTempFiles() {
    // 清理上传失败或中断的临时文件
  }
}
```

### 文件上传优化
```typescript
// 大文件分片上传
class ChunkedUploadService {
  async uploadChunk(chunk: Buffer, chunkIndex: number, totalChunks: number, uploadId: string) {
    // 1. 验证分片
    if (!this.validateChunk(chunk, chunkIndex)) {
      throw new Error('Invalid chunk');
    }
    
    // 2. 存储分片
    await this.storeChunk(uploadId, chunkIndex, chunk);
    
    // 3. 检查是否完成
    if (chunkIndex === totalChunks - 1) {
      return await this.assembleFile(uploadId);
    }
    
    return { status: 'chunk_uploaded', nextChunk: chunkIndex + 1 };
  }
  
  // 断点续传支持
  async resumeUpload(uploadId: string): Promise<number> {
    // 返回已上传的分片数量
    return await this.getUploadedChunks(uploadId);
  }
}
```

## 用户认证和授权

### JWT令牌设计
```typescript
interface JWTPayload {
  userId: string;
  email: string;
  iat: number;  // 签发时间
  exp: number;  // 过期时间
}

// 令牌管理
class AuthService {
  generateTokens(user: User) {
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.REFRESH_SECRET,
      { expiresIn: '7d' }
    );
    
    return { accessToken, refreshToken };
  }
  
  // 令牌刷新
  async refreshAccessToken(refreshToken: string) {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const user = await getUserById(payload.userId);
    
    if (!user) throw new Error('User not found');
    
    return this.generateTokens(user);
  }
}
```

### 权限控制中间件
```typescript
// 用户隔离中间件
const ensureOwnership = (resourceType: 'project' | 'file') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user.id;
    const resourceId = req.params.id;
    
    const hasAccess = await checkResourceOwnership(
      userId, 
      resourceType, 
      resourceId
    );
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    next();
  };
};
```

## 错误处理和监控

### 统一错误处理
```typescript
// 错误类型定义
enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  PROCESSING_FAILED = 'PROCESSING_FAILED',
  MODEL_SERVICE_UNAVAILABLE = 'MODEL_SERVICE_UNAVAILABLE'
}

// 错误处理中间件
const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error('API Error:', err);
  
  if (err instanceof ValidationError) {
    return res.status(400).json({
      error: ErrorCode.VALIDATION_ERROR,
      message: err.message,
      details: err.details
    });
  }
  
  // 默认服务器错误
  res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Something went wrong'
  });
};
```

### 重试机制
```typescript
// 模型服务调用重试
class RetryableModelService {
  async callWithRetry<T>(
    operation: () => Promise<T>, 
    maxRetries: number = 3
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        if (attempt === maxRetries) throw error;
        
        // 指数退避策略
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        logger.warn(`Retry attempt ${attempt} failed:`, error);
      }
    }
  }
}
```

## 性能优化

### 数据库查询优化
```sql
-- 关键索引
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_expires_at ON projects(expires_at);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
```

### 缓存策略
```typescript
// Redis缓存
class CacheService {
  // 用户项目列表缓存
  async getUserProjects(userId: string) {
    const cacheKey = `user:${userId}:projects`;
    const cached = await redis.get(cacheKey);
    
    if (cached) return JSON.parse(cached);
    
    const projects = await db.getProjectsByUserId(userId);
    await redis.setex(cacheKey, 300, JSON.stringify(projects)); // 5分钟缓存
    
    return projects;
  }
  
  // 处理状态缓存
  async getProcessingStatus(projectId: string) {
    const cacheKey = `project:${projectId}:status`;
    return await redis.get(cacheKey);
  }
}
```

## 安全措施

### 文件安全
```typescript
// 文件类型验证
const validateFileType = (file: Express.Multer.File, allowedTypes: string[]) => {
  // 1. MIME类型检查
  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error('Invalid file type');
  }
  
  // 2. 文件头验证
  const fileSignature = file.buffer.slice(0, 4);
  if (!validateFileSignature(fileSignature, file.mimetype)) {
    throw new Error('File signature mismatch');
  }
  
  // 3. 文件大小限制
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File too large');
  }
};

// 恶意文件扫描
const scanForMalware = async (filePath: string): Promise<boolean> => {
  // 集成病毒扫描服务
  // 返回文件是否安全
};
```

### API安全
```typescript
// 请求频率限制
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP 100个请求
  message: 'Too many requests',
  standardHeaders: true,
  legacyHeaders: false
});

// 文件上传频率限制
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1小时
  max: 10, // 每小时最多10个文件
  skipSuccessfulRequests: true
});
```