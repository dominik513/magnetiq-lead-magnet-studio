import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  FolderKanban,
  LibraryBig,
  FileCheck2,
  Clock,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  TrendingUp,
  BookOpen,
  ListChecks,
  FileSpreadsheet,
  GraduationCap,
  BarChart3,
  PenLine,
  Plus,
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import { FORMAT_LABELS } from '@/lib/types'
import { formatDateShort, timeAgo, truncate } from '@/lib/utils'
import { TEMPLATES } from '@/lib/templates'
import type { Project } from '@/lib/types'

const iconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  ListChecks, BookOpen, FileSpreadsheet, GraduationCap, BarChart3, PenLine,
}

export function Dashboard() {
  const { projects, deleteProject, duplicateProject } = useApp()
  const navigate = useNavigate()
  const recent = [...projects].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 4)
  const popularTemplates = TEMPLATES.slice(0, 3)

  const stats = [
    { label: 'Создано проектов', value: projects.length, icon: FolderKanban, color: 'text-brand-600', bg: 'bg-brand-50' },
    { label: 'Шаблонов в библиотеке', value: TEMPLATES.length, icon: LibraryBig, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Сохранённых материалов', value: projects.filter((p) => p.blocks.length > 3).length, icon: FileCheck2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-600 mb-1">Добро пожаловать в MAGNETIQ</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">Превратите знания в клиентов</h1>
          <p className="text-ink-500 mt-2 max-w-2xl">Создавайте профессиональные лид-магниты, которые привлекают аудиторию, демонстрируют экспертизу и помогают продавать.</p>
        </div>
        <button onClick={() => navigate('/create')} className="btn-primary self-start sm:self-auto">
          <Sparkles className="w-4 h-4" />
          Создать лид-магнит
        </button>
      </div>

      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-ink-900 text-white p-6 sm:p-8 lg:p-10">
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #7257E8 0, transparent 35%), radial-gradient(circle at 80% 30%, #4F46E5 0, transparent 30%), radial-gradient(circle at 60% 80%, #A78BFA 0, transparent 25%)' }} />
        <div className="absolute right-6 top-6 hidden lg:grid grid-cols-2 gap-3 opacity-90">
          {['Чек-лист', 'Гайд', 'Шаблон', 'Мини-курс'].map((t, i) => (
            <div key={t} className="w-36 bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-3" style={{ transform: `translateY(${i % 2 === 0 ? 0 : 12}px)` }}>
              <div className="w-6 h-6 rounded-md bg-white/20 mb-2" />
              <div className="h-2 w-16 bg-white/40 rounded mb-1.5" />
              <div className="h-1.5 w-20 bg-white/20 rounded mb-1" />
              <div className="h-1.5 w-14 bg-white/20 rounded" />
              <div className="mt-3 text-[10px] text-white/70 font-medium">{t}</div>
            </div>
          ))}
        </div>
        <div className="relative max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/10 rounded-full text-xs font-medium text-white/90 mb-4">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            Визуальный конструктор лид-магнитов
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight mb-3">
            От идеи до готового <span className="text-brand-300">лид-магнита</span> за минуты
          </h2>
          <p className="text-white/75 text-sm sm:text-base leading-relaxed mb-6 max-w-lg">
            Собирайте материалы в визуальном редакторе, оформляйте их в фирменном стиле и экспортируйте в PDF — без дизайнеров и долгой подготовки.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => navigate('/create')} className="inline-flex items-center gap-2 px-5 py-3 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-xl transition-colors">
              <Sparkles className="w-4 h-4" />
              Создать лид-магнит
            </button>
            <button onClick={() => navigate('/templates')} className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/15 text-white font-medium rounded-xl border border-white/15 transition-colors">
              Смотреть шаблоны
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="card p-5 flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl ${s.bg} ${s.color} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-ink-900 tracking-tight">{s.value}</div>
                <div className="text-sm text-ink-500">{s.label}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent projects */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-ink-900">Последние проекты</h2>
            <p className="text-sm text-ink-500">Продолжайте работу над материалами</p>
          </div>
          <button onClick={() => navigate('/projects')} className="text-sm font-medium text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
            Все проекты <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="w-14 h-14 bg-brand-50 text-brand-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderKanban className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900 mb-1">У вас пока нет проектов</h3>
            <p className="text-ink-500 text-sm mb-5 max-w-sm mx-auto">Создайте первый лид-магнит — это займёт всего пару минут.</p>
            <button onClick={() => navigate('/create')} className="btn-primary">
              <Plus className="w-4 h-4" /> Создать первый проект
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {recent.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onOpen={() => navigate(`/editor/${p.id}`)}
                onDuplicate={() => duplicateProject(p.id)}
                onDelete={() => { if (confirm(`Удалить проект «${p.name}»?`)) deleteProject(p.id) }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Popular templates */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-ink-900">Популярные шаблоны</h2>
            <p className="text-sm text-ink-500">Начните с готовой структуры</p>
          </div>
          <button onClick={() => navigate('/templates')} className="text-sm font-medium text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
            Библиотека <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {popularTemplates.map((t) => {
            const Icon = iconMap[t.icon] || ListChecks
            return (
              <button
                key={t.id}
                onClick={() => navigate(`/create?template=${t.id}`)}
                className="card p-5 text-left hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${t.color}15`, color: t.color }}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-ink-400 bg-ink-50 px-2 py-1 rounded-md">{t.category}</span>
                </div>
                <h3 className="font-semibold text-ink-900 mb-1.5 group-hover:text-brand-700 transition-colors">{t.name}</h3>
                <p className="text-sm text-ink-500 leading-relaxed mb-4">{truncate(t.description, 90)}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600">
                  Использовать шаблон <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Tip banner */}
      <div className="card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 border-brand-100 bg-gradient-to-r from-brand-50/60 to-white">
        <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-ink-900">Совет: сильный лид-магнит решает одну конкретную проблему</h3>
          <p className="text-sm text-ink-500 mt-0.5">Чем конкретнее тема и результат — тем выше конверсия в подписку или заявку.</p>
        </div>
        <button onClick={() => navigate('/create')} className="btn-secondary text-sm shrink-0">
          Создать материал
        </button>
      </div>
    </div>
  )
}

function ProjectCard({ project, onOpen, onDuplicate, onDelete }: { project: Project; onOpen: () => void; onDuplicate: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="card group hover:shadow-card-hover transition-all duration-200 overflow-hidden flex flex-col">
      <button onClick={onOpen} className="block w-full text-left">
        <div className="h-32 relative overflow-hidden" style={{ backgroundColor: `${project.thumbnailColor}12` }}>
          <div className="absolute inset-0 p-4">
            <div className="bg-white/90 backdrop-blur rounded-lg border border-white shadow-sm h-full p-3 overflow-hidden">
              <div className="h-2 w-3/4 rounded bg-ink-800/20 mb-2" />
              <div className="h-1.5 w-full rounded bg-ink-800/10 mb-1" />
              <div className="h-1.5 w-5/6 rounded bg-ink-800/10 mb-1" />
              <div className="h-1.5 w-2/3 rounded bg-ink-800/10 mb-2.5" />
              <div className="flex gap-1.5">
                <div className="h-4 w-10 rounded" style={{ backgroundColor: `${project.thumbnailColor}30` }} />
                <div className="h-4 w-8 rounded bg-ink-100" />
              </div>
            </div>
          </div>
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-semibold bg-white/90 text-ink-700 border border-white shadow-sm">
              {FORMAT_LABELS[project.format]}
            </span>
          </div>
        </div>
      </button>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <button onClick={onOpen} className="font-semibold text-ink-900 text-[15px] leading-snug text-left hover:text-brand-700 transition-colors line-clamp-2">
            {project.name}
          </button>
          <div className="relative" ref={ref}>
            <button onClick={() => setOpen((v) => !v)} className="p-1 -mr-1 text-ink-400 hover:text-ink-700 hover:bg-ink-100 rounded-md transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {open && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-ink-100 rounded-xl shadow-card-hover p-1 z-10 animate-slide-in">
                <button onClick={() => { onOpen(); setOpen(false) }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <Pencil className="w-4 h-4 text-ink-400" /> Редактировать
                </button>
                <button onClick={() => { onDuplicate(); setOpen(false) }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <Copy className="w-4 h-4 text-ink-400" /> Дублировать
                </button>
                <div className="my-1 h-px bg-ink-100" />
                <button onClick={() => { onDelete(); setOpen(false) }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-lg">
                  <Trash2 className="w-4 h-4" /> Удалить
                </button>
              </div>
            )}
          </div>
        </div>
        <p className="text-sm text-ink-500 line-clamp-2 mb-4 flex-1">{project.description}</p>
        <div className="flex items-center justify-between text-[11px] text-ink-400 pt-3 border-t border-ink-100">
          <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{timeAgo(project.updatedAt)}</span>
          <span>{formatDateShort(project.createdAt)}</span>
        </div>
      </div>
    </div>
  )
}
