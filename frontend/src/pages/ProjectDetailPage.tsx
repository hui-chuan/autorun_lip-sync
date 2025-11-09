import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Video, Music, Calendar, Clock, Check, Eye, Download } from 'lucide-react'

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [, setCurrentStep] = useState(3)
  const [progress, setProgress] = useState(60)

  // 模拟项目数据
  const projectData = {
    id: id,
    name: '我的视频项目',
    status: 'processing',
    videoFile: 'video.mp4',
    audioFile: 'audio.mp3',
    createdAt: '11-05 14:30',
    estimatedCompletion: '1小时后'
  }

  const timelineSteps = [
    { id: 1, label: '文件上传完成', completed: true },
    { id: 2, label: '视频预处理完成', completed: true },
    { id: 3, label: '正在进行口型同步处理', completed: false, current: true },
    { id: 4, label: '后处理和优化', completed: false },
    { id: 5, label: '处理完成', completed: false }
  ]

  // 模拟进度更新
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + Math.random() * 3
        if (newProgress >= 100) {
          setCurrentStep(5)
          clearInterval(interval)
          return 100
        }
        return Math.min(newProgress, 100)
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回项目列表
          </Button>
          <h1 className="text-3xl font-bold text-foreground mb-2">{projectData.name}</h1>
          <p className="text-muted-foreground">项目ID: {projectData.id}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：项目信息和文件 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 处理状态 */}
            <Card>
              <CardHeader>
                <CardTitle>处理状态</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* 进度条 */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>整体进度</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-primary h-3 rounded-full transition-all duration-1000"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      预计剩余时间: {projectData.estimatedCompletion}
                    </p>
                  </div>

                  {/* 时间线 */}
                  <div className="space-y-4">
                    {timelineSteps.map((step) => (
                      <div key={step.id} className="flex items-center space-x-4">
                        <div className={`
                          w-4 h-4 rounded-full flex items-center justify-center
                          ${step.completed 
                            ? 'bg-green-500 text-white' 
                            : step.current 
                              ? 'bg-blue-500 text-white' 
                              : 'bg-gray-300'
                          }
                        `}>
                          {step.completed ? (
                            <Check className="w-3 h-3" />
                          ) : step.current ? (
                            <Clock className="w-3 h-3" />
                          ) : (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                        </div>
                        <span className={`
                          ${step.completed 
                            ? 'text-foreground' 
                            : step.current 
                              ? 'text-blue-600 font-medium' 
                              : 'text-muted-foreground'
                          }
                        `}>
                          {step.completed && <Check className="inline w-4 h-4 mr-2 text-green-500" />}
                          {step.current && <Clock className="inline w-4 h-4 mr-2 text-blue-500" />}
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 上传的文件 */}
            <Card>
              <CardHeader>
                <CardTitle>项目文件</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* 视频文件 */}
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Video className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">{projectData.videoFile}</p>
                        <p className="text-sm text-muted-foreground">
                          大小: 800MB • 时长: 02:30
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      预览
                    </Button>
                  </div>

                  {/* 音频文件 */}
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Music className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">{projectData.audioFile}</p>
                        <p className="text-sm text-muted-foreground">
                          大小: 50MB • 时长: 02:30
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      播放
                    </Button>
                  </div>

                  {/* 创建时间 */}
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">创建时间</p>
                        <p className="text-sm text-muted-foreground">
                          {projectData.createdAt}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：操作面板 */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>操作</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {progress < 100 ? (
                  <>
                    <Button className="w-full" disabled>
                      <Clock className="mr-2 h-4 w-4" />
                      处理中...
                    </Button>
                    <Button variant="outline" className="w-full">
                      暂停处理
                    </Button>
                    <Button variant="outline" className="w-full text-red-600">
                      取消处理
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      className="w-full"
                      onClick={() => navigate(`/preview/${projectData.id}`)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      预览结果
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Download className="mr-2 h-4 w-4" />
                      下载文件
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>处理信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">处理质量:</span>
                  <span>高质量</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">语言设置:</span>
                  <span>中文</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">开始时间:</span>
                  <span>{projectData.createdAt}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">预计完成:</span>
                  <span>{projectData.estimatedCompletion}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>处理日志</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm font-mono bg-gray-50 p-4 rounded-md max-h-48 overflow-y-auto">
                  <div className="text-green-600">[14:30:15] 文件上传成功</div>
                  <div className="text-green-600">[14:30:18] 开始视频预处理</div>
                  <div className="text-green-600">[14:32:45] 视频预处理完成</div>
                  <div className="text-blue-600">[14:32:48] 开始口型同步处理</div>
                  <div className="text-blue-600">[14:35:12] 正在分析音频特征...</div>
                  <div className="text-blue-600">[14:38:20] 正在生成口型动画...</div>
                  {progress >= 100 && (
                    <div className="text-green-600">[14:45:30] 处理完成！</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectDetailPage