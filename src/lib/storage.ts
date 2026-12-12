import type { Project } from './types'
import { seedProjects } from './seed'

const STORAGE_KEY = 'magnetiq_projects_v1'
const SEEDED_KEY = 'magnetiq_seeded_v1'

export function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Project[]
      if (Array.isArray(parsed)) return parsed
    }
    // seed on first run
    const seeded = localStorage.getItem(SEEDED_KEY)
    if (!seeded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedProjects))
      localStorage.setItem(SEEDED_KEY, '1')
      return seedProjects
    }
    return []
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}
