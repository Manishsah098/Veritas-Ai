import React from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  FileSearch,
  History,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  ShieldCheck,
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuth } from '@/hooks/useAuth'
import { veritasApi } from '@/services/veritasApi'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/verify', label: 'New Verification', icon: PlusCircle },
  { to: '/evidence', label: 'Evidence Explorer', icon: FileSearch },
  { to: '/history', label: 'History & Audit', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const { data: agentStatus } = useQuery({
    queryKey: ['agents', 'status'],
    queryFn: veritasApi.getAgentsStatus,
    staleTime: 60_000,
  })

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          <Link to="/dashboard" className="text-base font-semibold tracking-tight text-slate-900">
            VERITAS <span className="text-blue-600">AI</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 border border-blue-200/70'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Agent Bus</span>
              <span
                className={clsx(
                  'inline-flex items-center gap-1.5 font-medium',
                  agentStatus?.configured ? 'text-emerald-600' : 'text-violet-600'
                )}
              >
                <span
                  className={clsx(
                    'h-2 w-2 rounded-full',
                    agentStatus?.configured ? 'bg-emerald-500' : 'bg-violet-500'
                  )}
                />
                {agentStatus?.configured ? 'Connected' : 'Not Connected'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-900">{user?.full_name}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6 md:hidden">
          <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            VERITAS AI
          </Link>
          <button onClick={handleLogout} className="text-xs text-slate-600 hover:text-slate-900">
            Sign out
          </button>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
