import { z } from 'zod'
import type { Project } from '../data/project-types'

const storageKey = 'portfolio-project-library-v1'
const safeUrl = z.string().max(400).refine((value) => {
  if (!value) return true
  try { return ['https:', 'http:'].includes(new URL(value).protocol) } catch { return false }
}, 'Use a valid http or https URL.')
const imagePath = z.string().max(400).refine((value) => !value || (value.startsWith('/') && !value.startsWith('//')), 'Use a local public path such as /assets/project.jpg.')

export const projectSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().trim().min(2).max(90),
  type: z.string().trim().min(2).max(80),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  summary: z.string().trim().min(2).max(360),
  problem: z.string().trim().max(1000),
  architecture: z.array(z.string().trim().min(1).max(80)).max(8),
  technologies: z.array(z.string().trim().min(1).max(50)).max(18),
  challenge: z.string().trim().max(1000),
  outcome: z.string().trim().max(1000),
  repository: safeUrl,
  demo: safeUrl,
  image: imagePath.default(''),
}) satisfies z.ZodType<Project>

export const projectLibrarySchema = z.array(projectSchema).max(50)

export function loadManagedProjects(): Project[] {
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return []
    const parsed = projectLibrarySchema.safeParse(JSON.parse(stored))
    return parsed.success ? parsed.data : []
  } catch { return [] }
}

export function saveManagedProjects(projects: Project[]) {
  const checked = projectLibrarySchema.parse(projects)
  localStorage.setItem(storageKey, JSON.stringify(checked))
  return checked
}

export function parseProjectExport(text: string) {
  return projectLibrarySchema.parse(JSON.parse(text) as unknown)
}
