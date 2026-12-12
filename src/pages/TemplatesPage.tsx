import { useNavigate } from 'react-router-dom'
import { ArrowRight, ListChecks, BookOpen, FileSpreadsheet, GraduationCap, BarChart3, PenLine, Sparkles } from 'lucide-react'
import { TEMPLATES } from '@/lib/templates'
import { FORMAT_LABELS } from '@/lib/types'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  ListChecks, BookOpen, FileSpreadsheet, GraduationCap, BarChart3, PenLine,
}

export function TemplatesPage() {
  const navigate = useNavigate()
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-600 mb-1">Библиотека шаблонов</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">Выберите формат лид-магнита</h1>
          <p className="text-ink-500 mt-2 max-w-2xl">Готовые структуры помогут быстрее собрать материал. Шаблон автоматически заполнит параметры генератора — вы сможете изменить их перед созданием.</p>
        </div>
        <button onClick={() => navigate('/create')} className="btn-secondary self-start">
          <Sparkles className="w-4 h-4 text-brand-500" /> Создать с нуля
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {TEMPLATES.map((t) => {
          const Icon = iconMap[t.icon] || ListChecks
          return (
            <div key={t.id} className="card p-6 flex flex-col hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 group">
              <div className="flex items-start justify-between mb-5">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${t.color}12`, color: t.color }}>
                  <Icon className="w-7 h-7" />
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-ink-50 text-ink-500 border border-ink-100">{t.category}</span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-lg font-bold text-ink-900 group-hover:text-brand-700 transition-colors">{t.name}</h3>
                <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-400 bg-ink-50 px-1.5 py-0.5 rounded">{FORMAT_LABELS[t.format]}</span>
              </div>
              <p className="text-sm text-ink-500 leading-relaxed mb-5 flex-1">{t.description}</p>

              <div className="bg-ink-50 rounded-xl p-4 mb-5 border border-ink-100">
                <p className="text-[11px] font-semibold text-ink-400 uppercase tracking-wider mb-2">Что внутри</p>
                <ul className="space-y-1.5 text-sm text-ink-600">
                  {t.format === 'checklist' && ['Пошаговая структура', 'Список действий', 'Практические советы', 'Итоговый блок'].map((x) => <li key={x} className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-brand-400" />{x}</li>)}
                  {t.format === 'guide' && ['Введение и проблема', 'Подробные разделы', 'Примеры и рекомендации', 'Призыв к действию'].map((x) => <li key={x} className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-brand-400" />{x}</li>)}
                  {t.format === 'template' && ['Готовая структура', 'Редактируемые блоки', 'Подсказки по заполнению', 'Универсальный формат'].map((x) => <li key={x} className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-brand-400" />{x}</li>)}
                  {t.format === 'mini-course' && ['Серия уроков', 'Ключевые тезисы', 'Практические задания', 'Финальный вывод'].map((x) => <li key={x} className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-brand-400" />{x}</li>)}
                  {t.format === 'infographic' && ['Короткие блоки', 'Акценты и тезисы', 'Логичная структура', 'Визуальная подача'].map((x) => <li key={x} className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-brand-400" />{x}</li>)}
                  {t.format === 'workbook' && ['Вопросы для размышления', 'Практические упражнения', 'Поля для ответов', 'Итоговая фиксация'].map((x) => <li key={x} className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-brand-400" />{x}</li>)}
                </ul>
              </div>

              <button
                onClick={() => navigate(`/create?template=${t.id}`)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium text-white transition-all hover:brightness-110 active:brightness-95"
                style={{ backgroundColor: t.color }}
              >
                Использовать шаблон
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
