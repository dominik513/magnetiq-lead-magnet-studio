import { useEffect, useState } from 'react'
import { User, Building2, Trash2, Info, Save, ShieldCheck } from 'lucide-react'
import { useApp } from '@/context/AppContext'

const PROFILE_KEY = 'magnetiq_profile_v1'

interface Profile {
  name: string
  role: string
  company: string
}

function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { name: 'Александр', role: 'Маркетолог', company: 'Моя компания' }
}

export function SettingsPage() {
  const { projects, showToast } = useApp()
  const [profile, setProfile] = useState<Profile>(loadProfile)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setSaved(false)
  }, [profile.name, profile.role, profile.company])

  const save = () => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    setSaved(true)
    showToast('Настройки сохранены')
  }

  const clearAll = () => {
    if (!confirm('Удалить все проекты и настройки? Это действие нельзя отменить.')) return
    localStorage.removeItem('magnetiq_projects_v1')
    localStorage.removeItem('magnetiq_seeded_v1')
    localStorage.removeItem(PROFILE_KEY)
    showToast('Данные очищены. Перезагрузите страницу.', 'info')
    setTimeout(() => window.location.reload(), 600)
  }

  const stats = {
    projects: projects.length,
    blocks: projects.reduce((acc, p) => acc + p.blocks.length, 0),
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <p className="text-sm font-medium text-brand-600 mb-1">Настройки</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">Профиль и рабочее пространство</h1>
        <p className="text-ink-500 mt-2">Настройте информацию о себе и управляйте данными приложения.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-ink-900">Профиль</h2>
                <p className="text-sm text-ink-500">Эта информация используется в интерфейсе</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Имя</label>
                <input className="input-field" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Ваше имя" />
              </div>
              <div>
                <label className="label">Роль</label>
                <input className="input-field" value={profile.role} onChange={(e) => setProfile({ ...profile, role: e.target.value })} placeholder="Например: Маркетолог" />
              </div>
              <div>
                <label className="label">Компания</label>
                <input className="input-field" value={profile.company} onChange={(e) => setProfile({ ...profile, company: e.target.value })} placeholder="Название компании" />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button onClick={save} className="btn-primary">
                <Save className="w-4 h-4" /> Сохранить
              </button>
              {saved && <span className="text-sm text-emerald-600">Сохранено</span>}
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-ink-100 text-ink-600 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-ink-900">Рабочее пространство</h2>
                <p className="text-sm text-ink-500">Параметры хранения данных</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 p-4 bg-ink-50 rounded-xl border border-ink-100">
                <div className="flex gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-ink-800">Локальное хранение</p>
                    <p className="text-sm text-ink-500 mt-0.5">Проекты и настройки сохраняются в браузере (localStorage). Данные не отправляются на сервер в этой демо-версии.</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-ink-100">
                <p className="text-sm font-medium text-ink-800 mb-1">Опасная зона</p>
                <p className="text-sm text-ink-500 mb-3">Удаление всех проектов и настроек. Действие необратимо.</p>
                <button onClick={clearAll} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium text-sm transition-colors">
                  <Trash2 className="w-4 h-4" /> Очистить все данные
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold text-ink-900 mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-brand-500" /> О продукте
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-ink-500">Продукт</span>
                <span className="font-medium text-ink-800">MAGNETIQ</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-500">Версия</span>
                <span className="font-medium text-ink-800">1.0.0</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-500">Формат</span>
                <span className="font-medium text-ink-800">SaaS Demo</span>
              </div>
            </div>
            <p className="mt-4 pt-4 border-t border-ink-100 text-xs text-ink-500 leading-relaxed">
              MAGNETIQ — студия создания маркетинговых лид-магнитов. Генерация контента в этой версии работает в демонстрационном режиме (без подключения внешнего AI API).
            </p>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-ink-900 mb-4">Статистика</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Проектов</span>
                <span className="text-sm font-semibold text-ink-900">{stats.projects}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Блоков всего</span>
                <span className="text-sm font-semibold text-ink-900">{stats.blocks}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Хранилище</span>
                <span className="text-sm font-semibold text-emerald-600">localStorage</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
