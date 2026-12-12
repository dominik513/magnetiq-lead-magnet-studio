import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Sparkles, Wand2, Info, ChevronRight, CheckCircle2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { TEMPLATES } from '@/lib/templates'
import { FORMAT_LABELS, TONE_LABELS, COMPLEXITY_LABELS, type GenerationInput, type LeadMagnetFormat, type Tone, type Complexity } from '@/lib/types'
import { cn } from '@/lib/utils'

const formats: { value: LeadMagnetFormat; label: string; hint: string }[] = [
  { value: 'checklist', label: 'Чек-лист', hint: 'Пошаговые действия' },
  { value: 'guide', label: 'Гайд', hint: 'Подробное руководство' },
  { value: 'template', label: 'Шаблон', hint: 'Готовая структура' },
  { value: 'mini-course', label: 'Мини-курс', hint: 'Серия уроков' },
  { value: 'infographic', label: 'Инфографика', hint: 'Короткие блоки' },
  { value: 'workbook', label: 'Рабочая тетрадь', hint: 'Практика и задания' },
]

const tones: Tone[] = ['expert', 'friendly', 'motivational', 'business']
const complexities: Complexity[] = ['beginner', 'intermediate', 'advanced']

const initial: GenerationInput = {
  name: '',
  format: 'checklist',
  topic: '',
  audience: '',
  problem: '',
  result: '',
  sectionsCount: 5,
  tone: 'expert',
  goal: '',
  complexity: 'beginner',
  stylePreference: '',
}

