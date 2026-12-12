import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  ArrowLeft,
  Save,
  Download,
  Copy,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Plus,
  Trash2,
  MoreHorizontal,
  FileDown,
  Type,
  PanelLeft,
  PanelRight,
  Check,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import type { ContentBlock, BlockType, Project } from '@/lib/types'
import { FORMAT_LABELS } from '@/lib/types'
import { cn, uid, downloadBlob, timeAgo } from '@/lib/utils'
import { BlockRenderer } from '@/components/editor/BlockRenderer'
import { BlockPalette } from '@/components/editor/BlockPalette'
import { BlockSettings } from '@/components/editor/BlockSettings'
import { defaultContentFor, defaultStyleFor } from '@/components/editor/blockMeta'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export function EditorPage() {
  const { id } = useParams<{ id: string }>()
  const { getProject, updateProject, showToast, projects } = useApp()
  const navigate = useNavigate()
  const project = id ? getProject(id) : undefined

  // local working copy
  const [name, setName] = useState('')
  const [blocks, setBlocks] = useState<ContentBlock[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<string | null>(null)
  const [showLeft, setShowLeft] = useState(true)
  const [showRight, setShowRight] = useState(true)
  const [moreOpen, setMoreOpen] = useState(false)
  const [dirty, setDirty] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const docRef = useRef<HTMLDivElement>(null)

  // load project
  useEffect(() => {
    if (project) {
      setName(project.name)
      setBlocks(project.blocks.map((b) => ({ ...b, items: b.items ? [...b.items] : undefined, style: { ...b.style } })))
      setSelectedId(project.blocks[0]?.id || null)
      setLastSaved(project.updatedAt)
      setDirty(false)
    }
  }, [project?.id]) // eslint-disable-line

  // close more menu
  useEffect(() => {
    const h = (e: MouseEvent) => { if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  // autosave (debounced)
  useEffect(() => {
    if (!project || !dirty) return
    const t = setTimeout(() => {
      updateProject(project.id, { name: name.trim() || 'Без названия', blocks })
      setLastSaved(new Date().toISOString())
      setDirty(false)
    }, 1200)
    return () => clearTimeout(t)
  }, [blocks, name, dirty, project?.id]) // eslint-disable-line

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const selectedBlock = useMemo(() => blocks.find((b) => b.id === selectedId) || null, [blocks, selectedId])

  const markDirty = () => setDirty(true)

  const persistNow = (nextBlocks = blocks, nextName = name) => {
    if (!project) return
    updateProject(project.id, { name: nextName.trim() || 'Без названия', blocks: nextBlocks })
    setLastSaved(new Date().toISOString())
    setDirty(false)
  }

  const handleManualSave = () => {
    setSaving(true)
    persistNow()
    setTimeout(() => { setSaving(false); showToast('Проект сохранён') }, 250)
  }

  const addBlock = (type: BlockType, afterId?: string | null) => {
    const base = defaultContentFor(type)
    const block: ContentBlock = {
      id: uid('b'),
      type,
      content: base.content,
      items: base.items,
      style: defaultStyleFor(type),
    }
    setBlocks((prev) => {
      if (!afterId) return [...prev, block]
      const idx = prev.findIndex((b) => b.id === afterId)
      if (idx === -1) return [...prev, block]
      const next = [...prev]
      next.splice(idx + 1, 0, block)
      return next
    })
    setSelectedId(block.id)
    markDirty()
  }

  const patchBlock = (id: string, patch: Partial<ContentBlock>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
    markDirty()
  }

  const patchBlockStyle = (id: string, patch: Partial<ContentBlock['style']>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, style: { ...b.style, ...patch } } : b)))
    markDirty()
  }

  const deleteBlock = (id: string) => {
    setBlocks((prev) => {
      const next = prev.filter((b) => b.id !== id)
      if (selectedId === id) setSelectedId(next[0]?.id || null)
      return next
    })
    markDirty()
  }

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    setBlocks((prev) => {
      const oldIndex = prev.findIndex((b) => b.id === active.id)
      const newIndex = prev.findIndex((b) => b.id === over.id)
      return arrayMove(prev, oldIndex, newIndex)
    })
    markDirty()
  }

  const handleCopyAll = async () => {
    const text = blocksToPlainText(blocks, name)
    await navigator.clipboard.writeText(text)
    showToast('Содержание скопировано')
    setMoreOpen(false)
  }

  const handleCopyBlock = async () => {
    if (!selectedBlock) { showToast('Выберите блок для копирования', 'error'); return }
    await navigator.clipboard.writeText(blockToText(selectedBlock))
    showToast('Блок скопирован')
  }

  const handleDownloadTxt = () => {
    const text = blocksToPlainText(blocks, name)
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${slugify(name)}.txt`)
    showToast('TXT-файл скачан')
    setMoreOpen(false)
  }

  const handleDownloadPdf = async () => {
    if (!docRef.current) return
    showToast('Готовим PDF...', 'info')
    setMoreOpen(false)
    const node = docRef.current
    // render at higher quality
    const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = 210
    const pageHeight = 297
    const margin = 10
    const contentWidth = pageWidth - margin * 2
    const imgWidth = contentWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    const pageContentHeight = pageHeight - margin * 2 - 8

    // Content pages (canvas-based to preserve Cyrillic typography)
    let position = 0
    let pageIndex = 0
    while (position < imgHeight - 2) {
      if (pageIndex > 0) pdf.addPage()
      pdf.addImage(imgData, 'PNG', margin, margin - position, imgWidth, imgHeight)
      // footer / page number
      pdf.setFontSize(8)
      pdf.setTextColor(150, 150, 160)
      pdf.text(`MAGNETIQ  |  ${pageIndex + 1}`, pageWidth / 2, pageHeight - 6, { align: 'center' })
      position += pageContentHeight
      pageIndex++
    }

    pdf.save(`${slugify(name)}.pdf`)
    showToast('PDF скачан')
  }

  // No project selected / not found
  if (!id) {
    return <EditorEmpty projects={projects} onOpen={(pid) => navigate(`/editor/${pid}`)} onCreate={() => navigate('/create')} />
  }
  if (!project) {
    return (
      <div className="card p-10 text-center max-w-lg mx-auto mt-10">
        <h2 className="text-xl font-bold text-ink-900 mb-2">Проект не найден</h2>
        <p className="text-ink-500 mb-5">Возможно, он был удалён или ссылка некорректна.</p>
        <button onClick={() => navigate('/projects')} className="btn-primary">К проектам</button>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-72px-3rem)] min-h-[640px] -m-4 sm:-m-6 lg:-m-8 flex flex-col bg-ink-50 animate-fade-in">
      {/* Editor top bar */}
      <div className="bg-white border-b border-ink-100 px-3 sm:px-4 py-2.5 flex items-center gap-2 sm:gap-3 shrink-0">
        <button onClick={() => { persistNow(); navigate(-1) }} className="p-2 text-ink-500 hover:text-ink-900 hover:bg-ink-100 rounded-lg" title="Назад">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <input
            value={name}
            onChange={(e) => { setName(e.target.value); markDirty() }}
            className="w-full max-w-md bg-transparent text-[15px] font-semibold text-ink-900 outline-none border-none p-0 focus:ring-0 placeholder:text-ink-300"
            placeholder="Название проекта"
          />
          <div className="flex items-center gap-2 text-[11px] text-ink-400 mt-0.5">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-ink-100 rounded text-ink-500 font-medium">{FORMAT_LABELS[project.format]}</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline-flex items-center gap-1">
              {dirty ? <span className="text-amber-600">Несохранённые изменения</span> : <><Check className="w-3 h-3 text-emerald-500" /> Сохранено {lastSaved ? timeAgo(lastSaved) : ''}</>}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button onClick={() => setShowLeft((v) => !v)} className={cn('hidden xl:inline-flex p-2 rounded-lg transition-colors', showLeft ? 'text-brand-600 bg-brand-50' : 'text-ink-400 hover:bg-ink-100')} title="Панель блоков">
            <PanelLeft className="w-5 h-5" />
          </button>
          <button onClick={() => setShowRight((v) => !v)} className={cn('hidden xl:inline-flex p-2 rounded-lg transition-colors', showRight ? 'text-brand-600 bg-brand-50' : 'text-ink-400 hover:bg-ink-100')} title="Настройки блока">
            <PanelRight className="w-5 h-5" />
          </button>
          <div className="w-px h-6 bg-ink-100 mx-1 hidden sm:block" />
          <button onClick={() => setPreview((v) => !v)} className={cn('inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors', preview ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-100')}>
            {preview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="hidden sm:inline">{preview ? 'Редактор' : 'Предпросмотр'}</span>
          </button>
          <button onClick={handleManualSave} className="btn-secondary !py-2 !px-3 text-sm">
            <Save className="w-4 h-4" />
            <span className="hidden md:inline">{saving ? 'Сохранение...' : 'Сохранить'}</span>
          </button>

          <div className="relative" ref={moreRef}>
            <button onClick={() => setMoreOpen((v) => !v)} className="btn-primary !py-2 !px-3 text-sm">
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Экспорт</span>
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-ink-100 rounded-xl shadow-card-hover p-1.5 z-20 animate-slide-in">
                <button onClick={handleDownloadPdf} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <FileDown className="w-4 h-4 text-brand-500" /> Скачать PDF
                </button>
                <button onClick={handleDownloadTxt} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <FileText className="w-4 h-4 text-ink-400" /> Скачать TXT
                </button>
                <div className="my-1 h-px bg-ink-100" />
                <button onClick={handleCopyAll} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <Copy className="w-4 h-4 text-ink-400" /> Скопировать всё
                </button>
                <button onClick={() => { handleCopyBlock(); setMoreOpen(false) }} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink-700 hover:bg-ink-50 rounded-lg">
                  <Type className="w-4 h-4 text-ink-400" /> Скопировать блок
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editor body */}
      <div className="flex-1 min-h-0 flex">
        {/* Left palette */}
        {!preview && showLeft && (
          <aside className="w-[260px] shrink-0 bg-white border-r border-ink-100 overflow-y-auto scrollbar-thin hidden lg:block">
            <BlockPalette onAdd={(type) => addBlock(type, selectedId)} />
          </aside>
        )}

        {/* Canvas */}
        <div className="flex-1 min-w-0 overflow-y-auto scrollbar-thin bg-ink-50/70">
          <div className="max-w-[860px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {/* Mobile add bar */}
            {!preview && (
              <div className="lg:hidden mb-4 flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {(['heading', 'paragraph', 'bullet-list', 'tip', 'highlight'] as BlockType[]).map((t) => (
                  <button key={t} onClick={() => addBlock(t, selectedId)} className="shrink-0 px-3 py-2 bg-white border border-ink-200 rounded-lg text-xs font-medium text-ink-700 hover:border-brand-300 hover:text-brand-700">
                    + {miniLabel(t)}
                  </button>
                ))}
                <button onClick={() => setShowLeft((v) => !v)} className="shrink-0 px-3 py-2 bg-white border border-ink-200 rounded-lg text-xs font-medium text-ink-500">
                  Все блоки
                </button>
              </div>
            )}

            {preview && (
              <div className="mb-4 flex items-center gap-2 text-sm text-brand-700 bg-brand-50 border border-brand-100 px-4 py-3 rounded-xl">
                <Eye className="w-4 h-4" />
                Режим предпросмотра — так материал будет выглядеть при экспорте.
              </div>
            )}

            <div ref={docRef} className="bg-white rounded-2xl border border-ink-100 shadow-card px-6 sm:px-10 py-8 sm:py-10 min-h-[600px]">
              {/* Document header (for PDF/title) */}
              <div className="mb-6 pb-6 border-b border-ink-100">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-[11px] font-semibold tracking-wide uppercase">
                    {FORMAT_LABELS[project.format]}
                  </span>
                  <span className="text-xs text-ink-400">MAGNETIQ</span>
                </div>
              </div>

              {blocks.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 bg-ink-100 text-ink-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Plus className="w-7 h-7" />
                  </div>
                  <h3 className="font-semibold text-ink-900 mb-1">Документ пуст</h3>
                  <p className="text-sm text-ink-500 mb-4">Добавьте первый блок из панели слева.</p>
                  <button onClick={() => addBlock('heading')} className="btn-primary">Добавить заголовок</button>
                </div>
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                  <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-1">
                      {blocks.map((block) => (
                        <SortableBlock
                          key={block.id}
                          block={block}
                          selected={selectedId === block.id}
                          preview={preview}
                          onSelect={() => setSelectedId(block.id)}
                          onChange={(patch) => patchBlock(block.id, patch)}
                          onChangeItems={(items) => patchBlock(block.id, { items })}
                          onDelete={() => deleteBlock(block.id)}
                          onAddAfter={() => addBlock('paragraph', block.id)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>

            {!preview && (
              <div className="mt-4 flex justify-center">
                <button onClick={() => addBlock('paragraph', selectedId || blocks[blocks.length - 1]?.id)} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink-600 hover:text-brand-700 bg-white border border-ink-200 hover:border-brand-200 rounded-xl transition-colors">
                  <Plus className="w-4 h-4" /> Добавить блок
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right settings */}
        {!preview && showRight && (
          <aside className="w-[300px] shrink-0 bg-white border-l border-ink-100 overflow-y-auto scrollbar-thin hidden xl:block">
            <BlockSettings
              block={selectedBlock}
              onChange={(patch) => selectedId && patchBlock(selectedId, patch)}
              onChangeStyle={(patch) => selectedId && patchBlockStyle(selectedId, patch)}
              onDelete={() => selectedId && deleteBlock(selectedId)}
            />
            <div className="px-5 pb-5">
              <div className="border-t border-ink-100 pt-4">
                <p className="text-[11px] font-semibold tracking-wider text-ink-400 uppercase mb-3">Действия</p>
                <div className="space-y-2">
                  <button onClick={handleCopyBlock} disabled={!selectedId} className="w-full btn-secondary !justify-center !py-2 text-sm disabled:opacity-50">
                    <Copy className="w-4 h-4" /> Копировать блок
                  </button>
                  <button onClick={() => selectedId && deleteBlock(selectedId)} disabled={!selectedId} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50">
                    <Trash2 className="w-4 h-4" /> Удалить блок
                  </button>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Mobile bottom settings toggle */}
      {!preview && selectedBlock && (
        <div className="xl:hidden border-t border-ink-100 bg-white p-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-ink-400">Выбран блок</p>
            <p className="text-sm font-medium text-ink-800 truncate">{typeLabel(selectedBlock.type)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleCopyBlock} className="p-2 text-ink-500 hover:bg-ink-100 rounded-lg"><Copy className="w-4 h-4" /></button>
            <button onClick={() => deleteBlock(selectedBlock.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      )}
    </div>
  )
}

function SortableBlock({
  block, selected, preview, onSelect, onChange, onChangeItems, onDelete, onAddAfter,
}: {
  block: ContentBlock
  selected: boolean
  preview: boolean
  onSelect: () => void
  onChange: (patch: Partial<ContentBlock>) => void
  onChangeItems: (items: string[]) => void
  onDelete: () => void
  onAddAfter: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id, disabled: preview })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
  }

  return (
    <div ref={setNodeRef} style={style} className={cn('group/block relative', isDragging && 'opacity-60')}>
      <div className="flex items-start gap-1">
        {!preview && (
          <div className="w-8 shrink-0 pt-3 flex flex-col items-center gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity">
            <button {...attributes} {...listeners} className="p-1 text-ink-300 hover:text-ink-600 cursor-grab active:cursor-grabbing rounded" title="Перетащить">
              <GripVertical className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <BlockRenderer
            block={block}
            isSelected={selected && !preview}
            onSelect={onSelect}
            onChange={onChange}
            onChangeItems={onChangeItems}
            preview={preview}
          />
        </div>
        {!preview && (
          <div className="w-8 shrink-0 pt-3 flex flex-col items-center gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity">
            <button onClick={onAddAfter} className="p-1 text-ink-300 hover:text-brand-600 rounded" title="Добавить блок ниже">
              <Plus className="w-4 h-4" />
            </button>
            <button onClick={onDelete} className="p-1 text-ink-300 hover:text-rose-500 rounded" title="Удалить">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function EditorEmpty({ projects, onOpen, onCreate }: { projects: Project[]; onOpen: (id: string) => void; onCreate: () => void }) {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <p className="text-sm font-medium text-brand-600 mb-1">Конструктор</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">Выберите проект для редактирования</h1>
        <p className="text-ink-500 mt-2">Откройте существующий проект или создайте новый лид-магнит.</p>
      </div>
      {projects.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-ink-500 mb-4">У вас пока нет проектов.</p>
          <button onClick={onCreate} className="btn-primary">Создать проект</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.slice(0, 6).map((p) => (
            <button key={p.id} onClick={() => onOpen(p.id)} className="card p-5 text-left hover:shadow-card-hover hover:-translate-y-0.5 transition-all">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.thumbnailColor }} />
                <span className="text-xs font-medium text-ink-400">{FORMAT_LABELS[p.format]}</span>
              </div>
              <h3 className="font-semibold text-ink-900 mb-1">{p.name}</h3>
              <p className="text-sm text-ink-500 line-clamp-2">{p.description}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function blockToText(block: ContentBlock): string {
  if (block.type === 'numbered-list' || block.type === 'bullet-list') {
    return (block.items || []).map((it, i) => (block.type === 'numbered-list' ? `${i + 1}. ${it}` : `• ${it}`)).join('\n')
  }
  if (block.type === 'image') return block.caption ? `[Изображение: ${block.caption}]` : '[Изображение]'
  return block.content
}

function blocksToPlainText(blocks: ContentBlock[], title: string): string {
  const lines: string[] = [title.toUpperCase(), '']
  for (const b of blocks) {
    const t = blockToText(b).trim()
    if (!t) continue
    if (b.type === 'heading') lines.push(`\n${t}\n${'='.repeat(Math.min(40, t.length))}`)
    else if (b.type === 'subheading') lines.push(`\n${t}\n`)
    else lines.push(t)
  }
  return lines.join('\n').trim() + '\n'
}

function slugify(name: string): string {
  const map: Record<string, string> = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' }
  return name.toLowerCase().split('').map((c) => map[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document'
}

function typeLabel(type: ContentBlock['type']) {
  const map: Record<string, string> = { heading: 'Заголовок', subheading: 'Подзаголовок', paragraph: 'Абзац', 'numbered-list': 'Нумерованный список', 'bullet-list': 'Маркированный список', quote: 'Цитата', tip: 'Совет эксперта', highlight: 'Выделенный блок', image: 'Изображение' }
  return map[type] || type
}
function miniLabel(type: BlockType) {
  const map: Record<string, string> = { heading: 'Заголовок', paragraph: 'Абзац', 'bullet-list': 'Список', tip: 'Совет', highlight: 'Выделение' }
  return map[type] || type
}
