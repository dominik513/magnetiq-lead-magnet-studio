import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, SlidersHorizontal, FolderKanban, Pencil, Copy, Trash2, Clock, ArrowUpDown } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { FORMAT_LABELS, type LeadMagnetFormat } from '@/lib/types'
import { formatDateShort, timeAgo, truncate, cn } from '@/lib/utils'

type SortKey = 'updated' | 'created' | 'name'

export function ProjectsPage() {
  const { projects, deleteProject, duplicateProject } = useApp()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [format, setFormat] = useState<'all' | LeadMagnetFormat>('all')
  const [sort, setSort] = useState<SortKey>('updated')

  const filtered = useMemo(() => {
    let list = [...projects]
    const query = q.trim().toLowerCase()
    if (query) list = list.filter((p) => (p.name + ' ' + p.topic + ' ' + p.description).toLowerCase().includes(query))
    if (format !== 'all') list = list.filter((p) => p.format === format)
    list.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'ru')
      if (sort === 'created') return +new Date(b.createdAt) - +new Date(a.createdAt)
      return +new Date(b.updatedAt) - +new Date(a.updatedAt)
    })
    return list
  }, [projects, q, format, sort])

  const formats: { value: 'all' | LeadMagnetFormat; label: string }[] = [
    { value: 'all', label: 'Все форматы' },
    { value: 'checklist', label: 'Чек-листы' },
    { value: 'guide', label: 'Гайды' },
    { value: 'template', label: 'Шаблоны' },
    { value: 'mini-course', label: 'Мини-курсы' },
    { value: 'infographic', label: 'Инфографики' },
    { value: 'workbook', label: 'Рабочие тетради' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-600 mb-1">Мои проекты</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">Все лид-магниты</h1>
          <p className="text-ink-500 mt-2">Храните, редактируйте и переиспользуйте свои материалы.</p>
        </div>
        <button onClick={() => navigate('/create')} className="btn-primary self-start">
          <Plus className="w-4 h-4" /> Новый проект
        </button>
      </div>

      <div className="card p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по названию или теме..." className="input-field !pl-9" />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 pointer-events-none" />
            <select value={format} onChange={(e) => setFormat(e.target.value as any)} className="input-field !pl-9 sm:w-48 appearance-none pr-8">
              {formats.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>
          <div className="relative">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 pointer-events-none" />
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="input-field !pl-9 sm:w-52 appearance-none pr-8">
              <option value="updated">Сначала обновлённые</option>
              <option value="created">Сначала новые</option>
              <option value="name">По названию</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-ink-500">
        <span>Найдено: <span className="font-medium text-ink-800">{filtered.length}</span></span>
        {(q || format !== 'all') && (
          <button onClick={() => { setQ(''); setFormat('all') }} className="text-brand-600 hover:text-brand-700 font-medium">Сбросить фильтры</button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-14 h-14 bg-ink-100 text-ink-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-semibold text-ink-900 mb-1">{projects.length === 0 ? 'Проектов пока нет' : 'Ничего не найдено'}</h3>
          <p className="text-ink-500 text-sm mb-5 max-w-sm mx-auto">
            {projects.length === 0 ? 'Создайте первый лид-магнит, чтобы начать собирать библиотеку материалов.' : 'Попробуйте изменить запрос или фильтр.'}
          </p>
          {projects.length === 0 && (
            <button onClick={() => navigate('/create')} className="btn-primary"><Plus className="w-4 h-4" /> Создать проект</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div key={p.id} className="card hover:shadow-card-hover transition-all duration-200 flex flex-col overflow-hidden">
              <button onClick={() => navigate(`/editor/${p.id}`)} className="p-5 pb-0 text-left">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0" style={{ backgroundColor: p.thumbnailColor }}>
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-ink-900 truncate hover:text-brand-700 transition-colors">{p.name}</h3>
                      <p className="text-xs text-ink-400">{FORMAT_LABELS[p.format]}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-1 rounded-md bg-ink-50 text-ink-500 border border-ink-100 whitespace-nowrap shrink-0">
                    {p.blocks.length} блоков
                  </span>
                </div>
                <p className="text-sm text-ink-500 leading-relaxed line-clamp-2 min-h-[40px]">{truncate(p.description || p.topic, 110)}</p>
              </button>

              <div className="px-5 py-3 mt-auto">
                <div className="flex items-center gap-4 text-[11px] text-ink-400">
                  <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />Обновлён {timeAgo(p.updatedAt)}</span>
                  <span className="ml-auto">{formatDateShort(p.createdAt)}</span>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-ink-100 flex items-center gap-2 bg-ink-50/40">
                <button onClick={() => navigate(`/editor/${p.id}`)} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-ink-700 hover:text-brand-700 hover:bg-white rounded-lg transition-colors">
                  <Pencil className="w-4 h-4" /> Редактировать
                </button>
                <button onClick={() => duplicateProject(p.id)} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-ink-600 hover:text-ink-900 hover:bg-white rounded-lg transition-colors">
                  <Copy className="w-4 h-4" /> Дублировать
                </button>
                <button
                  onClick={() => { if (confirm(`Удалить проект «${p.name}»? Это действие нельзя отменить.`)) deleteProject(p.id) }}
                  className="ml-auto inline-flex items-center justify-center w-9 h-9 text-ink-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Удалить"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
