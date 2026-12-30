import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { z } from 'zod'

const siteUrl = 'https://darshanam.github.io'
const localPath = z.string().max(400).refine((value) => !value || (value.startsWith('/') && !value.startsWith('//')))
const dateValue = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)))
const postSchema = z.object({
  id: z.string(), slug: z.string().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(5).max(120), seoTitle: z.string().min(5).max(70),
  description: z.string().min(50).max(170), excerpt: z.string().min(20).max(320),
  content: z.string().min(50).max(30000), tags: z.array(z.string().max(40)).max(10),
  publishedAt: dateValue, updatedAt: dateValue, coverImage: localPath,
}).strict()
const librarySchema = z.array(postSchema).max(100).refine((posts) => new Set(posts.map((post) => post.slug)).size === posts.length)

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
}

function inlineMarkdown(value) {
  const links = []
  let text = value.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_match, label, url) => {
    const token = `__SAFE_LINK_${links.length}__`
    links.push(`<a href="${escapeHtml(url)}" rel="noreferrer">${escapeHtml(label)}</a>`)
    return token
  })
  text = escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return links.reduce((output, html, index) => output.replace(`__SAFE_LINK_${index}__`, html), text)
}

function renderMarkdown(markdown) {
  const blocks = markdown.replace(/\r/g, '').trim().split(/\n\s*\n/)
  return blocks.map((block) => {
    const lines = block.split('\n')
    if (lines[0].startsWith('```')) return `<pre><code>${escapeHtml(lines.slice(1, -1).join('\n'))}</code></pre>`
    if (/^#{1,3} /.test(block)) {
      const match = block.match(/^(#{1,3})\s+([\s\S]+)$/)
      if (match) return `<h${match[1].length}>${inlineMarkdown(match[2])}</h${match[1].length}>`
    }
    if (lines.every((line) => /^\s*[-*+]\s+/.test(line))) return `<ul>${lines.map((line) => `<li>${inlineMarkdown(line.replace(/^\s*[-*+]\s+/, ''))}</li>`).join('')}</ul>`
    if (lines.every((line) => /^\s*>\s?/.test(line))) return `<blockquote>${lines.map((line) => inlineMarkdown(line.replace(/^\s*>\s?/, ''))).join('<br>')}</blockquote>`
    return `<p>${lines.map(inlineMarkdown).join('<br>')}</p>`
  }).join('\n')
}

try {
  const raw = JSON.parse(await readFile('src/data/blog-posts.json', 'utf8'))
  const posts = librarySchema.parse(raw)
  const indexHtml = await readFile('dist/index.html', 'utf8')
  const defaultImage = indexHtml.match(/property="og:image" content="([^"]+)"/)?.[1] ?? `${siteUrl}/favicon.svg`
  const urls = [`${siteUrl}/`, ...posts.map((post) => `${siteUrl}/blog/${post.slug}/`)]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url, index) => `<url><loc>${escapeHtml(url)}</loc>${index > 0 ? `<lastmod>${posts[index - 1].updatedAt}</lastmod>` : ''}</url>`).join('')}</urlset>\n`
  await writeFile('dist/sitemap.xml', sitemap, 'utf8')
  const feedItems = posts.map((post) => {
    const url = `${siteUrl}/blog/${post.slug}/`
    const date = new Date(`${post.publishedAt}T00:00:00Z`).toUTCString()
    return `<item><title>${escapeHtml(post.title)}</title><link>${escapeHtml(url)}</link><guid isPermaLink="true">${escapeHtml(url)}</guid><pubDate>${date}</pubDate><description>${escapeHtml(post.excerpt)}</description></item>`
  }).join('')
  const feed = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Darshan A M — AI Engineering Field Notes</title><link>${siteUrl}/</link><description>Writing on applied AI, data science, and intelligent systems.</description><language>en</language><atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />${feedItems}</channel></rss>`
  await writeFile('dist/feed.xml', feed, 'utf8')

  for (const post of posts) {
    const url = `${siteUrl}/blog/${post.slug}/`
    const image = post.coverImage ? `${siteUrl}${post.coverImage}` : defaultImage.startsWith('http') ? defaultImage : `${siteUrl}${defaultImage}`
    const jsonLd = {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title,
      description: post.description, datePublished: post.publishedAt, dateModified: post.updatedAt,
      author: { '@type': 'Person', name: 'Darshan A M', url: siteUrl },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url }, url, image,
      keywords: post.tags.join(', '), articleSection: post.tags,
    }
    const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c')
    const tags = post.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')
    const cover = post.coverImage ? `<figure class="article-cover"><img src="${escapeHtml(post.coverImage)}" alt="" /><figcaption>${escapeHtml(post.title)}</figcaption></figure>` : ''
    const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><meta name="theme-color" content="#060a12" />
