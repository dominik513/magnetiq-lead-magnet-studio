import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Sparkles,
  FolderKanban,
  LibraryBig,
  PenTool,
  Settings,
  Search,
  Plus,
  Bell,
  Menu,
  X,
  Zap,
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Обзор', icon: LayoutDashboard },
  { to: '/create', label: 'Создать лид-магнит', icon: Sparkles },
  { to: '/projects', label: 'Мои проекты', icon: FolderKanban },
  { to: '/templates', label: 'Библиотека шаблонов', icon: LibraryBig },
  { to: '/editor', label: 'Конструктор', icon: PenTool },
  { to: '/settings', label: 'Настройки', icon: Settings },
]

export function AppLayout() {
  const { projects } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')

  const suggestions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return projects.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5)
  }, [search, projects])

  const pageTitle = navItems.find((n) => n.to === location.pathname)?.label || 'MAGNETIQ'

  return (
    <div className="min-h-screen bg-ink-50 flex">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-ink-900/30 backdrop-blur-[2px] z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 lg:z-auto h-screen w-[272px] bg-white border-r border-ink-100 flex flex-col shrink-0 transition-transform duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="h-[72px] px-6 flex items-center justify-between border-b border-ink-100">
          <button onClick={() => { navigate('/'); setMobileOpen(false) }} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-soft group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5" fill="currentColor" />
            </div>
            <div className="leading-none">
              <div className="font-extrabold text-[18px] tracking-tight text-ink-900">MAGNETIQ</div>
              <div className="text-[10px] tracking-[0.18em] text-ink-400 font-semibold mt-0.5">AI LEAD MAGNET STUDIO</div>
            </div>
          </button>
          <button className="lg:hidden text-ink-500 hover:text-ink-900" onClick={() => setMobileOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
          <p className="px-3 pt-3 pb-2 text-[11px] font-semibold tracking-wider text-ink-400 uppercase">Рабочее пространство</p>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => {
                  const active = isActive || (item.to === '/editor' && location.pathname.startsWith('/editor'))
                  return cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-all duration-150',
                    active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900',
                  )
                }}
              >
                {({ isActive }) => {
                  const active = isActive || (item.to === '/editor' && location.pathname.startsWith('/editor'))
                  return (
                  <>
                    <Icon className={cn('w-[18px] h-[18px]', active ? 'text-brand-500' : 'text-ink-400')} />
                    <span className="flex-1">{item.label}</span>
                    {item.to === '/projects' && projects.length > 0 && (
                      <span className={cn('text-[11px] font-semibold px-1.5 py-0.5 rounded-md min-w-[20px] text-center', active ? 'bg-brand-100 text-brand-700' : 'bg-ink-100 text-ink-500')}>
                        {projects.length}
                      </span>
                    )}
                  </>
                  )
                }}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-ink-100">
          <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl p-4 text-white relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full" />
            <div className="absolute -right-1 -bottom-6 w-20 h-20 bg-white/10 rounded-full" />
            <div className="relative">
              <div className="text-sm font-semibold mb-1">Создайте лид-магнит</div>
              <p className="text-[12px] text-white/80 leading-relaxed mb-3">За пару минут — от идеи до готового материала.</p>
              <button
                onClick={() => { navigate('/create'); setMobileOpen(false) }}
                className="w-full bg-white text-brand-700 text-sm font-semibold py-2 rounded-lg hover:bg-brand-50 transition-colors"
              >
                Начать
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="h-[72px] bg-white/80 backdrop-blur-md border-b border-ink-100 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button className="lg:hidden p-2 -ml-2 text-ink-600 hover:text-ink-900 hover:bg-ink-100 rounded-lg" onClick={() => setMobileOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block min-w-0">
              <h2 className="text-[15px] font-semibold text-ink-900 truncate">{pageTitle}</h2>
              <p className="text-[12px] text-ink-400 truncate">Студия маркетинговых лид-магнитов</p>
            </div>
          </div>

          <div className="flex-1 max-w-xl relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по проектам..."
              className="w-full pl-9 pr-4 py-2.5 bg-ink-50 border border-ink-100 rounded-xl text-sm text-ink-900 placeholder:text-ink-400 outline-none focus:bg-white focus:border-brand-300 focus:ring-4 focus:ring-brand-500/10 transition-all"
            />
            {suggestions.length > 0 && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-white border border-ink-100 rounded-xl shadow-card-hover p-1.5 animate-slide-in">
                {suggestions.map((p) => (
                  <button
                    key={p.id}
                    onMouseDown={() => { navigate(`/editor/${p.id}`); setSearch('') }}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-ink-50 flex items-center gap-3"
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.thumbnailColor }} />
                    <span className="text-sm text-ink-800 truncate flex-1">{p.name}</span>
                    <span className="text-[11px] text-ink-400 shrink-0">Открыть</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-ink-50 border border-ink-100 rounded-xl text-sm text-ink-600 mr-1">
              <FolderKanban className="w-4 h-4 text-brand-500" />
              <span className="font-medium text-ink-800">{projects.length}</span>
              <span className="text-ink-400 hidden lg:inline">проектов</span>
            </div>
            <button
              onClick={() => navigate('/create')}
              className="btn-primary !py-2 !px-3 sm:!px-4 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Новый проект</span>
            </button>
            <button className="relative p-2.5 text-ink-500 hover:text-ink-900 hover:bg-ink-100 rounded-xl transition-colors hidden sm:inline-flex">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-brand-500 rounded-full ring-2 ring-white" />
            </button>
            <button className="ml-1 w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white text-sm font-semibold flex items-center justify-center shadow-sm">
              А
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
