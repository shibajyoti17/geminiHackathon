import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, createContext } from 'react'
import Home from './pages/Home'
import Reading from './pages/Reading'
import Practice from './pages/Practice'
import Progress from './pages/Progress'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Layout from './components/Layout'
import { AuthProvider, useAuth } from './contexts/AuthContext'

// User context for preferences and state
export const UserContext = createContext(null)

// Protected Route Component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="text-xl text-primary">Loading...</div>
    </div>
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />
}

function AppContent() {
  const [user, setUser] = useState({
    id: 1,
    name: 'Reader',
    preferences: {
      fontFamily: 'Atkinson Hyperlegible',
      fontSize: 1.25,
      letterSpacing: 0.12,
      lineHeight: 2,
      backgroundColor: '#fffef0',
      textColor: '#2c2c2c',
    }
  })

  const updatePreferences = (newPrefs) => {
    setUser(prev => ({
      ...prev,
      preferences: { ...prev.preferences, ...newPrefs }
    }))
  }

  return (
    <UserContext.Provider value={{ user, setUser, updatePreferences }}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Protected routes */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Home />} />
          <Route path="read" element={<Reading />} />
          <Route path="practice" element={<Practice />} />
          <Route path="progress" element={<Progress />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </UserContext.Provider>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

