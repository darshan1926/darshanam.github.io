import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { z } from 'zod'

const safeUrl = z.string().max(400).refine((value) => {
  if (!value) return true
  try { return ['https:', 'http:'].includes(new URL(value).protocol) } catch { return false }
}, 'Links must use http or https.')
const imagePath = z.string().max(400).refine((value) => !value || (value.startsWith('/') && !value.startsWith('//')))
const projectSchema = z.object({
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
  image: imagePath,
}).strict()
const librarySchema = z.array(projectSchema).max(50)

const inputPath = resolve(process.argv[2] ?? 'portfolio-projects.json')
const outputPath = resolve('src/data/project-details.ts')

try {
  const imported = librarySchema.parse(JSON.parse(await readFile(inputPath, 'utf8')))
  const source = `import type { ProjectDetails } from './project-types'\n\nexport const projectDetails: ProjectDetails[] = ${JSON.stringify(imported, null, 2)}\n`
  await writeFile(outputPath, source, 'utf8')
  process.stdout.write(`Published ${imported.length} project entr${imported.length === 1 ? 'y' : 'ies'} to ${outputPath}\n`)
} catch (error) {
  process.stderr.write(`Could not sync project export: ${error instanceof Error ? error.message : 'invalid JSON'}\n`)
  process.exitCode = 1
}
