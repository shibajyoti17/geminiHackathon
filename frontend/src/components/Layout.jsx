import { Outlet, Link, useLocation } from 'react-router-dom'
import { BookOpen, Target, Trophy, Settings, Home, LogOut, User } from 'lucide-react'
import { motion } from 'framer-motion'
import ChatPanel from './ChatPanel'
import { useAuth } from '../contexts/AuthContext'

function Layout() {
  const location = useLocation()
  const { user, logout } = useAuth()
  
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/read', icon: BookOpen, label: 'Read' },
    { path: '/practice', icon: Target, label: 'Practice' },
    { path: '/progress', icon: Trophy, label: 'Progress' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <motion.div
                className="text-4xl"
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                📚
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-primary">ReadBuddy</h1>
                <p className="text-sm text-mutedText">Your Reading Friend</p>
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map(({ path, icon: Icon, label }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200 ${
                    location.pathname === path
                      ? 'bg-primary text-white'
                      : 'text-mutedText hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{label}</span>
                </Link>
              ))}
              
              {/* User Profile Dropdown */}
              <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200">
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-xl">
                  <User size={18} className="text-primary" />
                  <span className="text-sm font-medium text-gray-700">{user?.name || 'User'}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  title="Logout"
                >
                  <LogOut size={18} />
                  <span className="text-sm font-medium">Logout</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="flex justify-around py-2">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                location.pathname === path
                  ? 'text-primary'
                  : 'text-mutedText'
              }`}
            >
              <Icon size={24} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* Disclaimer Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-6 mb-20 md:mb-0">
        <div className="bg-gentleBlue rounded-xl p-4 text-center">
          <p className="text-sm text-mutedText">
            📖 ReadBuddy is an educational tool to support reading practice. 
            It is not a diagnostic or medical tool.
          </p>
        </div>
      </footer>

      {/* Chat Panel */}
      <ChatPanel />
    </div>
  )
}

export default Layout