export function CreatePage() {
  const { createProject, showToast } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const templateId = params.get('template')
  const [form, setForm] = useState<GenerationInput>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isGenerating, setIsGenerating] = useState(false)

  const activeTemplate = useMemo(() => TEMPLATES.find((t) => t.id === templateId), [templateId])

  useEffect(() => {
    if (activeTemplate) {
      setForm((f) => ({
        ...f,
        name: activeTemplate.defaults.topic,
        format: activeTemplate.format,
        topic: activeTemplate.defaults.topic,
        audience: activeTemplate.defaults.audience,
        problem: activeTemplate.defaults.problem,
        result: activeTemplate.defaults.result,
        tone: activeTemplate.defaults.tone,
        goal: activeTemplate.defaults.goal,
        complexity: activeTemplate.defaults.complexity,
        stylePreference: activeTemplate.defaults.stylePreference,
        sectionsCount: activeTemplate.defaults.sectionsCount,
      }))
    }
  }, [activeTemplate])

  const set = <K extends keyof GenerationInput>(key: K, value: GenerationInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => { const n = { ...e }; delete n[key]; return n })
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Укажите название проекта'
    if (!form.topic.trim()) e.topic = 'Укажите тему лид-магнита'
    if (!form.audience.trim()) e.audience = 'Опишите целевую аудиторию'
    if (!form.problem.trim()) e.problem = 'Укажите проблему аудитории'
    if (!form.result.trim()) e.result = 'Опишите желаемый результат'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleGenerate = async () => {
    if (!validate()) {
      showToast('Заполните обязательные поля', 'error')
      return
    }
    setIsGenerating(true)
    // small delay for feel
    await new Promise((r) => setTimeout(r, 900))
    const project = createProject(form)
    setIsGenerating(false)
    navigate(`/editor/${project.id}`)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-brand-600">AI-генератор</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">Создать лид-магнит</h1>
        <p className="text-ink-500 max-w-2xl">Заполните параметры — и MAGNETIQ соберёт структурированный материал, который можно сразу отредактировать и экспортировать.</p>
      </div>

      {activeTemplate && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-brand-50 border border-brand-100 text-sm text-brand-800">
          <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center shrink-0">
            <Wand2 className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <span className="font-medium">Шаблон применён:</span> {activeTemplate.name}. Параметры уже заполнены — вы можете адаптировать их под свою задачу.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Basic */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center text-sm font-bold">1</div>
              <div>
                <h2 className="font-semibold text-ink-900">Основная информация</h2>
                <p className="text-sm text-ink-500">Название и формат будущего материала</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">Название проекта <span className="text-rose-500">*</span></label>
                <input className={cn('input-field', errors.name && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10')} placeholder="Например: Чек-лист по запуску онлайн-школы" value={form.name} onChange={(e) => set('name', e.target.value)} />
                {errors.name && <p className="text-xs text-rose-600 mt-1.5">{errors.name}</p>}
              </div>

              <div>
                <label className="label">Формат материала</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {formats.map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => set('format', f.value)}
                      className={cn(
                        'text-left px-3.5 py-3 rounded-xl border transition-all',
                        form.format === f.value
                          ? 'border-brand-400 bg-brand-50 ring-4 ring-brand-500/10'
                          : 'border-ink-200 bg-white hover:border-ink-300 hover:bg-ink-50',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn('text-sm font-medium', form.format === f.value ? 'text-brand-700' : 'text-ink-800')}>{f.label}</span>
                        {form.format === f.value && <CheckCircle2 className="w-4 h-4 text-brand-500 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-ink-400 mt-0.5">{f.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Тема лид-магнита <span className="text-rose-500">*</span></label>
                <input className={cn('input-field', errors.topic && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10')} placeholder="О чём будет материал?" value={form.topic} onChange={(e) => set('topic', e.target.value)} />
                {errors.topic && <p className="text-xs text-rose-600 mt-1.5">{errors.topic}</p>}
              </div>
            </div>
          </div>

          {/* Audience */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center text-sm font-bold">2</div>
              <div>
                <h2 className="font-semibold text-ink-900">Аудитория и ценность</h2>
                <p className="text-sm text-ink-500">Для кого материал и какую проблему он решает</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">Целевая аудитория <span className="text-rose-500">*</span></label>
                <input className={cn('input-field', errors.audience && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10')} placeholder="Например: владельцы малого бизнеса, SMM-специалисты" value={form.audience} onChange={(e) => set('audience', e.target.value)} />
                {errors.audience && <p className="text-xs text-rose-600 mt-1.5">{errors.audience}</p>}
              </div>
              <div>
                <label className="label">Основная проблема аудитории <span className="text-rose-500">*</span></label>
                <textarea className={cn('input-field min-h-[96px] resize-y', errors.problem && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10')} placeholder="С какой болью или сложностью сталкивается аудитория?" value={form.problem} onChange={(e) => set('problem', e.target.value)} />
                {errors.problem && <p className="text-xs text-rose-600 mt-1.5">{errors.problem}</p>}
              </div>
              <div>
                <label className="label">Желаемый результат <span className="text-rose-500">*</span></label>
                <input className={cn('input-field', errors.result && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10')} placeholder="Что получит читатель после изучения материала?" value={form.result} onChange={(e) => set('result', e.target.value)} />
                {errors.result && <p className="text-xs text-rose-600 mt-1.5">{errors.result}</p>}
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center text-sm font-bold">3</div>
              <div>
                <h2 className="font-semibold text-ink-900">Настройки материала</h2>
                <p className="text-sm text-ink-500">Тон, объём и стиль подачи</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Тональность</label>
                <select className="input-field" value={form.tone} onChange={(e) => set('tone', e.target.value as Tone)}>
                  {tones.map((t) => <option key={t} value={t}>{TONE_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Количество разделов: <span className="text-brand-600 font-semibold">{form.sectionsCount}</span></label>
                <input type="range" min={3} max={7} value={form.sectionsCount} onChange={(e) => set('sectionsCount', Number(e.target.value))} className="w-full accent-brand-500 mt-2" />
                <div className="flex justify-between text-[11px] text-ink-400 mt-1"><span>3</span><span>7</span></div>
              </div>
              <div>
                <label className="label">Уровень сложности</label>
                <select className="input-field" value={form.complexity} onChange={(e) => set('complexity', e.target.value as Complexity)}>
                  {complexities.map((c) => <option key={c} value={c}>{COMPLEXITY_LABELS[c]}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Цель материала</label>
                <input className="input-field" placeholder="Например: собрать заявки на консультацию" value={form.goal} onChange={(e) => set('goal', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Предпочтительный стиль подачи</label>
                <input className="input-field" placeholder="Например: коротко, с примерами, по шагам" value={form.stylePreference} onChange={(e) => set('stylePreference', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button onClick={handleGenerate} disabled={isGenerating} className="btn-primary !px-6 !py-3 text-base justify-center">
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Создаём материал...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Сгенерировать материал
                </>
              )}
            </button>
            <p className="text-sm text-ink-400">После генерации вы сможете отредактировать каждый блок в конструкторе.</p>
          </div>
        </div>

        {/* Side summary */}
        <div className="space-y-4">
          <div className="card p-5 sticky top-[88px]">
            <h3 className="font-semibold text-ink-900 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center"><Info className="w-4 h-4" /></span>
              Сводка
            </h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-ink-400 text-[12px] mb-0.5">Формат</dt>
                <dd className="text-ink-800 font-medium">{FORMAT_LABELS[form.format]}</dd>
              </div>
              <div>
                <dt className="text-ink-400 text-[12px] mb-0.5">Название</dt>
                <dd className="text-ink-800 font-medium break-words">{form.name || '—'}</dd>
              </div>
              <div>
                <dt className="text-ink-400 text-[12px] mb-0.5">Аудитория</dt>
                <dd className="text-ink-800 break-words">{form.audience || '—'}</dd>
              </div>
              <div>
                <dt className="text-ink-400 text-[12px] mb-0.5">Тональность</dt>
                <dd className="text-ink-800">{TONE_LABELS[form.tone]}</dd>
              </div>
              <div>
                <dt className="text-ink-400 text-[12px] mb-0.5">Разделов</dt>
                <dd className="text-ink-800">{form.sectionsCount}</dd>
              </div>
            </dl>
            <div className="mt-5 pt-4 border-t border-ink-100">
              <p className="text-[12px] text-ink-500 leading-relaxed">
                <span className="font-medium text-ink-700">Демо-режим:</span> генерация создаёт реалистичную структуру и содержание на основе ваших параметров без подключения внешнего AI API.
              </p>
            </div>
          </div>

          <div className="card p-5 bg-ink-50/50">
            <h4 className="text-sm font-semibold text-ink-800 mb-3">Что будет в материале</h4>
            <ul className="space-y-2 text-sm text-ink-600">
              {['Цепляющий заголовок', 'Продающее описание', 'Введение', `${form.sectionsCount} содержательных разделов`, 'Практические рекомендации', 'Итог и призыв к действию'].map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
