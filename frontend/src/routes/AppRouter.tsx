import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { LoadingState } from '@/components/ui/Primitives'
import { useAuth } from '@/hooks/useAuth'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { ForgotPasswordPage, LoginPage, RegisterPage } from '@/pages/AuthPages'
import { DashboardPage } from '@/pages/DashboardPage'
import { EvidenceExplorerPage } from '@/pages/EvidenceExplorerPage'
import { HistoryPage } from '@/pages/HistoryPage'
import { InvestigationWorkspacePage } from '@/pages/InvestigationWorkspacePage'
import { LandingPage } from '@/pages/LandingPage'
import { NewVerificationPage } from '@/pages/NewVerificationPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { VerdictPage } from '@/pages/VerdictPage'

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <LoadingState label="Authenticating session..." />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Outlet />
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/verify" element={<NewVerificationPage />} />
          <Route path="/investigations/:id" element={<InvestigationWorkspacePage />} />
          <Route path="/evidence" element={<EvidenceExplorerPage />} />
          <Route path="/verdicts/:queryId" element={<VerdictPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
