import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider, useToast } from './context/ToastContext'
import { setToastHandler } from './api/client'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/admin/Dashboard'
import StationsPage from './pages/admin/StationsPage'
import UsersPage from './pages/admin/UsersPage'
import CookDashboard from './pages/cook/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'

function ToastInitializer() {
  const { showToast } = useToast()
  useEffect(() => { setToastHandler(showToast) }, [showToast])
  return null
}

function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.admin ? '/admin' : '/cook'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastProvider>
          <ToastInitializer />
          <ErrorBoundary>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<RootRedirect />} />
              <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/stations" element={<ProtectedRoute adminOnly><StationsPage /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute adminOnly><UsersPage /></ProtectedRoute>} />
              <Route path="/cook" element={<ProtectedRoute><CookDashboard /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ErrorBoundary>
        </ToastProvider>
      </BrowserRouter>
    </AuthProvider>
  )
}
