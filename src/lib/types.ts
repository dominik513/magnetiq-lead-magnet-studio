export type LeadMagnetFormat =
  | 'checklist'
  | 'guide'
  | 'template'
  | 'mini-course'
  | 'infographic'
  | 'workbook'

export type Tone = 'expert' | 'friendly' | 'motivational' | 'business'
export type Complexity = 'beginner' | 'intermediate' | 'advanced'

export interface BlockStyle {
  fontSize?: 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl'
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold'
  align?: 'left' | 'center' | 'right'
  color?: string
  background?: string
  paddingY?: 'none' | 'sm' | 'md' | 'lg'
}

export type BlockType =
  | 'heading'
  | 'subheading'
  | 'paragraph'
  | 'numbered-list'
  | 'bullet-list'
  | 'quote'
  | 'tip'
  | 'highlight'
  | 'image'

export interface ContentBlock {
  id: string
  type: BlockType
  content: string
  items?: string[]
  style: BlockStyle
  imageUrl?: string
  caption?: string
}

export interface Project {
  id: string
  name: string
  format: LeadMagnetFormat
  topic: string
  audience: string
  problem: string
  result: string
  tone: Tone
  goal: string
  complexity: Complexity
  stylePreference: string
  description: string
  blocks: ContentBlock[]
  createdAt: string
  updatedAt: string
  thumbnailColor: string
}

export interface Template {
  id: string
  name: string
  description: string
  category: string
  format: LeadMagnetFormat
  icon: string
  color: string
  defaults: {
    topic: string
    audience: string
    problem: string
    result: string
    tone: Tone
    goal: string
    complexity: Complexity
    stylePreference: string
    sectionsCount: number
  }
}

export interface GenerationInput {
  name: string
  format: LeadMagnetFormat
  topic: string
  audience: string
  problem: string
  result: string
  sectionsCount: number
  tone: Tone
  goal: string
  complexity: Complexity
  stylePreference: string
}

export const FORMAT_LABELS: Record<LeadMagnetFormat, string> = {
  checklist: 'Чек-лист',
  guide: 'Гайд',
  template: 'Шаблон',
  'mini-course': 'Мини-курс',
  infographic: 'Инфографика',
  workbook: 'Рабочая тетрадь',
}

export const TONE_LABELS: Record<Tone, string> = {
  expert: 'Экспертная',
  friendly: 'Дружелюбная',
  motivational: 'Мотивирующая',
  business: 'Деловая',
}

export const COMPLEXITY_LABELS: Record<Complexity, string> = {
  beginner: 'Начальный',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
}
