import type { ContentBlock, BlockStyle } from '@/lib/types'
import { Trash2, AlignLeft, AlignCenter, AlignRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  block: ContentBlock | null
  onChange: (patch: Partial<ContentBlock>) => void
  onChangeStyle: (patch: Partial<BlockStyle>) => void
  onDelete: () => void
}

const fontSizes: { value: NonNullable<BlockStyle['fontSize']>; label: string }[] = [
  { value: 'sm', label: 'S' },
  { value: 'base', label: 'M' },
  { value: 'lg', label: 'L' },
  { value: 'xl', label: 'XL' },
  { value: '2xl', label: '2XL' },
  { value: '3xl', label: '3XL' },
]
const weights: { value: NonNullable<BlockStyle['fontWeight']>; label: string }[] = [
  { value: 'normal', label: 'Обычный' },
  { value: 'medium', label: 'Средний' },
  { value: 'semibold', label: 'Полужирный' },
  { value: 'bold', label: 'Жирный' },
]
const paddings: { value: NonNullable<BlockStyle['paddingY']>; label: string }[] = [
  { value: 'none', label: 'Нет' },
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
]

const colorPresets = ['#19172A', '#35324D', '#6B6885', '#7257E8', '#2563EB', '#059669', '#D97706', '#DC2626']

export function BlockSettings({ block, onChange, onChangeStyle, onDelete }: Props) {
  if (!block) {
    return (
      <div className="p-5">
        <p className="text-[11px] font-semibold tracking-wider text-ink-400 uppercase mb-3">Настройки блока</p>
        <div className="text-sm text-ink-500 bg-ink-50 border border-ink-100 rounded-xl p-4 leading-relaxed">
          Выберите блок в рабочей области, чтобы изменить его содержание и оформление.
        </div>
      </div>
    )
  }

  const isList = block.type === 'numbered-list' || block.type === 'bullet-list'
  const isImage = block.type === 'image'
  const showText = !isList && !isImage

  return (
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wider text-ink-400 uppercase">Настройки блока</p>
        <button onClick={onDelete} className="inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-medium">
          <Trash2 className="w-3.5 h-3.5" /> Удалить
        </button>
      </div>

      <div className="text-xs text-ink-500 bg-ink-50 border border-ink-100 rounded-lg px-3 py-2">
        Тип: <span className="font-medium text-ink-700">{typeLabel(block.type)}</span>
      </div>

      {showText && (
        <div>
          <label className="label">Текст</label>
          <textarea
            className="input-field min-h-[140px] resize-y"
            value={block.content}
            onChange={(e) => onChange({ content: e.target.value })}
          />
        </div>
      )}

      {isList && (
        <div>
          <label className="label">Пункты списка</label>
          <div className="space-y-2">
            {(block.items || []).map((item, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="input-field !py-2"
                  value={item}
                  onChange={(e) => {
                    const next = [...(block.items || [])]
                    next[i] = e.target.value
                    onChange({ items: next })
                  }}
                />
                <button
                  onClick={() => onChange({ items: (block.items || []).filter((_, idx) => idx !== i) })}
                  className="px-2 text-ink-400 hover:text-rose-600"
                  disabled={(block.items || []).length <= 1}
                >
                  ×
                </button>
              </div>
            ))}
            <button onClick={() => onChange({ items: [...(block.items || []), 'Новый пункт'] })} className="text-sm font-medium text-brand-600 hover:text-brand-700">
              + Добавить пункт
            </button>
          </div>
        </div>
      )}

      {isImage && (
        <div className="space-y-3">
          <div>
            <label className="label">URL изображения</label>
            <input className="input-field" value={block.imageUrl || ''} onChange={(e) => onChange({ imageUrl: e.target.value })} placeholder="https://..." />
          </div>
          <div>
            <label className="label">Подпись</label>
            <input className="input-field" value={block.caption || ''} onChange={(e) => onChange({ caption: e.target.value })} placeholder="Подпись (необязательно)" />
          </div>
        </div>
      )}

      <div>
        <label className="label">Размер шрифта</label>
        <div className="flex flex-wrap gap-1.5">
          {fontSizes.map((s) => (
            <button
              key={s.value}
              onClick={() => onChangeStyle({ fontSize: s.value })}
              className={cn(
                'px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors',
                block.style.fontSize === s.value ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300',
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Начертание</label>
        <select className="input-field" value={block.style.fontWeight || 'normal'} onChange={(e) => onChangeStyle({ fontWeight: e.target.value as any })}>
          {weights.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
        </select>
      </div>

      <div>
        <label className="label">Выравнивание</label>
        <div className="flex gap-1.5">
          {[
            { value: 'left', icon: AlignLeft },
            { value: 'center', icon: AlignCenter },
            { value: 'right', icon: AlignRight },
          ].map((a) => {
            const Icon = a.icon
            return (
              <button
                key={a.value}
                onClick={() => onChangeStyle({ align: a.value as any })}
                className={cn(
                  'flex-1 inline-flex items-center justify-center py-2.5 rounded-lg border transition-colors',
                  (block.style.align || 'left') === a.value ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300',
                )}
              >
                <Icon className="w-4 h-4" />
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <label className="label">Цвет текста</label>
        <div className="flex items-center gap-2 flex-wrap">
          {colorPresets.map((c) => (
            <button
              key={c}
              onClick={() => onChangeStyle({ color: c })}
              className={cn('w-7 h-7 rounded-full border-2 transition-transform hover:scale-110', block.style.color === c ? 'border-brand-500 ring-2 ring-brand-200' : 'border-white shadow-sm ring-1 ring-ink-200')}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
          <input
            type="color"
            value={block.style.color || '#19172A'}
            onChange={(e) => onChangeStyle({ color: e.target.value })}
            className="w-7 h-7 rounded-full border border-ink-200 cursor-pointer bg-transparent"
            title="Свой цвет"
          />
        </div>
      </div>

      <div>
        <label className="label">Отступы по вертикали</label>
        <div className="flex gap-1.5">
          {paddings.map((p) => (
            <button
              key={p.value}
              onClick={() => onChangeStyle({ paddingY: p.value })}
              className={cn(
                'flex-1 py-2 text-xs font-medium rounded-lg border transition-colors',
                (block.style.paddingY || 'sm') === p.value ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function typeLabel(type: ContentBlock['type']) {
  const map: Record<string, string> = {
    heading: 'Заголовок',
    subheading: 'Подзаголовок',
    paragraph: 'Абзац',
    'numbered-list': 'Нумерованный список',
    'bullet-list': 'Маркированный список',
    quote: 'Цитата',
    tip: 'Совет эксперта',
    highlight: 'Выделенный блок',
    image: 'Изображение',
  }
  return map[type] || type
}
