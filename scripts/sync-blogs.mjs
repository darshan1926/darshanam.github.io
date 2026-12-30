import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { z } from 'zod'

const localPath = z.string().max(400).refine((value) => !value || (value.startsWith('/') && !value.startsWith('//')))
const dateValue = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)))
const postSchema = z.object({
  id: z.string().min(1).max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(5).max(120),
  seoTitle: z.string().trim().min(5).max(70),
  description: z.string().trim().min(50).max(170),
  excerpt: z.string().trim().min(20).max(320),
  content: z.string().trim().min(50).max(30000),
  tags: z.array(z.string().trim().min(2).max(40)).max(10),
  publishedAt: dateValue,
  updatedAt: dateValue,
  coverImage: localPath,
}).strict()
const librarySchema = z.array(postSchema).max(100).refine((posts) => new Set(posts.map((post) => post.slug)).size === posts.length, 'Post slugs must be unique.')

const inputPath = resolve(process.argv[2] ?? 'portfolio-blog-posts.json')
const outputPath = resolve('src/data/blog-posts.json')
try {
  const posts = librarySchema.parse(JSON.parse(await readFile(inputPath, 'utf8')))
  await writeFile(outputPath, `${JSON.stringify(posts, null, 2)}\n`, 'utf8')
  process.stdout.write(`Published ${posts.length} blog post${posts.length === 1 ? '' : 's'} to ${outputPath}\n`)
} catch (error) {
  process.stderr.write(`Could not sync blog export: ${error instanceof Error ? error.message : 'invalid JSON'}\n`)
  process.exitCode = 1
}
