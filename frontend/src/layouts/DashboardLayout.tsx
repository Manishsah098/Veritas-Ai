import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  FileSearch,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Settings,
  X,
} from 'lucide-react'
import { clsx } from 'clsx'
import { VeritasLogo } from '@/components/ui/VeritasLogo'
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
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const { data: agentStatus } = useQuery({
    queryKey: ['agents', 'status'],
    queryFn: veritasApi.getAgentsStatus,
    staleTime: 60_000,
  })

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const initials = (user?.full_name || user?.email || 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="relative flex min-h-screen bg-obsidian-950 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-veritas-grid opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-0 top-0 h-[420px] w-[620px] rounded-full bg-indigo-600/10 blur-[120px]"
      />

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={clsx(
          'relative z-20 hidden flex-col border-r border-slate-800/80 bg-obsidian-900/80 backdrop-blur-xl transition-all duration-200 md:flex',
          collapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        <div
          className={clsx(
            'flex h-16 items-center border-b border-slate-800/80',
            collapsed ? 'justify-center px-2' : 'justify-between px-5'
          )}
        >
          <Link to="/dashboard" aria-label="VERITAS AI Dashboard">
            <VeritasLogo compact={collapsed} />
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="Collapse sidebar"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center rounded-xl text-sm font-medium transition-all duration-150',
                    collapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5',
                    isActive
                      ? 'border border-blue-400/25 bg-gradient-to-r from-blue-600/20 to-indigo-600/15 text-blue-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="space-y-3 border-t border-slate-800/80 p-3">
          {!collapsed && (
            <div className="rounded-xl border border-slate-800/90 bg-obsidian-950/70 px-3 py-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Agent Bus</span>
                <span
                  className={clsx(
                    'inline-flex items-center gap-1.5 font-medium',
                    agentStatus?.configured ? 'text-emerald-400' : 'text-violet-300'
                  )}
                >
                  <span
                    className={clsx(
                      'h-2 w-2 rounded-full',
                      agentStatus?.configured ? 'bg-emerald-400' : 'bg-violet-400 animate-pulse'
                    )}
                  />
                  {agentStatus?.configured ? 'Connected' : 'Not Connected'}
                </span>
              </div>
            </div>
          )}

          <div
            className={clsx(
              'flex items-center gap-2.5 rounded-xl p-1.5',
              collapsed ? 'flex-col justify-center' : 'justify-between'
            )}
          >
            <div className={clsx('flex min-w-0 items-center gap-2.5', collapsed && 'justify-center')}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-400/30 bg-gradient-to-br from-blue-600/30 to-violet-600/30 text-xs font-semibold text-blue-100">
                {initials}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-100">{user?.full_name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-slate-800 bg-obsidian-900 p-4">
            <div className="flex items-center justify-between pb-4">
              <VeritasLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium',
                        isActive
                          ? 'border border-blue-400/25 bg-blue-600/15 text-blue-200'
                          : 'text-slate-300 hover:bg-white/5'
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-obsidian-950 py-2.5 text-sm font-medium text-slate-200"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-800/80 bg-obsidian-950/75 px-4 backdrop-blur-xl md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-slate-800 p-1.5 text-slate-300"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/dashboard">
            <VeritasLogo />
          </Link>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-9">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
