# 部署和运维文档

## 部署架构

### 容器化部署方案
```yaml
# docker-compose.yml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      - API_URL=http://backend:3000
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres:5432/lipsyncd
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - STORAGE_BUCKET=${STORAGE_BUCKET}
    depends_on:
      - postgres
      - redis
    volumes:
      - ./uploads:/app/uploads

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=lipsync
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl/certs
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
  redis_data:
```

### 云服务部署选项

#### 选项1：阿里云部署
```
ECS服务器：
├── 前端服务（Nginx + React）
├── 后端API服务（Node.js）
├── RDS PostgreSQL数据库
├── Redis缓存服务
└── OSS对象存储

负载均衡：
├── ALB应用负载均衡器
├── SSL证书配置
└── 健康检查配置
```

#### 选项2：AWS部署
```
EC2实例：应用服务器
RDS：PostgreSQL数据库
ElastiCache：Redis缓存
S3：文件存储
CloudFront：CDN加速
```

## 环境配置

### 生产环境变量
```bash
# 应用配置
NODE_ENV=production
PORT=3000
API_VERSION=v1

# 数据库配置
DATABASE_URL=postgresql://user:password@host:5432/database
REDIS_URL=redis://host:6379

# 认证配置
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# 文件存储配置
STORAGE_TYPE=s3  # 或 'local', 'oss'
AWS_REGION=us-west-2
AWS_BUCKET=your-bucket-name
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

# 模型服务配置
MODEL_SERVICE_URL=https://your-model-service.com
MODEL_SERVICE_API_KEY=your-api-key
MODEL_SERVICE_TIMEOUT=14400000  # 4小时

# 监控配置
LOG_LEVEL=info
SENTRY_DSN=your-sentry-dsn

# 文件限制
MAX_FILE_SIZE=2147483648  # 2GB
ALLOWED_VIDEO_TYPES=video/mp4,video/mov,video/avi
ALLOWED_AUDIO_TYPES=audio/mp3,audio/wav,audio/aac
```

### 开发环境配置
```bash
# .env.development
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://localhost:5432/lipsync_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=dev-secret-key
MODEL_SERVICE_URL=http://localhost:8000  # 本地测试服务
STORAGE_TYPE=local
```

## 数据库初始化

### 数据库迁移脚本
```sql
-- init.sql
CREATE DATABASE lipsync;

-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 项目表
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    video_url TEXT,
    audio_url TEXT,
    result_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 days')
);

-- 任务表
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    external_task_id VARCHAR(255),
    status VARCHAR(50) DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_expires_at ON projects(expires_at);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
```

## 监控和日志

### 应用监控
```typescript
// 健康检查端点
app.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version,
    checks: {
      database: await checkDatabaseConnection(),
      redis: await checkRedisConnection(),
      storage: await checkStorageConnection(),
      modelService: await checkModelServiceConnection()
    }
  };
  
  const isHealthy = Object.values(health.checks).every(check => check === 'ok');
  res.status(isHealthy ? 200 : 503).json(health);
});
```

### 日志配置
```typescript
// logger.ts
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// 请求日志中间件
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });
  });
  
  next();
};
```

### 错误监控
```typescript
// Sentry集成
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1
});

// 错误捕获中间件
export const sentryErrorHandler = Sentry.Handlers.errorHandler();
```

## 备份策略

### 数据库备份
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
DB_NAME="lipsync"

# 创建数据库备份
pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME > $BACKUP_DIR/db_backup_$DATE.sql

# 压缩备份文件
gzip $BACKUP_DIR/db_backup_$DATE.sql

# 上传到云存储
aws s3 cp $BACKUP_DIR/db_backup_$DATE.sql.gz s3://your-backup-bucket/database/

# 清理本地老备份（保留7天）
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +7 -delete

echo "Database backup completed: db_backup_$DATE.sql.gz"
```

### 定时备份任务
```bash
# crontab -e
# 每日凌晨2点执行数据库备份
0 2 * * * /path/to/backup.sh

# 每周日凌晨3点执行完整备份
0 3 * * 0 /path/to/full_backup.sh
```

## 安全配置

### Nginx安全配置
```nginx
# nginx.conf
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL配置
    ssl_certificate /etc/ssl/certs/your-cert.pem;
    ssl_certificate_key /etc/ssl/private/your-key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;
    
    # 安全头
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
    
    # 文件上传大小限制
    client_max_body_size 2G;
    
    # 前端静态文件
    location / {
        root /var/www/html;
        try_files $uri $uri/ /index.html;
    }
    
    # API代理
    location /api {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # 文件上传超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;
    }
}

# HTTP重定向到HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

## 性能优化

### 缓存策略
```typescript
// 静态资源缓存
app.use('/static', express.static('public', {
  maxAge: '1y',
  etag: true,
  lastModified: true
}));

// API响应缓存
const cache = require('memory-cache');

const cacheMiddleware = (duration: number) => {
  return (req, res, next) => {
    const key = req.originalUrl;
    const cached = cache.get(key);
    
    if (cached) {
      return res.json(cached);
    }
    
    res.sendResponse = res.json;
    res.json = (body) => {
      cache.put(key, body, duration * 1000);
      res.sendResponse(body);
    };
    
    next();
  };
};
```

### 数据库连接池
```typescript
// database.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,                    // 最大连接数
  idleTimeoutMillis: 30000,   // 空闲超时
  connectionTimeoutMillis: 2000,  // 连接超时
});

export default pool;
```

## 运维脚本

### 部署脚本
```bash
#!/bin/bash
# deploy.sh

set -e

echo "Starting deployment..."

# 1. 拉取最新代码
git pull origin main

# 2. 安装依赖
npm ci

# 3. 构建前端
npm run build

# 4. 运行数据库迁移
npm run migrate:up

# 5. 重启服务
docker-compose down
docker-compose up -d --build

# 6. 等待服务启动
sleep 30

# 7. 健康检查
if curl -f http://localhost:3000/health; then
    echo "Deployment successful!"
else
    echo "Deployment failed - rolling back"
    docker-compose down
    git reset --hard HEAD~1
    docker-compose up -d
    exit 1
fi
```

### 维护脚本
```bash
#!/bin/bash
# maintenance.sh

# 清理过期文件
echo "Cleaning expired files..."
node scripts/cleanup-expired-files.js

# 优化数据库
echo "Optimizing database..."
psql $DATABASE_URL -c "VACUUM ANALYZE;"

# 清理日志文件
echo "Rotating logs..."
find logs/ -name "*.log" -mtime +30 -delete

# 检查磁盘空间
echo "Checking disk space..."
df -h

echo "Maintenance completed."
```