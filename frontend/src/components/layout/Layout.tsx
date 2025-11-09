import React from 'react'
import { Outlet } from 'react-router-dom'

interface LayoutProps {
  children?: React.ReactNode
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background font-sans">
      {children || <Outlet />}
    </div>
  )
}

export default Layout