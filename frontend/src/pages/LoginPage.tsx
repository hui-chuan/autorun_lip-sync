import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (isLogin) {
      // 检查测试账号
      if (email === 'test@gmail.com' && password === 'test123') {
        console.log('登录成功 - 测试账号')
        navigate('/dashboard')
        return
      }
      
      // 其他登录逻辑
      console.log('Login attempt:', { email, password })
      if (email && password) {
        navigate('/dashboard')
      } else {
        alert('请输入正确的邮箱和密码')
      }
    } else {
      // 注册逻辑
      console.log('Register:', { email, password })
      if (email && password) {
        navigate('/dashboard')
      } else {
        alert('请完整填写注册信息')
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">视频口型同步平台</CardTitle>
          <CardDescription>
            {isLogin ? '登录您的账户' : '创建新账户'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                邮箱地址
              </label>
              <Input
                id="email"
                type="email"
                placeholder="输入您的邮箱地址"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                密码
              </label>
              <Input
                id="password"
                type="password"
                placeholder="输入您的密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="flex space-x-2">
              <Button 
                type="submit" 
                className="flex-1"
                variant={isLogin ? "default" : "outline"}
              >
                登录
              </Button>
              <Button 
                type="button" 
                className="flex-1"
                variant={!isLogin ? "default" : "outline"}
                onClick={() => setIsLogin(!isLogin)}
              >
                注册
              </Button>
            </div>
            {isLogin && (
              <div className="text-center space-y-2">
                <Button variant="link" className="text-sm text-muted-foreground">
                  忘记密码？
                </Button>
                <div className="text-xs text-muted-foreground bg-gray-50 p-3 rounded-md">
                  <div className="font-medium mb-1">测试账号</div>
                  <div>邮箱: test@gmail.com</div>
                  <div>密码: test123</div>
                </div>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default LoginPage