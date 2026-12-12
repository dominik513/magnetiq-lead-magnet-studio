import { useRef, useEffect } from 'react'
import { Lightbulb, Quote as QuoteIcon, ImageIcon } from 'lucide-react'
import type { ContentBlock } from '@/lib/types'
import { cn } from '@/lib/utils'

interface Props {
  block: ContentBlock
  isSelected: boolean
  onSelect: () => void
  onChange: (patch: Partial<ContentBlock>) => void
  onChangeItems: (items: string[]) => void
  preview?: boolean
}

const fontSizeMap: Record<string, string> = {
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl sm:text-[34px] sm:leading-tight',
}
const weightMap: Record<string, string> = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
}
const alignMap: Record<string, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}
const padMap: Record<string, string> = {
  none: 'py-0',
  sm: 'py-2',
  md: 'py-4',
  lg: 'py-6',
}

export function BlockRenderer({ block, isSelected, onSelect, onChange, onChangeItems, preview }: Props) {
  const textRef = useRef<HTMLDivElement>(null)

  // Sync contenteditable only when block id changes or external content differs significantly
  useEffect(() => {
    if (textRef.current && textRef.current.innerText !== block.content && document.activeElement !== textRef.current) {
      textRef.current.innerText = block.content
    }
  }, [block.content, block.id])

  const common = cn(
    'relative rounded-lg transition-all duration-150',
    padMap[block.style.paddingY || 'sm'],
    !preview && 'cursor-text',
    !preview && isSelected && 'ring-2 ring-brand-400 ring-offset-2 ring-offset-white',
    !preview && !isSelected && 'hover:ring-1 hover:ring-ink-200 hover:ring-offset-2 hover:ring-offset-white',
  )

  const textStyle = {
    color: block.style.color || undefined,
    textAlign: (block.style.align || 'left') as any,
  }

  const handleTextInput = () => {
    if (!textRef.current) return
    onChange({ content: textRef.current.innerText })
  }

  const editableProps = !preview
    ? {
        contentEditable: true,
        suppressContentEditableWarning: true,
        onInput: handleTextInput,
        onBlur: handleTextInput,
        onClick: (e: React.MouseEvent) => { e.stopPropagation(); onSelect() },
      }
    : {}

  if (block.type === 'heading' || block.type === 'subheading' || block.type === 'paragraph') {
    const size = fontSizeMap[block.style.fontSize || (block.type === 'heading' ? '3xl' : block.type === 'subheading' ? '2xl' : 'base')]
    const weight = weightMap[block.style.fontWeight || (block.type === 'heading' ? 'bold' : block.type === 'subheading' ? 'semibold' : 'normal')]
    return (
      <div className={common} onClick={onSelect}>
        <div
          ref={textRef}
          {...editableProps}
          className={cn(size, weight, alignMap[block.style.align || 'left'], 'outline-none whitespace-pre-wrap break-words', !block.content && 'text-ink-300')}
          style={textStyle}
          data-placeholder="Введите текст..."
        >
          {block.content}
        </div>
      </div>
    )
  }

  if (block.type === 'numbered-list' || block.type === 'bullet-list') {
    const items = block.items || []
    return (
      <div className={common} onClick={onSelect}>
        <ul className={cn('space-y-2', alignMap[block.style.align || 'left'])} style={{ color: block.style.color || '#35324D' }}>
          {items.map((item, i) => (
            <li key={i} className="flex gap-3 items-start group/item">
              <span className={cn(
                'mt-0.5 shrink-0 text-sm font-medium',
                block.type === 'numbered-list' ? 'text-brand-600 min-w-[20px]' : 'text-brand-500'
              )}>
                {block.type === 'numbered-list' ? `${i + 1}.` : '•'}
              </span>
              <div
                contentEditable={!preview}
                suppressContentEditableWarning
                className={cn('flex-1 outline-none whitespace-pre-wrap break-words min-h-[24px]', fontSizeMap[block.style.fontSize || 'base'])}
                onBlur={(e) => {
                  const next = [...items]
                  next[i] = e.currentTarget.innerText
                  onChangeItems(next)
                }}
                onClick={(e) => { e.stopPropagation(); onSelect() }}
              >
                {item}
              </div>
              {!preview && items.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); onChangeItems(items.filter((_, idx) => idx !== i)) }}
                  className="opacity-0 group-hover/item:opacity-100 text-ink-300 hover:text-rose-500 text-xs px-1 transition-opacity"
                  title="Удалить пункт"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
        {!preview && (
          <button
            onClick={(e) => { e.stopPropagation(); onChangeItems([...items, 'Новый пункт']) }}
            className="mt-2 text-sm text-brand-600 hover:text-brand-700 font-medium"
          >
            + Добавить пункт
          </button>
        )}
      </div>
    )
  }

  if (block.type === 'quote') {
    return (
      <div className={common} onClick={onSelect}>
        <div className="border-l-4 border-brand-400 bg-brand-50/50 rounded-r-xl px-5 py-4 flex gap-3">
          <QuoteIcon className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
          <div
            ref={textRef}
            {...editableProps}
            className={cn(fontSizeMap[block.style.fontSize || 'lg'], weightMap[block.style.fontWeight || 'medium'], 'text-ink-700 italic outline-none whitespace-pre-wrap flex-1')}
            style={textStyle}
          >
            {block.content}
          </div>
        </div>
      </div>
    )
  }

  if (block.type === 'tip') {
    return (
      <div className={common} onClick={onSelect}>
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">Совет эксперта</div>
            <div
              ref={textRef}
              {...editableProps}
              className={cn(fontSizeMap[block.style.fontSize || 'base'], 'text-amber-950/80 outline-none whitespace-pre-wrap')}
              style={textStyle}
            >
              {block.content}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (block.type === 'highlight') {
    return (
      <div className={common} onClick={onSelect}>
        <div className="bg-brand-50 border border-brand-100 rounded-xl px-5 py-4">
          <div
            ref={textRef}
            {...editableProps}
            className={cn(fontSizeMap[block.style.fontSize || 'base'], weightMap[block.style.fontWeight || 'normal'], 'text-ink-800 outline-none whitespace-pre-wrap')}
            style={{ ...textStyle, color: block.style.color || '#35324D' }}
          >
            {block.content}
          </div>
        </div>
      </div>
    )
  }

  if (block.type === 'image') {
    return (
      <div className={common} onClick={onSelect}>
        {block.imageUrl ? (
          <figure className="space-y-2">
            <img src={block.imageUrl} alt={block.caption || ''} className="w-full max-h-[420px] object-cover rounded-xl border border-ink-100 bg-ink-50" />
            {(block.caption || !preview) && (
              <input
                value={block.caption || ''}
                onChange={(e) => onChange({ caption: e.target.value })}
                placeholder="Подпись к изображению (необязательно)"
                className="w-full text-sm text-ink-500 text-center bg-transparent outline-none border-none placeholder:text-ink-300"
                readOnly={preview}
                onClick={(e) => { e.stopPropagation(); onSelect() }}
              />
            )}
          </figure>
        ) : (
          <div className="border-2 border-dashed border-ink-200 rounded-xl p-8 text-center bg-ink-50/50">
            <ImageIcon className="w-8 h-8 text-ink-300 mx-auto mb-2" />
            <p className="text-sm text-ink-500 mb-3">Добавьте изображение по URL</p>
            {!preview && (
              <input
                className="input-field max-w-md mx-auto"
                placeholder="https://..."
                value={block.imageUrl || ''}
                onChange={(e) => onChange({ imageUrl: e.target.value })}
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        )}
      </div>
    )
  }

  return null
}
