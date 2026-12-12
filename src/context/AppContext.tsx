import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Project } from '@/lib/types'
import { loadProjects, saveProjects } from '@/lib/storage'
import { uid } from '@/lib/utils'
import { generateProject } from '@/lib/generator'
import type { GenerationInput } from '@/lib/types'

export type ToastType = 'success' | 'error' | 'info'
export interface Toast { id: string; message: string; type: ToastType }

interface AppContextValue {
  projects: Project[]
  createProject: (input: GenerationInput) => Project
  createBlankProject: (name: string, format: Project['format']) => Project
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => Project | null
  getProject: (id: string) => Project | undefined
  toasts: Toast[]
  showToast: (message: string, type?: ToastType) => void
  dismissToast: (id: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(() => loadProjects())
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    saveProjects(projects)
  }, [projects])

  const showToast = (message: string, type: ToastType = 'success') => {
    const id = uid('toast')
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }

  const dismissToast = (id: string) => setToasts((t) => t.filter((x) => x.id !== id))

  const createProject = (input: GenerationInput) => {
    const p = generateProject(input)
    setProjects((prev) => [p, ...prev])
    showToast('Лид-магнит успешно создан')
    return p
  }

  const createBlankProject = (name: string, format: Project['format']) => {
    const now = new Date().toISOString()
    const p: Project = {
      id: uid('prj'),
      name: name || 'Новый проект',
      format,
      topic: '',
      audience: '',
      problem: '',
      result: '',
      tone: 'expert',
      goal: '',
      complexity: 'beginner',
      stylePreference: '',
      description: 'Пустой проект',
      blocks: [
        { id: uid('b'), type: 'heading', content: name || 'Новый документ', style: { fontSize: '3xl', fontWeight: 'bold', paddingY: 'md' } },
        { id: uid('b'), type: 'paragraph', content: 'Начните добавлять блоки из панели слева или сгенерируйте материал через форму создания.', style: { fontSize: 'base', color: '#4D4966', paddingY: 'sm' } },
      ],
      createdAt: now,
      updatedAt: now,
      thumbnailColor: '#7257E8',
    }
    setProjects((prev) => [p, ...prev])
    showToast('Проект создан')
    return p
  }

  const updateProject = (id: string, patch: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p)),
    )
  }

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    showToast('Проект удалён', 'info')
  }

  const duplicateProject = (id: string) => {
    const src = projects.find((p) => p.id === id)
    if (!src) return null
    const now = new Date().toISOString()
    const copy: Project = {
      ...src,
      id: uid('prj'),
      name: `${src.name} (копия)`,
      createdAt: now,
      updatedAt: now,
      blocks: src.blocks.map((b) => ({ ...b, id: uid('b'), items: b.items ? [...b.items] : undefined })),
    }
    setProjects((prev) => [copy, ...prev])
    showToast('Проект дублирован')
    return copy
  }

  const getProject = (id: string) => projects.find((p) => p.id === id)

  const value = useMemo(
    () => ({ projects, createProject, createBlankProject, updateProject, deleteProject, duplicateProject, getProject, toasts, showToast, dismissToast }),
    [projects, toasts],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