<title>${escapeHtml(post.seoTitle)}</title><meta name="description" content="${escapeHtml(post.description)}" /><meta name="author" content="Darshan A M" /><meta name="robots" content="index,follow,max-image-preview:large" />
<link rel="canonical" href="${escapeHtml(url)}" /><link rel="stylesheet" href="/blog.css" /><link rel="icon" href="/favicon.svg" type="image/svg+xml" /><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin /><link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<meta property="og:type" content="article" /><meta property="og:title" content="${escapeHtml(post.seoTitle)}" /><meta property="og:description" content="${escapeHtml(post.description)}" /><meta property="og:url" content="${escapeHtml(url)}" /><meta property="og:image" content="${escapeHtml(image)}" /><meta property="article:published_time" content="${post.publishedAt}" /><meta property="article:modified_time" content="${post.updatedAt}" />
<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${escapeHtml(post.seoTitle)}" /><meta name="twitter:description" content="${escapeHtml(post.description)}" /><meta name="twitter:image" content="${escapeHtml(image)}" />
<script type="application/ld+json">${safeJsonLd}</script></head><body>
<header class="article-nav"><a class="article-brand" href="/">DARSHAN A M<span>AI ENGINEER · DATA SCIENTIST</span></a><nav><a href="/#work">Work</a><a href="/#blogs">Journal</a><a href="/#connect">Connect</a></nav></header>
<main><article class="article-page" itemscope itemtype="https://schema.org/BlogPosting"><a class="back-link" href="/#blogs">← Back to the journal</a><header class="article-heading"><div class="article-kicker">FIELD NOTES / ${escapeHtml(post.slug.toUpperCase())}</div><h1 itemprop="headline">${escapeHtml(post.title)}</h1><p class="article-deck" itemprop="description">${escapeHtml(post.excerpt)}</p><div class="article-meta"><span itemprop="author" itemscope itemtype="https://schema.org/Person"><span itemprop="name">Darshan A M</span></span><time datetime="${post.publishedAt}" itemprop="datePublished">${new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${post.publishedAt}T00:00:00Z`))}</time></div><div class="article-tags">${tags}</div></header>${cover}<div class="article-body" itemprop="articleBody">${renderMarkdown(post.content)}</div><footer class="article-footer"><span>AUTHOR / DARSHAN A M</span><a href="/#blogs">Explore more writing ↗</a></footer></article></main>
<footer class="article-site-footer"><span>© 2026 DARSHAN A M</span><a href="/">RETURN TO PORTFOLIO ↗</a></footer></body></html>`
    const output = join('dist', 'blog', post.slug, 'index.html')
    await mkdir(dirname(output), { recursive: true })
    await writeFile(output, html, 'utf8')
  }
  process.stdout.write(`Generated ${posts.length} crawlable blog page${posts.length === 1 ? '' : 's'} and sitemap.xml.\n`)
} catch (error) {
  process.stderr.write(`Could not generate blog pages: ${error instanceof Error ? error.message : 'invalid blog content'}\n`)
  process.exitCode = 1
}
