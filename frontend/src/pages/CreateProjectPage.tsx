import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Video, Music, Play, Trash2, CheckCircle } from 'lucide-react'

const CreateProjectPage: React.FC = () => {
  const navigate = useNavigate()
  const [projectName, setProjectName] = useState('')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [, setIsAudioPlaying] = useState(false)
  const [showDragOverlay, setShowDragOverlay] = useState(false)
  const [dragOverlayType, setDragOverlayType] = useState<'video' | 'audio' | null>(null)
  
  const videoInputRef = useRef<HTMLInputElement>(null)
  const audioInputRef = useRef<HTMLInputElement>(null)
  const audioPlayerRef = useRef<HTMLAudioElement>(null)

  // 全局拖拽事件监听
  useEffect(() => {
    let dragCounter = 0

    const handleGlobalDragEnter = (e: DragEvent) => {
      e.preventDefault()
      dragCounter++
      
      if (dragCounter === 1) {
        const items = e.dataTransfer?.items
        if (items) {
          for (let i = 0; i < items.length; i++) {
            const item = items[i]
            if (item.kind === 'file') {
              const fileType = item.type
              if (fileType.startsWith('video/')) {
                setDragOverlayType('video')
                setShowDragOverlay(true)
                break
              } else if (fileType.startsWith('audio/')) {
                setDragOverlayType('audio')
                setShowDragOverlay(true)
                break
              }
            }
          }
        }
      }
    }

    const handleGlobalDragLeave = (e: DragEvent) => {
      e.preventDefault()
      dragCounter--
      
      if (dragCounter === 0) {
        setShowDragOverlay(false)
        setDragOverlayType(null)
      }
    }

    const handleGlobalDrop = (e: DragEvent) => {
      e.preventDefault()
      dragCounter = 0
      setShowDragOverlay(false)
      setDragOverlayType(null)
    }

    document.addEventListener('dragenter', handleGlobalDragEnter)
    document.addEventListener('dragleave', handleGlobalDragLeave)
    document.addEventListener('drop', handleGlobalDrop)
    document.addEventListener('dragover', (e) => e.preventDefault())

    return () => {
      document.removeEventListener('dragenter', handleGlobalDragEnter)
      document.removeEventListener('dragleave', handleGlobalDragLeave)
      document.removeEventListener('drop', handleGlobalDrop)
      document.removeEventListener('dragover', (e) => e.preventDefault())
    }
  }, [])

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // 检查文件类型
      const allowedTypes = ['video/mp4', 'video/mov', 'video/avi']
      if (!allowedTypes.includes(file.type)) {
        alert('不支持的视频格式！请选择 MP4、MOV 或 AVI 格式的视频文件。')
        return
      }
      
      // 检查文件大小 (2GB = 2 * 1024 * 1024 * 1024 bytes)
      const maxSize = 2 * 1024 * 1024 * 1024
      if (file.size > maxSize) {
        alert('视频文件太大！请选择小于 2GB 的文件。')
        return
      }
      
      console.log('Video file uploaded:', file.name, file.type, formatFileSize(file.size))
      setVideoFile(file)
    }
  }

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // 检查文件类型
      const allowedTypes = ['audio/mp3', 'audio/wav', 'audio/aac', 'audio/mpeg']
      if (!allowedTypes.includes(file.type)) {
        alert('不支持的音频格式！请选择 MP3、WAV 或 AAC 格式的音频文件。')
        return
      }
      
      // 检查文件大小 (500MB = 500 * 1024 * 1024 bytes)
      const maxSize = 500 * 1024 * 1024
      if (file.size > maxSize) {
        alert('音频文件太大！请选择小于 500MB 的文件。')
        return
      }
      
      console.log('Audio file uploaded:', file.name, file.type, formatFileSize(file.size))
      setAudioFile(file)
      setIsAudioPlaying(false)
    }
  }


  const handleSubmit = async () => {
    if (!projectName || !videoFile || !audioFile) {
      alert('请完整填写项目信息并上传文件')
      return
    }

    setIsProcessing(true)
    
    // 模拟项目创建和处理
    setTimeout(() => {
      const projectId = Math.random().toString(36).substr(2, 9)
      navigate(`/project/${projectId}`)
    }, 2000)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDuration = (_file: File) => {
    // 这里应该实际读取文件时长，目前返回模拟值
    return '02:30'
  }

  // 处理覆盖层文件拖拽
  const handleOverlayDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    setShowDragOverlay(false)
    setDragOverlayType(null)
    
    const files = e.dataTransfer.files
    const file = files[0]
    
    if (file && dragOverlayType === 'video') {
      // 检查文件类型
      const allowedTypes = ['video/mp4', 'video/mov', 'video/avi']
      if (!allowedTypes.includes(file.type)) {
        alert('不支持的视频格式！请选择 MP4、MOV 或 AVI 格式的视频文件。')
        return
      }
      
      // 检查文件大小 (2GB = 2 * 1024 * 1024 * 1024 bytes)
      const maxSize = 2 * 1024 * 1024 * 1024
      if (file.size > maxSize) {
        alert('视频文件太大！请选择小于 2GB 的文件。')
        return
      }
      
      console.log('Video file dropped:', file.name, file.type, formatFileSize(file.size))
      setVideoFile(file)
    } else if (file && dragOverlayType === 'audio') {
      // 检查文件类型
      const allowedTypes = ['audio/mp3', 'audio/wav', 'audio/aac', 'audio/mpeg']
      if (!allowedTypes.includes(file.type)) {
        alert('不支持的音频格式！请选择 MP3、WAV 或 AAC 格式的音频文件。')
        return
      }
      
      // 检查文件大小 (500MB = 500 * 1024 * 1024 bytes)
      const maxSize = 500 * 1024 * 1024
      if (file.size > maxSize) {
        alert('音频文件太大！请选择小于 500MB 的文件。')
        return
      }
      
      console.log('Audio file dropped:', file.name, file.type, formatFileSize(file.size))
      setAudioFile(file)
      setIsAudioPlaying(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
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
          <h1 className="text-3xl font-bold text-foreground mb-2">创建新项目</h1>
          <p className="text-muted-foreground">上传视频和音频文件来创建口型同步项目</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左侧：文件上传 */}
          <div className="space-y-6">
            {/* 项目名称 */}
            <Card>
              <CardHeader>
                <CardTitle>项目信息</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <label htmlFor="projectName" className="text-sm font-medium">
                    项目名称
                  </label>
                  <Input
                    id="projectName"
                    placeholder="输入项目名称"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 视频上传 */}
            <Card>
              <CardHeader>
                <CardTitle>上传视频文件</CardTitle>
              </CardHeader>
              <CardContent>
                {!videoFile ? (
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-gray-400 transition-colors"
                    onClick={() => videoInputRef.current?.click()}
                  >
                    <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">[视频] 拖拽视频到这里</p>
                    <p className="text-sm text-muted-foreground mb-4">或点击选择文件</p>
                    <p className="text-xs text-muted-foreground">
                      支持: MP4, MOV, AVI (最大2GB)
                    </p>
                  </div>
                ) : (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <Video className="h-8 w-8 text-primary" />
                        <div>
                          <p className="font-medium">{videoFile.name}</p>
                          <p className="text-sm text-muted-foreground">
                            大小: {formatFileSize(videoFile.size)} • 时长: {formatDuration(videoFile)}
                          </p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Play className="h-4 w-4 mr-1" />
                          预览
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setVideoFile(null)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <video 
                      className="w-full rounded-md"
                      controls
                      style={{ maxHeight: '200px' }}
                    >
                      <source src={URL.createObjectURL(videoFile)} type="video/mp4" />
                      您的浏览器不支持视频播放。
                    </video>
                  </div>
                )}
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="hidden"
                />
              </CardContent>
            </Card>

            {/* 音频上传 */}
            <Card>
              <CardHeader>
                <CardTitle>上传音频文件</CardTitle>
              </CardHeader>
              <CardContent>
                {!audioFile ? (
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-gray-400 transition-colors"
                    onClick={() => audioInputRef.current?.click()}
                  >
                    <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">[音频] 拖拽音频到这里</p>
                    <p className="text-sm text-muted-foreground mb-4">或点击选择文件</p>
                    <p className="text-xs text-muted-foreground">
                      支持: MP3, WAV, AAC (最大500MB)
                    </p>
                  </div>
                ) : (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <Music className="h-8 w-8 text-primary" />
                        <div>
                          <p className="font-medium">{audioFile.name}</p>
                          <p className="text-sm text-muted-foreground">
                            大小: {formatFileSize(audioFile.size)} • 时长: {formatDuration(audioFile)}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          if (audioPlayerRef.current) {
                            audioPlayerRef.current.pause()
                          }
                          setAudioFile(null)
                          setIsAudioPlaying(false)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <audio 
                      ref={audioPlayerRef}
                      className="w-full"
                      controls
                      onEnded={() => setIsAudioPlaying(false)}
                      onPause={() => setIsAudioPlaying(false)}
                      onPlay={() => setIsAudioPlaying(true)}
                    >
                      <source src={URL.createObjectURL(audioFile)} type="audio/mpeg" />
                      您的浏览器不支持音频播放。
                    </audio>
                  </div>
                )}
                
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  className="hidden"
                />
              </CardContent>
            </Card>
          </div>

          {/* 右侧：使用提示和处理选项 */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>使用提示</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <p className="text-sm">
                    <strong>提示：</strong>建议音频时长与视频保持一致，以获得最佳同步效果
                  </p>
                  
                  <div>
                    <h4 className="font-medium text-sm mb-2">支持的文件格式：</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• 视频: MP4, MOV, AVI</li>
                      <li>• 音频: MP3, WAV, AAC</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-2">注意：文件大小限制：</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• 视频: 最大2GB</li>
                      <li>• 音频: 最大500MB</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-2">预计处理时间：</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• 短视频(1-5分钟): 5-15分钟</li>
                      <li>• 中等视频(5-15分钟): 15-45分钟</li>
                      <li>• 长视频(15分钟以上): 1-3小时</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>处理选项</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">输出质量</label>
                    <select className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm">
                      <option value="high">高质量 (推荐)</option>
                      <option value="medium">中等质量</option>
                      <option value="low">快速处理</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">语言设置</label>
                    <select className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm">
                      <option value="auto">自动检测</option>
                      <option value="zh">中文</option>
                      <option value="en">英语</option>
                      <option value="ja">日语</option>
                      <option value="ko">韩语</option>
                      <option value="fr">法语</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button 
              className="w-full" 
              size="lg"
              onClick={handleSubmit}
              disabled={!projectName || !videoFile || !audioFile || isProcessing}
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  创建项目中...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  开始处理
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* 全屏拖拽覆盖层 */}
      {showDragOverlay && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex flex-col"
          onDrop={handleOverlayDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          {/* 视频区域 - 上半部分 */}
          <div className={`flex-1 flex items-center justify-center ${dragOverlayType === 'video' ? 'bg-primary/20' : 'bg-gray-500/20'}`}>
            <div className="bg-white rounded-2xl shadow-2xl p-12 max-w-md w-full mx-4 text-center border-4 border-dashed border-primary">
              <Video className="h-20 w-20 text-primary mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">拖拽视频文件到此处</h3>
              <p className="text-gray-600 mb-2">支持格式: MP4, MOV, AVI</p>
              <p className="text-gray-500 text-sm">最大文件大小: 2GB</p>
            </div>
          </div>
          
          {/* 分隔线 */}
          <div className="h-px bg-white/30"></div>
          
          {/* 音频区域 - 下半部分 */}
          <div className={`flex-1 flex items-center justify-center ${dragOverlayType === 'audio' ? 'bg-primary/20' : 'bg-gray-500/20'}`}>
            <div className="bg-white rounded-2xl shadow-2xl p-12 max-w-md w-full mx-4 text-center border-4 border-dashed border-primary">
              <Music className="h-20 w-20 text-primary mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">拖拽音频文件到此处</h3>
              <p className="text-gray-600 mb-2">支持格式: MP3, WAV, AAC</p>
              <p className="text-gray-500 text-sm">最大文件大小: 500MB</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateProjectPage