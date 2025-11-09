import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Video, Globe, Plus, Download, Trash2, Eye } from 'lucide-react'

// 模拟项目数据
const mockProjects = [
  {
    id: '1',
    name: '项目名称1',
    status: 'processing',
    progress: 60,
    language: '英语',
    createdAt: '2024-11-05',
    estimatedCompletion: '1小时后'
  },
  {
    id: '2',
    name: '项目名称2',
    status: 'completed',
    progress: 100,
    language: '中文',
    createdAt: '2024-11-04',
    completedAt: '2024-11-04'
  },
  {
    id: '3',
    name: '项目名称3',
    status: 'pending',
    progress: 0,
    language: '日语',
    createdAt: '2024-11-05',
    estimatedCompletion: '等待开始'
  },
]

const DashboardPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [languageFilter, setLanguageFilter] = useState('all')
  const navigate = useNavigate()

  const getStatusText = (status: string) => {
    switch (status) {
      case 'processing': return '处理中'
      case 'completed': return '已完成'
      case 'pending': return '待处理'
      case 'failed': return '失败'
      default: return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing': return 'text-orange-600 bg-orange-100'
      case 'completed': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-gray-600 bg-gray-100'
      case 'failed': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const filteredProjects = mockProjects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    const matchesLanguage = languageFilter === 'all' || project.language === languageFilter
    return matchesSearch && matchesStatus && matchesLanguage
  })

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* 头部 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">项目列表</h1>
          <p className="text-muted-foreground">管理您的视频口型同步项目</p>
        </div>

        {/* 操作栏 */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Button 
            onClick={() => navigate('/create')}
            className="sm:w-auto w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            新建项目
          </Button>
          
          <div className="flex flex-1 gap-4">
            <Input
              placeholder="搜索项目..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            
            <select 
              className="px-3 py-2 border border-input bg-background rounded-md text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">状态: 全部</option>
              <option value="pending">待处理</option>
              <option value="processing">处理中</option>
              <option value="completed">已完成</option>
              <option value="failed">失败</option>
            </select>

            <select 
              className="px-3 py-2 border border-input bg-background rounded-md text-sm"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
            >
              <option value="all">语言: 全部</option>
              <option value="英语">英语</option>
              <option value="中文">中文</option>
              <option value="日语">日语</option>
              <option value="韩语">韩语</option>
              <option value="法语">法语</option>
            </select>
          </div>
        </div>

        {/* 项目列表 */}
        <div className="space-y-4">
          {filteredProjects.map((project) => (
            <Card key={project.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Video className="h-8 w-8 text-primary" />
                    <div>
                      <h3 className="font-semibold text-lg">{project.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        创建时间: {project.createdAt}
                        {project.completedAt && ` • 完成时间: ${project.completedAt}`}
                        {project.estimatedCompletion && project.status !== 'completed' && 
                          ` • 预计完成: ${project.estimatedCompletion}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{project.language}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                        {getStatusText(project.status)}
                      </span>
                    </div>

                    <div className="w-32">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-muted-foreground">进度</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      {project.status === 'completed' ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/preview/${project.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            预览
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                          >
                            <Download className="h-4 w-4 mr-1" />
                            下载
                          </Button>
                        </>
                      ) : project.status === 'processing' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/project/${project.id}`)}
                        >
                          查看
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/project/${project.id}`)}
                        >
                          开始
                        </Button>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">暂无项目</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || statusFilter !== 'all' || languageFilter !== 'all' 
                  ? '没有找到符合条件的项目' 
                  : '开始创建您的第一个视频口型同步项目'}
              </p>
              <Button onClick={() => navigate('/create')}>
                <Plus className="mr-2 h-4 w-4" />
                新建项目
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default DashboardPage