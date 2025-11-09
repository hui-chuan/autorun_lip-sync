import React, { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Play, Pause, RotateCcw, Download, Volume2, VolumeX } from 'lucide-react'

const PreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  
  const [isOriginalPlaying, setIsOriginalPlaying] = useState(false)
  const [, setIsProcessedPlaying] = useState(false)
  const [originalTime, setOriginalTime] = useState(0)
  const [, setProcessedTime] = useState(0)
  const [originalVolume, setOriginalVolume] = useState(80)
  const [processedVolume, setProcessedVolume] = useState(80)
  const [originalMuted, setOriginalMuted] = useState(false)
  const [processedMuted, setProcessedMuted] = useState(false)
  
  const originalVideoRef = useRef<HTMLVideoElement>(null)
  const processedVideoRef = useRef<HTMLVideoElement>(null)

  // 模拟项目数据
  const projectData = {
    id: id,
    name: '我的视频项目',
    originalVideo: '', // 原始视频URL
    processedVideo: '', // 处理后视频URL
    duration: 150 // 2:30
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleOriginalPlay = () => {
    if (originalVideoRef.current) {
      if (isOriginalPlaying) {
        originalVideoRef.current.pause()
      } else {
        originalVideoRef.current.play()
      }
      setIsOriginalPlaying(!isOriginalPlaying)
    }
  }

  // const handleProcessedPlay = () => {
  //   if (processedVideoRef.current) {
  //     if (isProcessedPlaying) {
  //       processedVideoRef.current.pause()
  //       if (syncEnabled && originalVideoRef.current) {
  //         originalVideoRef.current.pause()
  //         setIsOriginalPlaying(false)
  //       }
  //     } else {
  //       processedVideoRef.current.play()
  //       if (syncEnabled && originalVideoRef.current) {
  //         originalVideoRef.current.currentTime = processedVideoRef.current.currentTime
  //         originalVideoRef.current.play()
  //         setIsOriginalPlaying(true)
  //       }
  //     }
  //     setIsProcessedPlaying(!isProcessedPlaying)
  //   }
  // }

  const handleRestart = () => {
    if (originalVideoRef.current) {
      originalVideoRef.current.currentTime = 0
      setOriginalTime(0)
    }
    if (processedVideoRef.current) {
      processedVideoRef.current.currentTime = 0
      setProcessedTime(0)
    }
  }

  const handleTimeUpdate = (video: 'original' | 'processed', time: number) => {
    if (video === 'original') {
      setOriginalTime(time)
    } else {
      setProcessedTime(time)
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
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
          <h1 className="text-3xl font-bold text-foreground mb-2">预览对比</h1>
          <p className="text-muted-foreground">
            {projectData.name} - 查看口型同步效果
          </p>
        </div>

        {/* 控制面板 */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <Button
                  onClick={handleOriginalPlay}
                  variant="outline"
                  size="lg"
                >
                  {isOriginalPlaying ? (
                    <Pause className="h-5 w-5 mr-2" />
                  ) : (
                    <Play className="h-5 w-5 mr-2" />
                  )}
                  {isOriginalPlaying ? '暂停' : '播放'}
                </Button>
                
                <Button
                  onClick={handleRestart}
                  variant="outline"
                  size="lg"
                >
                  <RotateCcw className="h-5 w-5 mr-2" />
                  重新开始
                </Button>

              </div>

              <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">
                  {formatTime(originalTime)} / {formatTime(projectData.duration)}
                </span>
                
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  下载结果
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 视频对比 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 原始视频 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>原始视频</span>
                <span className="text-sm font-normal text-muted-foreground">
                  查看原始效果
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative bg-gray-900 rounded-lg overflow-hidden">
                  <video
                    ref={originalVideoRef}
                    className="w-full h-auto"
                    style={{ aspectRatio: '16/9' }}
                    onTimeUpdate={(e) => handleTimeUpdate('original', e.currentTarget.currentTime)}
                    onPlay={() => setIsOriginalPlaying(true)}
                    onPause={() => setIsOriginalPlaying(false)}
                    muted={originalMuted}
                  >
                    <source src="#" type="video/mp4" />
                    您的浏览器不支持视频播放。
                  </video>
                  
                  {/* 视频播放控制 */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
                    <div className="text-white text-center mb-2">
                      [视频播放]
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white/20"
                        onClick={() => setOriginalMuted(!originalMuted)}
                      >
                        {originalMuted ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </Button>
                      
                      <div className="flex-1 flex items-center space-x-2">
                        <span className="text-sm text-white">[音量]</span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={originalVolume}
                          onChange={(e) => setOriginalVolume(Number(e.target.value))}
                          className="flex-1"
                        />
                        <span className="text-sm text-white">{originalVolume}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 处理后视频 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>处理后视频</span>
                <span className="text-sm font-normal text-muted-foreground">
                  查看口型同步效果
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative bg-gray-900 rounded-lg overflow-hidden">
                  <video
                    ref={processedVideoRef}
                    className="w-full h-auto"
                    style={{ aspectRatio: '16/9' }}
                    onTimeUpdate={(e) => handleTimeUpdate('processed', e.currentTarget.currentTime)}
                    onPlay={() => setIsProcessedPlaying(true)}
                    onPause={() => setIsProcessedPlaying(false)}
                    muted={processedMuted}
                  >
                    <source src="#" type="video/mp4" />
                    您的浏览器不支持视频播放。
                  </video>
                  
                  {/* 视频播放控制 */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
                    <div className="text-white text-center mb-2">
                      [视频播放]
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white/20"
                        onClick={() => setProcessedMuted(!processedMuted)}
                      >
                        {processedMuted ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </Button>
                      
                      <div className="flex-1 flex items-center space-x-2">
                        <span className="text-sm text-white">[音量]</span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={processedVolume}
                          onChange={(e) => setProcessedVolume(Number(e.target.value))}
                          className="flex-1"
                        />
                        <span className="text-sm text-white">{processedVolume}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 使用说明 */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>使用说明</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h4 className="font-medium mb-2">对比查看</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• 左侧显示原始视频效果</li>
                  <li>• 右侧显示口型同步后的效果</li>
                  <li>• 可以单独或同步播放进行对比</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">播放控制</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• 点击播放按钮开始/暂停播放</li>
                  <li>• 可独立控制每个视频的播放</li>
                  <li>• 可独立调节音量或静音</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default PreviewPage