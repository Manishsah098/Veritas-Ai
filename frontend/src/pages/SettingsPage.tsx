import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button, Card, ErrorState } from '@/components/ui/Primitives'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/apiClient'
import { veritasApi } from '@/services/veritasApi'

export function SettingsPage() {
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()

  const [fullName, setFullName] = useState(user?.full_name || '')
  const [profileMsg, setProfileMsg] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [securityMsg, setSecurityMsg] = useState<string | null>(null)
  const [securityErr, setSecurityErr] = useState<string | null>(null)

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileMsg(null)
    await veritasApi.updateProfile({ full_name: fullName })
    await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
    setProfileMsg('Profile updated successfully.')
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setSecurityMsg(null)
    setSecurityErr(null)
    try {
      await veritasApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setSecurityMsg('Password updated and all other refresh tokens revoked.')
    } catch (err) {
      setSecurityErr(err instanceof ApiError ? err.message : 'Failed to change password')
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your researcher profile, password security, and active session.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold text-slate-900">Profile</h2>
          <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>
            {profileMsg && <p className="text-xs font-medium text-emerald-600">{profileMsg}</p>}
            <Button type="submit">Save Profile</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900">Security</h2>
          <form onSubmit={handlePasswordChange} className="mt-4 space-y-4">
            {securityErr && <ErrorState message={securityErr} />}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
              />
            </div>
            {securityMsg && <p className="text-xs font-medium text-emerald-600">{securityMsg}</p>}
            <Button type="submit" variant="secondary">
              Update Password
            </Button>
          </form>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Account Session</h2>
            <p className="text-xs text-slate-500">
              Role: <span className="font-mono font-medium text-blue-700">{user?.role}</span>
            </p>
          </div>
          <Button variant="danger" onClick={logout}>
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  )
}
