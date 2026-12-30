import { z } from 'zod'
import type { BlogPost } from '../data/blog-types'

const storageKey = 'portfolio-blog-library-v1'
const localPath = z.string().max(400).refine((value) => !value || (value.startsWith('/') && !value.startsWith('//')))
const dateValue = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)))

export const blogPostSchema = z.object({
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
}) satisfies z.ZodType<BlogPost>

export const blogLibrarySchema = z.array(blogPostSchema).max(100).refine((posts) => new Set(posts.map((post) => post.slug)).size === posts.length, 'Post slugs must be unique.')

export function loadManagedPosts(publishedPosts: BlogPost[]): BlogPost[] {
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return publishedPosts
    const checked = blogLibrarySchema.safeParse(JSON.parse(stored))
    return checked.success ? checked.data : publishedPosts
  } catch { return publishedPosts }
}

export function saveManagedPosts(posts: BlogPost[]) {
  const checked = blogLibrarySchema.parse(posts)
  localStorage.setItem(storageKey, JSON.stringify(checked))
  return checked
}

export function parseBlogExport(text: string) {
  return blogLibrarySchema.parse(JSON.parse(text) as unknown)
}

export function slugifyBlogTitle(title: string) {
  return title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
}
