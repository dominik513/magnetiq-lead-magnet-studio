import type { BlockType } from '@/lib/types'
import {
  Heading1,
  Heading2,
  Pilcrow,
  ListOrdered,
  List,
  Quote,
  Lightbulb,
  SquareDashedBottom,
  Image as ImageIcon,
} from 'lucide-react'

export const BLOCK_META: { type: BlockType; label: string; icon: any; description: string }[] = [
  { type: 'heading', label: 'Заголовок', icon: Heading1, description: 'Крупный заголовок' },
  { type: 'subheading', label: 'Подзаголовок', icon: Heading2, description: 'Заголовок раздела' },
  { type: 'paragraph', label: 'Абзац', icon: Pilcrow, description: 'Основной текст' },
  { type: 'numbered-list', label: 'Нумерованный список', icon: ListOrdered, description: 'Шаги по порядку' },
  { type: 'bullet-list', label: 'Маркированный список', icon: List, description: 'Список пунктов' },
  { type: 'quote', label: 'Цитата', icon: Quote, description: 'Акцентная мысль' },
  { type: 'tip', label: 'Совет эксперта', icon: Lightbulb, description: 'Полезная рекомендация' },
  { type: 'highlight', label: 'Выделенный блок', icon: SquareDashedBottom, description: 'Важная информация' },
  { type: 'image', label: 'Изображение', icon: ImageIcon, description: 'Картинка по URL' },
]

export function defaultContentFor(type: BlockType): { content: string; items?: string[] } {
  switch (type) {
    case 'heading': return { content: 'Новый заголовок' }
    case 'subheading': return { content: 'Новый подзаголовок' }
    case 'paragraph': return { content: 'Введите текст абзаца. Здесь можно раскрыть мысль, дать объяснение или добавить пример.' }
    case 'numbered-list': return { content: '', items: ['Первый пункт', 'Второй пункт', 'Третий пункт'] }
    case 'bullet-list': return { content: '', items: ['Первый пункт', 'Второй пункт', 'Третий пункт'] }
    case 'quote': return { content: 'Сильная мысль, которая усиливает ваш материал и запоминается читателю.' }
    case 'tip': return { content: 'Совет: добавьте здесь практическую рекомендацию, которую читатель сможет применить сразу.' }
    case 'highlight': return { content: 'Важная информация: выделите здесь ключевой вывод, условие или призыв к действию.' }
    case 'image': return { content: '' }
    default: return { content: '' }
  }
}

export function defaultStyleFor(type: BlockType) {
  switch (type) {
    case 'heading': return { fontSize: '3xl' as const, fontWeight: 'bold' as const, align: 'left' as const, color: '#19172A', paddingY: 'md' as const }
    case 'subheading': return { fontSize: '2xl' as const, fontWeight: 'semibold' as const, align: 'left' as const, color: '#19172A', paddingY: 'sm' as const }
    case 'paragraph': return { fontSize: 'base' as const, fontWeight: 'normal' as const, align: 'left' as const, color: '#35324D', paddingY: 'sm' as const }
    case 'quote': return { fontSize: 'lg' as const, fontWeight: 'medium' as const, align: 'left' as const, color: '#442F96', paddingY: 'md' as const }
    case 'tip': return { fontSize: 'base' as const, fontWeight: 'normal' as const, align: 'left' as const, color: '#35324D', paddingY: 'md' as const }
    case 'highlight': return { fontSize: 'base' as const, fontWeight: 'normal' as const, align: 'left' as const, color: '#35324D', paddingY: 'md' as const }
    case 'image': return { fontSize: 'base' as const, fontWeight: 'normal' as const, align: 'center' as const, color: '#35324D', paddingY: 'md' as const }
    default: return { fontSize: 'base' as const, fontWeight: 'normal' as const, align: 'left' as const, color: '#35324D', paddingY: 'sm' as const }
  }
}
