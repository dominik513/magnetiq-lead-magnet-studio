import { BLOCK_META } from './blockMeta'
import type { BlockType } from '@/lib/types'

export function BlockPalette({ onAdd }: { onAdd: (type: BlockType) => void }) {
  return (
    <div className="p-4 space-y-1">
      <p className="text-[11px] font-semibold tracking-wider text-ink-400 uppercase px-2 mb-3">Блоки</p>
      {BLOCK_META.map((m) => {
        const Icon = m.icon
        return (
          <button
            key={m.type}
            onClick={() => onAdd(m.type)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-50 hover:text-brand-700 text-ink-700 transition-colors group text-left"
          >
            <span className="w-8 h-8 rounded-lg bg-ink-100 text-ink-500 group-hover:bg-brand-100 group-hover:text-brand-600 flex items-center justify-center shrink-0 transition-colors">
              <Icon className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium leading-tight">{m.label}</span>
              <span className="block text-[11px] text-ink-400 group-hover:text-brand-500/70">{m.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
