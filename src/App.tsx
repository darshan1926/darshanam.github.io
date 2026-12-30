import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BookOpen, CalendarDays, Check,
  GitBranch, Globe2, Layers3, LockKeyhole, Menu, MessageCircle, Network,
  Orbit, Play, ScanLine, Send, Shield, Sparkles, Terminal, X,
} from 'lucide-react'
import { profile, researchAreas } from './data/profile'
import type { Project } from './data/project-types'
import { skillGroups } from './data/skills'
import { experience } from './data/experience'
import { education } from './data/education'
import type { BlogPost } from './data/blog-types'
import publishedBlogPosts from './data/blog-posts.json'
import portrait from '../assets/images/darshan-optimized.jpg'
import { classifyPortfolioIntent, outOfScopeReply } from './data/assistant-knowledge'
import { loadAnalytics, track, updateAnalyticsConsent } from './services/analytics'
import { getAssistantAnswer } from './services/chatbot'
import { submitContactMessage } from './services/contact'
import { loadManagedProjects, parseProjectExport, saveManagedProjects } from './services/project-store'
import { loadManagedPosts, parseBlogExport, saveManagedPosts, slugifyBlogTitle } from './services/blog-store'
import './App.css'

type ChatMessage = { role: 'assistant' | 'user'; content: string }
const analyticsId = import.meta.env.VITE_GA4_MEASUREMENT_ID || profile.gaMeasurementId
const bookingUrlCandidate = import.meta.env.VITE_GOOGLE_CALENDAR_BOOKING_URL || ''
const schedulingUrl = /^https:\/\/(calendar\.google\.com|calendar\.app\.google)\//i.test(bookingUrlCandidate) ? bookingUrlCandidate : ''
const resumeUrl = import.meta.env.VITE_RESUME_URL || profile.resume
const staticBlogPosts = publishedBlogPosts as BlogPost[]
const isProjectEditMode = new URLSearchParams(window.location.search).get('edit') === '1'
const timelineEntries = experience
const researchSkillTargets: Record<string, string> = {
  'Applied machine learning': 'intelligence',
  'Computer vision': 'intelligence',
  'Large language models': 'llm',
  'Retrieval-augmented generation': 'llm',
  'Agentic workflows': 'agents',
  'AI security & privacy': 'security',
}
const labGraphPositions = [
  { label: 'AI / ML', left: '14%', top: '27%' },
  { label: 'LLM / RAG', left: '39%', top: '14%' },
  { label: 'AGENTS', left: '74%', top: '27%' },
  { label: 'SYSTEM DESIGN', left: '86%', top: '50%' },
  { label: 'DATA ENGINEERING', left: '74%', top: '73%' },
  { label: 'CLOUD / MLOPS', left: '50%', top: '86%' },
  { label: 'CYBERSECURITY', left: '26%', top: '73%' },
  { label: 'ROBOTICS', left: '14%', top: '50%' },
]

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const points = Array.from({ length: window.innerWidth < 700 ? 42 : 78 }, () => ({
      x: Math.random(), y: Math.random(), z: Math.random(), drift: (Math.random() - 0.5) * 0.00011,
    }))
    let width = 0
    let height = 0
    let frame = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const px = points.map((point) => ({ x: point.x * width, y: point.y * height, z: point.z }))
      px.forEach((point, index) => {
        for (let j = index + 1; j < px.length; j += 1) {
          const next = px[j]
          const dist = Math.hypot(point.x - next.x, point.y - next.y)
          if (dist < 105) {
            ctx.beginPath()
            ctx.moveTo(point.x, point.y)
            ctx.lineTo(next.x, next.y)
            ctx.strokeStyle = `rgba(97, 167, 255, ${(1 - dist / 105) * 0.12 * point.z})`
            ctx.lineWidth = 0.7
            ctx.stroke()
          }
        }
        ctx.beginPath()
        ctx.arc(point.x, point.y, 0.45 + point.z * 1.1, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(162, 209, 255, ${0.13 + point.z * 0.48})`
        ctx.fill()
      })
      if (!reducedMotion) {
        points.forEach((point) => { point.y -= 0.000045 + point.z * 0.00007; point.x += point.drift; if (point.y < 0) point.y = 1; if (point.x < 0) point.x = 1; if (point.x > 1) point.x = 0 })
        frame = requestAnimationFrame(draw)
      }
    }
    const handleResize = () => { resize(); if (reducedMotion) draw() }
    resize()
    draw()
    window.addEventListener('resize', handleResize)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', handleResize) }
  }, [])
  return <canvas className="particle-field" ref={canvasRef} aria-hidden="true" />
}

function SignalOrb({ small = false }: { small?: boolean }) {
  return <div className={`signal-orb${small ? ' signal-orb-small' : ''}`} aria-hidden="true">
    <div className="orb-core"><span /><span /><span /></div>
    <i className="orb-ring ring-one" /><i className="orb-ring ring-two" /><i className="orb-ring ring-three" />
  </div>
}

function SectionHeading({ index, eyebrow, title, detail }: { index: string; eyebrow: string; title: string; detail: string }) {
  return <div className="section-heading">
    <div className="section-kicker"><span>{index}</span><i />{eyebrow}</div>
    <div className="section-title-row"><h2>{title}</h2><p>{detail}</p></div>
  </div>
}

function App() {
  const [activeSkill, setActiveSkill] = useState(skillGroups[0])
  const [projects, setProjects] = useState<Project[]>(loadManagedProjects)
  const [activeExperienceIndex, setActiveExperienceIndex] = useState(0)
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => loadManagedPosts(staticBlogPosts))
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [projectEditorOpen, setProjectEditorOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [blogEditorOpen, setBlogEditorOpen] = useState(false)
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null)
  const [projectNotice, setProjectNotice] = useState('')
  const [blogNotice, setBlogNotice] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatBusy, setChatBusy] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', content: `Hello, I’m the portfolio interface for ${profile.name}. Ask me about project artifacts, areas of focus, or professional details.` }])
  const [contactState, setContactState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [menuOpen, setMenuOpen] = useState(false)
  const [consent, setConsent] = useState<'unknown' | 'accepted' | 'declined'>(() => (localStorage.getItem('portfolio-analytics-consent') as 'accepted' | 'declined' | null) ?? 'unknown')
  const [activeSection, setActiveSection] = useState('top')
  const [showPrivacySettings, setShowPrivacySettings] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const importProjectsRef = useRef<HTMLInputElement>(null)
  const importBlogsRef = useRef<HTMLInputElement>(null)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const sectionHash = window.location.hash.slice(1)
    if (sectionHash && document.getElementById(sectionHash)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
    }
  }, [])

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'))
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveSection(entry.target.id) })
    }, { rootMargin: '-32% 0px -58% 0px' })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' }) }, [messages, chatBusy, prefersReducedMotion])

  useEffect(() => {
    if (!chatOpen && !activeProject) return
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = document.querySelector<HTMLElement>('.modal-backdrop [role="dialog"]')
    const focusable = dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href]')
    focusable?.[0]?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') { setChatOpen(false); setActiveProject(null); return }
      if (event.key !== 'Tab' || !focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => { window.removeEventListener('keydown', onKeyDown); restoreFocusRef.current?.focus() }
  }, [chatOpen, activeProject])

  useEffect(() => {
    if (consent !== 'accepted' || !analyticsId || document.querySelector('[data-ga-loader]')) return
    loadAnalytics(analyticsId)
  }, [consent])

  const skills = useMemo(() => activeSkill.items, [activeSkill])
  const activeExperience = timelineEntries[activeExperienceIndex]

  async function sendMessage(value = chatInput) {
    const question = value.trim()
    if (!question || chatBusy) return
    const updated = [...messages, { role: 'user' as const, content: question }]
    setMessages(updated)
    setChatInput('')
    track('portfolio_chat_message')
    if (!classifyPortfolioIntent(question)) {
      setMessages([...updated, { role: 'assistant', content: outOfScopeReply }])
      return
    }
    setChatBusy(true)
    const reply = await getAssistantAnswer(question, Boolean(schedulingUrl))
    setMessages([...updated, { role: 'assistant', content: reply }])
    setChatBusy(false)
  }

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (contactState === 'sending') return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())
    setContactState('sending')
    try {
      await submitContactMessage(data)
      setContactState('sent')
      form.reset()
      track('portfolio_contact_submit')
    } catch { setContactState('error') }
  }

  function openChat() { setChatOpen(true); track('portfolio_chat_open') }
  function openProject(project: Project) { setActiveProject(project); track('portfolio_project_view', { project_id: project.id }) }
  function setAnalyticsChoice(choice: 'accepted' | 'declined') {
    localStorage.setItem('portfolio-analytics-consent', choice)
    setConsent(choice)
    updateAnalyticsConsent(choice)
    setShowPrivacySettings(false)
  }

  function openProjectEditor(project?: Project) {
    setEditingProject(project ?? null)
    setProjectNotice('')
    setProjectEditorOpen(true)
  }

  function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const textList = (name: string) => String(formData.get(name) ?? '').split(',').map((item) => item.trim()).filter(Boolean)
    const project: Project = {
      id: editingProject?.id ?? `project-${crypto.randomUUID?.() ?? Date.now()}`,
      title: String(formData.get('title') ?? ''),
      type: String(formData.get('type') ?? ''),
      color: String(formData.get('color') ?? '#8db8ff'),
      summary: String(formData.get('summary') ?? ''),
      problem: String(formData.get('problem') ?? ''),
      architecture: textList('architecture'),
      technologies: textList('technologies'),
      challenge: String(formData.get('challenge') ?? ''),
      outcome: String(formData.get('outcome') ?? ''),
      repository: String(formData.get('repository') ?? ''),
      demo: String(formData.get('demo') ?? ''),
      image: String(formData.get('image') ?? ''),
    }
    try {
      const next = editingProject ? projects.map((item) => item.id === project.id ? project : item) : [...projects, project]
      setProjects(saveManagedProjects(next))
      setProjectNotice(editingProject ? 'Project changes saved in this browser.' : 'Project added to this browser’s library.')
      setProjectEditorOpen(false)
      setEditingProject(null)
      form.reset()
    } catch { setProjectNotice('Could not save. Check field lengths and the link formats, then try again.') }
  }

  function deleteProject(project: Project) {
    if (!window.confirm(`Delete “${project.title}” from this browser’s project library?`)) return
    try {
      setProjects(saveManagedProjects(projects.filter((item) => item.id !== project.id)))
      setProjectNotice(`“${project.title}” was removed from this browser’s library.`)
    } catch { setProjectNotice('Could not update the project library.') }
  }

  function exportProjects() {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'portfolio-projects.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function importProjects(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    try {
      const imported = parseProjectExport(await file.text())
      setProjects(saveManagedProjects(imported))
      setProjectNotice(`Imported ${imported.length} project${imported.length === 1 ? '' : 's'} into this browser.`)
    } catch { setProjectNotice('That file is not a valid project export.') }
    input.value = ''
  }

  function openBlogEditor(post?: BlogPost) {
    setEditingBlog(post ?? null)
    setBlogNotice('')
    setBlogEditorOpen(true)
  }

  function saveBlogPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const title = String(formData.get('title') ?? '').trim()
    const post: BlogPost = {
      id: editingBlog?.id ?? `blog-${crypto.randomUUID?.() ?? Date.now()}`,
      slug: slugifyBlogTitle(String(formData.get('slug') || title)),
      title,
      seoTitle: String(formData.get('seoTitle') ?? '').trim(),
      description: String(formData.get('description') ?? '').trim(),
      excerpt: String(formData.get('excerpt') ?? '').trim(),
      content: String(formData.get('content') ?? '').trim(),
      tags: String(formData.get('tags') ?? '').split(',').map((tag) => tag.trim()).filter(Boolean),
      publishedAt: String(formData.get('publishedAt') ?? ''),
      updatedAt: new Date().toISOString().slice(0, 10),
      coverImage: String(formData.get('coverImage') ?? '').trim(),
    }
    try {
      const next = editingBlog ? blogPosts.map((item) => item.id === post.id ? post : item) : [...blogPosts, post]
      setBlogPosts(saveManagedPosts(next))
      setBlogNotice(editingBlog ? 'Post updated in this browser.' : 'Post added to this browser.')
      setBlogEditorOpen(false)
      setEditingBlog(null)
    } catch { setBlogNotice('Could not save. Check the SEO description, content, unique slug, and field lengths.') }
  }

  function deleteBlogPost(post: BlogPost) {
    if (!window.confirm(`Delete “${post.title}” from this browser’s blog library?`)) return
    try {
      setBlogPosts(saveManagedPosts(blogPosts.filter((item) => item.id !== post.id)))
      setBlogNotice(`“${post.title}” was removed from this browser’s blog library.`)
    } catch { setBlogNotice('Could not update the blog library.') }
  }

  function exportBlogPosts() {
    const blob = new Blob([JSON.stringify(blogPosts, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'portfolio-blog-posts.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function importBlogPosts(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    try {
      const imported = parseBlogExport(await file.text())
      setBlogPosts(saveManagedPosts(imported))
      setBlogNotice(`Imported ${imported.length} post${imported.length === 1 ? '' : 's'} into this browser.`)
    } catch { setBlogNotice('That file is not a valid blog export.') }
    input.value = ''
  }

  return <div className="site-shell" id="top">
    <ParticleField />
    <header className="command-header">
      <a className="wordmark" href="#top" aria-label="Back to the start"><span className="wordmark-mark">D<span>.</span></span><span className="wordmark-name">{profile.name.toUpperCase()}<small>INTELLIGENCE SYSTEMS</small></span></a>
      <div className="header-status"><span className="status-light" /> PERSONAL RESEARCH INTERFACE <span className="header-divider" /> SYS.01</div>
      <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={18} /> : <Menu size={18} />}</button>
      <nav className={`command-nav${menuOpen ? ' nav-open' : ''}`} aria-label="Primary navigation">
        {[['lab', 'Lab'], ['capabilities', 'Capabilities'], ['timeline', 'Experience'], ['work', 'Work'], ['security', 'Security'], ['education', 'Education'], ['blogs', 'Journal'], ['connect', 'Connect']].map(([href, label]) => <a key={href} href={`#${href}`} className={activeSection === href ? 'nav-active' : ''} aria-current={activeSection === href ? 'location' : undefined} onClick={(event) => {
          event.preventDefault()
          const target = document.getElementById(href)
          setActiveSection(href)
          setMenuOpen(false)
          if (window.location.hash) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
          if (target) {
            const headerHeight = document.querySelector('.command-header')?.getBoundingClientRect().height ?? 0
            window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight), behavior: prefersReducedMotion ? 'auto' : 'smooth' })
          }
        }}>{label}</a>)}
      </nav>
      <button className="header-assistant" onClick={openChat}><Sparkles size={14} /> Ask the interface</button>
    </header>

    <main>
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> AI ENGINEER <span className="eyebrow-dot">/</span> DATA SCIENTIST</div>
          <h1 id="hero-title">Building<br /><span>intelligence.</span><br />Engineering<br className="mobile-break" /> the future<span className="hero-period">.</span></h1>
          <p className="hero-lede">I explore the systems behind useful AI — from models and data to the interfaces that bring intelligence into the real world.</p>
          <div className="hero-ctas">
            <a className="button-primary" href="#lab">Explore my universe <ArrowDownRight size={16} /></a>
            <a className="button-quiet" href="#work">Discover projects <ArrowRight size={14} /></a>
            <button className="button-quiet" onClick={openChat}><span className="mini-signal"><i /></span> Talk to my AI assistant <ArrowRight size={14} /></button>
            {resumeUrl && <a className="button-quiet" href={resumeUrl} download onClick={() => track('portfolio_resume_download')}><ArrowDown size={14} /> Download resume</a>}
          </div>
          <div className="hero-meta">{profile.location && <span><Globe2 size={13} /> {profile.location}</span>}<span><span className="status-light" /> AREAS OF INTEREST</span><span>NODE / 01</span></div>
        </div>
        <div className="hero-visual" aria-label="Animated neural network visualization">
          <div className="hero-orbit orbit-a" /><div className="hero-orbit orbit-b" /><div className="hero-orbit orbit-c" />
          <div className="scan-beam" />
          <motion.div className="portrait-frame" animate={prefersReducedMotion ? {} : { y: [0, -7, 0], rotateY: [-3, 2, -3] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
            <img src={portrait} alt={`Portrait of ${profile.name}`} />
            <div className="portrait-corner corner-tl" /><div className="portrait-corner corner-br" />
          </motion.div>
          <div className="visual-label label-top"><span>FIG. 01</span><i /> NEURAL FIELD</div>
          <div className="visual-label label-side"><span>LATENT SPACE</span><b>MODEL / SURVEY</b></div>
          <div className="data-chip chip-left"><Network size={14} /><span>MODEL<br /><b>EXPLORATION</b></span></div>
          <div className="data-chip chip-right"><ScanLine size={14} /><span>RESEARCH<br /><b>IN PROGRESS</b></span></div>
          <div className="visual-coordinate">SYSTEM / AI-01</div>
          <SignalOrb small />
        </div>
        <a className="scroll-cue" href="#lab"><span>SCROLL TO EXPLORE</span><span className="scroll-line"><i /></span></a>
        <div className="hero-side-note">HUMAN-CENTERED INTELLIGENCE <i /> 2026</div>
      </section>

      <section className="statement-strip" aria-label="Areas of exploration"><div className="strip-label"><Orbit size={14} /> CURRENT ORBIT</div><div className="strip-items">{researchAreas.slice(0, 5).map((area, index) => <span key={area}>{area}<i>{index < 4 && '✳'}</i></span>)}</div></section>

      <section className="lab-section section-wrap" id="lab">
        <SectionHeading index="01" eyebrow="THE RESEARCH LAB" title="Curiosity, made tangible." detail="A working map of the questions I’m drawn to—and the systems I want to understand." />
        <div className="lab-layout">
          <div className="identity-panel">
            <div className="panel-topline"><span><span className="status-light" /> IDENTITY NODE</span><span>PROFILE / SOURCE</span></div>
            <div className="identity-portrait"><img src={portrait} alt="" /><div className="identity-crosshair" /></div>
            <div className="identity-name">{profile.name}<span> / AI ENGINEER</span></div>
            <p>{profile.summary}</p>
            <div className="identity-footer"><span>FOCUS</span><span>APPLIED INTELLIGENCE</span></div>
          </div>
          <div className="lab-main">
            <div className="lab-visual-panel">
              <div className="lab-panel-heading"><span><Layers3 size={15} /> SYSTEM MAP</span><span>08 LINKED AREAS · SELECT A NODE <i className="live-dot" /></span></div>
              <div className="lab-constellation">
                <div className="constellation-grid" />
                <svg viewBox="0 0 700 300" preserveAspectRatio="none" aria-hidden="true"><path d="M350 150 98 81M350 150 273 42M350 150 518 81M350 150 602 150M350 150 518 219M350 150 350 258M350 150 182 219M350 150 98 150M98 81 273 42 518 81 602 150 518 219 350 258 182 219 98 150 98 81M273 42 182 219M518 81 350 258M98 150 518 81" /></svg>
                {skillGroups.map((group, index) => {
                  const node = labGraphPositions[index]
                  return <motion.button type="button" key={group.id} className={`constellation-node${activeSkill.id === group.id ? ' is-active' : ''}`} aria-label={`Open ${group.label} in the capability graph`} aria-pressed={activeSkill.id === group.id} title={group.label} style={{ left: node.left, top: node.top, '--research-color': group.color } as React.CSSProperties} onClick={() => { setActiveSkill(group); document.getElementById('capabilities')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }) }} initial={prefersReducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * .045, duration: .3 }}><span className="node-ring" /><b>{node.label}</b></motion.button>
                })}
                <div className="constellation-center"><SignalOrb small /><span className="constellation-center-label">AI SYSTEM</span></div>
                <div className="lab-coordinate coord-a">CORE / 01</div><div className="lab-coordinate coord-b">CAPABILITY NETWORK · 08 NODES</div>
              </div>
            </div>
            <div className="research-list">
              <div className="research-list-heading"><span className="list-heading">QUESTIONS IN ORBIT</span><span className="research-hint">SELECT AN AREA TO VIEW ITS SKILLS</span></div>
              {researchAreas.map((area, index) => {
                const target = skillGroups.find((group) => group.id === researchSkillTargets[area]) ?? skillGroups[0]
                return <motion.a key={area} className="research-row" href="#capabilities" aria-label={`Explore ${area} skills`} style={{ '--research-color': target.color } as React.CSSProperties} onClick={() => setActiveSkill(target)} initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }} whileInView={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }} viewport={{ once: true, amount: .4 }} transition={{ delay: index * .045, duration: .28 }}><span>{String(index + 1).padStart(2, '0')}</span><b>{area}</b><ArrowUpRight size={14} /></motion.a>
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="capabilities-section section-wrap" id="capabilities">
        <SectionHeading index="02" eyebrow="CAPABILITY GRAPH" title="Ideas connect here." detail="Explore AI, deep learning, LLM and agent workflows, system design, cloud tooling, and clearly marked learning areas in cybersecurity and robotics." />
        <div className="graph-layout">
          <div className="graph-map" aria-label="Interactive capability categories">
            <div className="graph-grid" />
            <svg className="graph-lines" viewBox="0 0 600 460" preserveAspectRatio="none" aria-hidden="true"><path d="M300 230 120 85M300 230 480 85M300 230 32 230M300 230 568 230M300 230 120 375M300 230 480 375M300 230 300 55M300 230 300 405M120 85 300 55M480 85 300 55M120 375 300 405M480 375 300 405" /></svg>
            <div className="graph-center"><span><Network size={21} /></span><small>KNOWLEDGE<br />GRAPH</small></div>
            {skillGroups.map((group, index) => <button key={group.id} aria-pressed={activeSkill.id === group.id} onClick={() => setActiveSkill(group)} className={`graph-node node-${index}${activeSkill.id === group.id ? ' selected' : ''}`} style={{ '--node-color': group.color } as React.CSSProperties}><i /><span>{group.label}</span></button>)}
            <div className="graph-caption">SELECT A NODE TO INSPECT ITS SIGNAL</div>
          </div>
          <div className={`graph-detail${activeSkill.learning ? ' is-learning' : ''}`} style={{ '--active-color': activeSkill.color } as React.CSSProperties}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={activeSkill.id} className="graph-detail-content" initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
                <div className="detail-index"><span>NODE {String(skillGroups.indexOf(activeSkill) + 1).padStart(2, '0')}</span><span className="detail-pulse" /> {activeSkill.learning ? 'LEARNING FOCUS' : 'CAPABILITY AREA'}</div>
                <h3>{activeSkill.label}<span>.</span></h3>
                <p>{activeSkill.note}</p>
                {activeSkill.learning && <div className="skill-learning-note">FOUNDATION / CURRENT LEARNING AREA</div>}
                {activeSkill.subgroups ? <div className="skill-pill-groups">{activeSkill.subgroups.map((subgroup, groupIndex) => <section className="skill-pill-group" key={subgroup.label}><h4>{subgroup.label}</h4><div className="skill-pills">{subgroup.items.map((skill, itemIndex) => <motion.span key={skill} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (groupIndex * 0.04) + itemIndex * 0.02 }}>{skill}</motion.span>)}</div></section>)}</div> : <div className="skill-pills">{skills.map((skill, index) => <motion.span key={skill} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.035 }}>{skill}</motion.span>)}</div>}
                <div className="detail-foot"><span>{activeSkill.learning ? 'LEARNING FRONTIER' : 'TECHNICAL FOCUS'}</span><ArrowDownRight size={16} /></div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="timeline-section section-wrap" id="timeline">
        <SectionHeading index="03" eyebrow="CAREER / FIELD RECORD" title="Engineering AI that moves work forward." detail="Turning document workflows, data, and models into useful systems across RAG, agents, computer vision, forecasting, and generative AI." />
        <div className="career-console">
          <div className="career-console-top"><span><i /> CAREER SIGNAL / PROFESSIONAL EXPERIENCE</span><span>{String(timelineEntries.length).padStart(2, '0')} VERIFIED RECORDS <b>·</b> 2022 — PRESENT</span></div>
          <div className="career-selector" role="tablist" aria-label="Professional experience">
            <motion.div className="career-selector-progress" initial={{ width: '0%' }} animate={{ width: `${(activeExperienceIndex / Math.max(timelineEntries.length - 1, 1)) * 75}%` }} transition={{ duration: 0.55, ease: 'easeOut' }} />
            {timelineEntries.map((item, index) => <button key={`${item.date}-${item.title}`} role="tab" tabIndex={activeExperienceIndex === index ? 0 : -1} aria-selected={activeExperienceIndex === index} aria-controls="career-record" id={`career-tab-${index}`} className={`career-stop${activeExperienceIndex === index ? ' is-active' : ''}`} onClick={() => setActiveExperienceIndex(index)} onKeyDown={(event) => {
              const next = event.key === 'ArrowRight' ? (index + 1) % timelineEntries.length : event.key === 'ArrowLeft' ? (index - 1 + timelineEntries.length) % timelineEntries.length : event.key === 'Home' ? 0 : event.key === 'End' ? timelineEntries.length - 1 : -1
              if (next < 0) return
              event.preventDefault()
              setActiveExperienceIndex(next)
              document.getElementById(`career-tab-${next}`)?.focus()
            }}>
              <span className="career-stop-node"><i /></span><span className="career-stop-number">RECORD / 0{index + 1}</span><span className="career-stop-title">{item.title}</span><span className="career-stop-date">{item.date}</span>
            </button>)}
          </div>
          <div className="career-record-wrap">
            <AnimatePresence mode="wait">
              <motion.article key={activeExperience.title} className="career-record" id="career-record" role="tabpanel" aria-labelledby={`career-tab-${activeExperienceIndex}`} initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
                <div className="career-record-identity"><span className="career-record-index">FIELD LOG / {String(activeExperienceIndex + 1).padStart(2, '0')}</span><span className="career-record-date">{activeExperience.date}{activeExperienceIndex === 0 && <b><i /> CURRENT ROLE</b>}</span><h3>{activeExperience.title}<span>.</span></h3><p>{activeExperience.organization}</p><span className="career-record-location">{activeExperience.location}</span><div className="career-signal-art" aria-hidden="true"><i /><i /><i /><i /><i /><span /></div></div>
                <div className="career-contributions"><div className="career-contributions-head"><span>SELECTED BUILDS / MEASURED IMPACT</span><span>ROLE SUMMARY</span></div><div className="career-tech-label">TECHNOLOGY / METHODS</div><div className="career-tech-stack">{activeExperience.focus.map((technology) => <span key={technology}>{technology}</span>)}</div><div className="career-impact"><span>OUTCOME SIGNALS / RESUME</span><div>{activeExperience.impact.map((item) => <div className="career-impact-stat" key={`${item.value}-${item.label}`}><strong>{item.value}</strong><small>{item.label}</small></div>)}</div></div><div className="career-narrative"><motion.p key={activeExperience.title} initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38 }}>{activeExperience.details.join(' ')}</motion.p></div></div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
        <div className="career-lead"><div><span>FOR TEAMS / FOUNDERS / PROJECT PARTNERS</span><h3>Have an AI workflow worth improving?</h3><p>I collaborate on focused AI and data projects—from document intelligence and agentic workflows to model adaptation, computer vision, and forecasting. Tell me what you’re trying to solve, and we can explore a practical first step.</p></div><a href="#connect">Discuss a project <ArrowUpRight size={15} /></a></div>
      </section>

      <section className="work-section section-wrap" id="work">
        <SectionHeading index="04" eyebrow="PROJECT LIBRARY" title="Your work, your collection." detail="This project library starts empty. Add the projects you want to showcase, then edit or remove them at any time." />
        <div className="work-toolbar"><span>PROJECT INDEX <b>{String(projects.length).padStart(2, '0')}</b></span><span>{projects.length ? 'SELECT A PROJECT' : 'NO PROJECTS ADDED'} <ArrowDown size={13} /></span><span>{isProjectEditMode ? 'EDITOR / LOCAL' : 'CURATED BY YOU'}</span>{isProjectEditMode && <div className="project-toolbar-actions"><button onClick={() => openProjectEditor()}><span>+</span> ADD PROJECT</button><button onClick={exportProjects}>EXPORT JSON</button><button onClick={() => importProjectsRef.current?.click()}>IMPORT JSON</button><input ref={importProjectsRef} type="file" accept="application/json,.json" hidden onChange={(event) => void importProjects(event)} /></div>}</div>
        {isProjectEditMode && <div className="project-editor-notice" role="status"><LockKeyhole size={14} /><span>Editor mode is on. Changes are saved in this browser only. Export your library to move it to another device or update the published source.</span></div>}
        {projectNotice && <p className="project-notice" role="status">{projectNotice}</p>}
        {projectEditorOpen && isProjectEditMode && <form className="project-editor" onSubmit={saveProject}>
          <div className="project-editor-head"><div><span>{editingProject ? 'UPDATE PROJECT' : 'NEW PROJECT'}</span><h3>{editingProject ? `Edit ${editingProject.title}` : 'Build a project entry'}</h3></div><button type="button" aria-label="Close project editor" onClick={() => { setProjectEditorOpen(false); setEditingProject(null) }}><X size={17} /></button></div>
          <div className="project-editor-fields">
            <label>PROJECT TITLE<input name="title" required minLength={2} maxLength={90} defaultValue={editingProject?.title ?? ''} placeholder="e.g. Document intelligence agent" /></label>
            <label>DISCIPLINE<input name="type" required minLength={2} maxLength={80} defaultValue={editingProject?.type ?? ''} placeholder="e.g. Agentic AI" /></label>
            <label className="editor-wide">SHORT SUMMARY<textarea name="summary" required minLength={2} maxLength={360} rows={2} defaultValue={editingProject?.summary ?? ''} placeholder="What does this project do?" /></label>
            <label>PROBLEM<input name="problem" maxLength={1000} defaultValue={editingProject?.problem ?? ''} placeholder="The problem it addresses" /></label>
            <label>CHALLENGE<input name="challenge" maxLength={1000} defaultValue={editingProject?.challenge ?? ''} placeholder="An engineering challenge" /></label>
            <label className="editor-wide">WORKFLOW STEPS <span className="optional">COMMA SEPARATED</span><input name="architecture" maxLength={600} defaultValue={editingProject?.architecture.join(', ') ?? ''} placeholder="Documents, retrieval, answer" /></label>
            <label className="editor-wide">TECHNOLOGIES <span className="optional">COMMA SEPARATED</span><input name="technologies" maxLength={900} defaultValue={editingProject?.technologies.join(', ') ?? ''} placeholder="Python, FastAPI, ChromaDB" /></label>
            <label>REPOSITORY URL<input name="repository" type="url" maxLength={400} defaultValue={editingProject?.repository ?? ''} placeholder="https://github.com/..." /></label>
            <label>LIVE DEMO URL<input name="demo" type="url" maxLength={400} defaultValue={editingProject?.demo ?? ''} placeholder="https://..." /></label>
            <label>IMAGE PATH <span className="optional">OPTIONAL · LOCAL /PUBLIC PATH</span><input name="image" maxLength={400} defaultValue={editingProject?.image ?? ''} placeholder="/assets/images/project.jpg" /></label>
            <label>ACCENT COLOR<input name="color" type="color" defaultValue={editingProject?.color ?? '#8db8ff'} /></label>
            <label className="editor-wide">RESULT / IMPACT<input name="outcome" maxLength={1000} defaultValue={editingProject?.outcome ?? ''} placeholder="Add a result only when verified" /></label>
          </div>
          <div className="project-editor-bottom"><span>Only enter verified claims and measurable results.</span><button className="submit-button" type="submit">Save project <Check size={14} /></button></div>
        </form>}
        {projects.length ? <div className="project-grid">{projects.map((project, index) => <div className="project-record" key={project.id} style={{ '--project-color': project.color } as React.CSSProperties}>
          <button className={`project-tile project-${(index % 6) + 1}`} onClick={() => openProject(project)}>
            <div className="project-image">{project.image ? <img src={project.image} alt="" loading="lazy" /> : <div className="project-placeholder"><Network size={32} /><span>PROJECT / {String(index + 1).padStart(2, '0')}</span><i /><i /><i /></div>}<div className="image-wash" /><span className="project-number">{String(index + 1).padStart(2, '0')}</span><span className="project-open"><ArrowUpRight size={17} /></span><span className="project-scan" /></div>
            <div className="project-meta"><span>{project.type}</span><span>PROJECT {String(index + 1).padStart(2, '0')}</span></div>
            <h3>{project.title}</h3><p>{project.summary}</p>
          </button>
          {isProjectEditMode && <div className="project-admin-actions"><button onClick={() => openProjectEditor(project)}>EDIT ENTRY</button><button onClick={() => deleteProject(project)}>DELETE</button></div>}
        </div>)}</div> : <div className="project-empty"><div className="empty-orbit"><span /><i /></div><div><span>{isProjectEditMode ? 'EDITOR READY' : 'PROJECT LIBRARY'}</span><h3>{isProjectEditMode ? 'Add the first one.' : 'Nothing here yet.'}</h3><p>{isProjectEditMode ? 'Use Add Project to create an entry. Your library is stored in this browser.' : 'Projects will appear here when you add them to your portfolio.'}</p>{isProjectEditMode && <button onClick={() => openProjectEditor()}><span>+</span> ADD YOUR FIRST PROJECT</button>}</div></div>}
        <div className="project-note"><span className="note-mark">i</span> Project descriptions, links, architecture, and results are editable. Only the current browser library changes until you export and publish an updated source file.</div>
      </section>

      <section className="security-section section-wrap" id="security">
        <SectionHeading index="05" eyebrow="SECURITY LENS" title="Intelligence needs boundaries." detail="Security and privacy belong in the design of an AI system, not at the edge of it." />
        <div className="security-console">
          <div className="console-left"><div className="console-chrome"><span><i /> <i /> <i /></span><span>SECURITY / OBSERVATION</span><span>DEMO</span></div>
            <div className="console-map"><div className="radar-sweep" /><div className="radar-circle circle-one" /><div className="radar-circle circle-two" /><div className="radar-circle circle-three" /><svg viewBox="0 0 500 300" aria-hidden="true"><path d="M63 176 137 105 219 148 296 85 372 132 443 72M63 176 142 237 219 148 302 227 372 132 440 218M137 105 142 237M296 85 302 227" /></svg><span className="map-node m1" /><span className="map-node m2" /><span className="map-node m3" /><span className="map-node m4" /><span className="map-node m5" /><div className="map-center"><LockKeyhole size={17} /></div></div>
            <div className="console-log"><span>09:41:02</span><b>TRUST BOUNDARY</b><span>DEMONSTRATION VISUALIZATION</span><i>SIMULATED</i></div>
          </div>
          <div className="console-right"><div className="security-label"><Shield size={15} /> SECURITY PRINCIPLES</div><h3>Build for<br /><em>resilience.</em></h3><p>Areas I’m interested in exploring at the intersection of AI systems, user trust, and defensive design.</p><ul>{['Prompt injection resistance', 'Model & data privacy', 'Adversarial robustness', 'Secure AI architecture'].map((item, i) => <li key={item}><span>0{i + 1}</span>{item}<ArrowUpRight size={13} /></li>)}</ul><span className="safety-note">Illustrative interface only · no live monitoring or security testing</span></div>
        </div>
      </section>

      <section className="education-section section-wrap" id="education">
        <SectionHeading index="06" eyebrow="ACADEMIC BACKGROUND" title="A foundation still in progress." detail="Formal study alongside continued exploration of applied AI and data science." />
        <div className="education-heading-status"><span><i /> LEARNING CONTINUES</span><span>ACADEMIC RECORDS / {String(education.length).padStart(2, '0')}</span></div>
        <div className="education-ledger">{education.map((item, index) => <article className="education-row" key={`${item.date}-${item.title}`}><span className="education-index">0{index + 1}</span><div className="education-period">{item.date}{index === 0 && <b>IN PROGRESS</b>}</div><div className="education-detail"><h4>{item.title}</h4><span>{item.organization}{item.location ? ` · ${item.location}` : ''}</span>{item.details.map((detail) => <p key={detail}>{detail}</p>)}</div><span className="education-arrow"><ArrowUpRight size={15} /></span></article>)}</div>
      </section>

      <section className="journal-section section-wrap" id="blogs">
        <SectionHeading index="07" eyebrow="FIELD NOTES / JOURNAL" title="Ideas worth writing down." detail="Notes on building AI systems, working with data, and thinking carefully about technology in practice." />
        {isProjectEditMode && <div className="journal-toolbar"><span><BookOpen size={13} /> JOURNAL EDITOR / LOCAL DRAFTS</span><div><button onClick={() => openBlogEditor()}><b>+</b> WRITE A POST</button><button onClick={exportBlogPosts}>EXPORT JSON</button><button onClick={() => importBlogsRef.current?.click()}>IMPORT JSON</button><input ref={importBlogsRef} type="file" accept="application/json,.json" hidden onChange={(event) => void importBlogPosts(event)} /></div></div>}
        {isProjectEditMode && <div className="journal-editor-note" role="status">Drafts save in this browser. Export them, run <code>npm run blogs:sync -- portfolio-blog-posts.json</code>, then build and deploy to publish crawlable article pages.</div>}
        {blogNotice && <p className="journal-notice" role="status">{blogNotice}</p>}
        {blogEditorOpen && isProjectEditMode && <form className="blog-editor" onSubmit={saveBlogPost}>
          <div className="blog-editor-heading"><div><span>{editingBlog ? 'EDIT FIELD NOTE' : 'NEW FIELD NOTE'}</span><h3>{editingBlog ? editingBlog.title : 'Compose a post'}</h3></div><button type="button" aria-label="Close blog editor" onClick={() => { setBlogEditorOpen(false); setEditingBlog(null) }}><X size={17} /></button></div>
          <div className="blog-editor-fields">
            <label>ARTICLE TITLE<input name="title" required minLength={5} maxLength={120} defaultValue={editingBlog?.title ?? ''} placeholder="A clear, descriptive article title" /></label>
            <label>URL SLUG<input name="slug" maxLength={80} defaultValue={editingBlog?.slug ?? ''} placeholder="generated-from-title" /></label>
            <label>SEO TITLE<input name="seoTitle" required minLength={5} maxLength={70} defaultValue={editingBlog?.seoTitle ?? ''} placeholder="Search result title" /></label>
            <label>PUBLISH DATE<input name="publishedAt" type="date" required defaultValue={editingBlog?.publishedAt ?? new Date().toISOString().slice(0, 10)} /></label>
            <label className="blog-editor-wide">META DESCRIPTION<input name="description" required minLength={50} maxLength={170} defaultValue={editingBlog?.description ?? ''} placeholder="A specific summary for search results (50–170 characters)" /></label>
            <label className="blog-editor-wide">ARTICLE EXCERPT<textarea name="excerpt" required minLength={20} maxLength={320} rows={2} defaultValue={editingBlog?.excerpt ?? ''} placeholder="A short introduction shown in the journal." /></label>
            <label>TAGS <span>COMMA SEPARATED · UP TO 10</span><input name="tags" maxLength={420} defaultValue={editingBlog?.tags.join(', ') ?? ''} placeholder="LLMs, RAG, AI engineering" /></label>
            <label>COVER IMAGE <span>OPTIONAL · LOCAL /PUBLIC PATH</span><input name="coverImage" maxLength={400} defaultValue={editingBlog?.coverImage ?? ''} placeholder="/assets/images/article-cover.jpg" /></label>
            <label className="blog-editor-wide">ARTICLE BODY <span>MARKDOWN · HEADINGS, LISTS, LINKS, CODE</span><textarea name="content" required minLength={50} maxLength={30000} rows={12} defaultValue={editingBlog?.content ?? ''} placeholder={'## The problem\n\nExplain the context, your approach, and what you learned. Use clear headings and specific examples.'} /></label>
          </div>
          <div className="blog-editor-bottom"><span>Write original, useful information. Avoid unsupported claims.</span><button className="submit-button" type="submit">Save draft <Check size={14} /></button></div>
        </form>}
        {blogPosts.length ? <div className="journal-list">{blogPosts.map((post, index) => {
          const isPublished = staticBlogPosts.some((publishedPost) => publishedPost.id === post.id && publishedPost.slug === post.slug)
          return <article className="journal-entry" key={post.id}>
            <span className="journal-entry-number">{String(index + 1).padStart(2, '0')}</span><div className="journal-entry-main"><div className="journal-entry-meta"><time dateTime={post.publishedAt}>{post.publishedAt}</time><span>{post.tags.slice(0, 3).join(' · ') || 'AI ENGINEERING'}</span>{!isPublished && <b>DRAFT / NOT DEPLOYED</b>}</div><h3>{isPublished ? <a href={`/blog/${post.slug}/`}>{post.title}<ArrowUpRight size={15} /></a> : post.title}</h3><p>{post.excerpt}</p><div className="journal-entry-read">{isPublished ? 'READ ARTICLE' : 'PUBLISH TO OPEN ARTICLE'} <ArrowRight size={13} /></div></div><div className="journal-entry-side"><span>FIELD NOTE / {String(index + 1).padStart(2, '0')}</span>{isProjectEditMode && <div><button onClick={() => openBlogEditor(post)}>EDIT</button><button onClick={() => deleteBlogPost(post)}>DELETE</button></div>}</div>
          </article>
        })}</div> : <div className="journal-empty"><div className="journal-empty-symbol"><BookOpen size={24} /><i /></div><div><span>JOURNAL / NO POSTS YET</span><h3>{isProjectEditMode ? 'Start your first field note.' : 'The journal is ready.'}</h3><p>{isProjectEditMode ? 'Write an article in the editor. It stays here until you export and publish it.' : 'Writing will appear here as new notes are published.'}</p>{isProjectEditMode && <button onClick={() => openBlogEditor()}>WRITE THE FIRST POST <ArrowUpRight size={13} /></button>}</div></div>}
        {!isProjectEditMode && blogPosts.length > 0 && <div className="journal-footnote"><span /> Articles use indexable pages with author, date, and structured article metadata.</div>}
      </section>

      <section className="connect-section section-wrap" id="connect">
        <SectionHeading index="08" eyebrow="ESTABLISH A CONNECTION" title="Good work starts with a conversation." detail="Have an interesting AI problem, research question, or role in mind? Send a note below." />
        <div className="connect-layout"><div className="connect-copy"><div className="connect-visual"><div className="connect-orbit o1" /><div className="connect-orbit o2" /><SignalOrb /></div><span className="connect-small">CHANNEL 01 / PROFESSIONAL</span><h3>Let’s find the<br /><span>signal.</span></h3><p>{schedulingUrl ? 'Choose an available time through Google Calendar, or send a message with the secure form.' : 'Use the secure message interface to share context. Meeting times will appear here once Google Calendar is connected.'}</p><div className="connect-config"><span><span className={`status-light ${profile.email ? '' : 'status-muted'}`} /> {profile.email ? 'EMAIL ROUTE CONFIGURED' : 'EMAIL ROUTE NOT CONFIGURED'}</span><span>{schedulingUrl ? 'GOOGLE CALENDAR CONNECTED' : 'CALENDAR LINK PENDING'}</span></div></div>
          <div className="connect-actions">{schedulingUrl ? <><a className="schedule-link" href={schedulingUrl} target="_blank" rel="noreferrer" onClick={() => track('portfolio_meeting_click')}><CalendarDays size={14} /><span>BOOK A MEETING</span><ArrowUpRight size={14} /></a><p className="schedule-provider-note">Select a live time in Google Calendar. It handles timezone conversion and sends the calendar invitation.</p></> : <span className="schedule-pending"><span /> GOOGLE CALENDAR LINK NOT CONFIGURED</span>}{resumeUrl && <a className="resume-link" href={resumeUrl} target="_blank" rel="noreferrer" onClick={() => track('portfolio_resume_download')}>Download resume <ArrowDown size={13} /></a>}</div>
          <form className="contact-terminal" onSubmit={submitContact}>
            <div className="form-topline"><span><Terminal size={14} /> SECURE MESSAGE</span><span>ENCRYPTED IN TRANSIT</span></div>
            <div className="form-fields"><label>YOUR NAME<input required name="name" autoComplete="name" maxLength={100} placeholder="Full name" /></label><label>EMAIL ADDRESS<input required name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@company.com" /></label><label>COMPANY <span className="optional">OPTIONAL</span><input name="company" autoComplete="organization" maxLength={120} placeholder="Organization" /></label><label>SUBJECT<input required name="subject" maxLength={160} placeholder="What would you like to discuss?" /></label><label className="message-field">MESSAGE<textarea required name="message" maxLength={4000} rows={3} placeholder="A little context helps me get back to you thoughtfully…" /></label><label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <div className="form-bottom"><span className={`form-status status-${contactState}`}>{contactState === 'sent' ? <><Check size={13} /> Message accepted for delivery.</> : contactState === 'error' ? <>Delivery is unavailable. Check the Netlify email configuration.</> : contactState === 'sending' ? <>TRANSMITTING…</> : <>YOUR DETAILS STAY OUT OF ANALYTICS</>}</span><button className="submit-button" type="submit" disabled={contactState === 'sending'}>{contactState === 'sending' ? 'Sending' : 'Send message'} <Send size={14} /></button></div>
          </form>
        </div>
      </section>

      <section className="shutdown-section"><div className="shutdown-grid" /><div className="shutdown-kicker"><span /> END OF TRANSMISSION <span /></div><p>Intelligence is built.<br /><em>The future is engineered.</em></p><a href="#top" className="back-top">RETURN TO ORIGIN <ArrowUpRight size={14} /></a><div className="shutdown-signal"><span /><span /><span /><span /><span /><span /><span /></div></section>
    </main>

    <footer className="site-footer"><a className="footer-brand" href="#top">{profile.name}<span>© 2026</span></a><span>DESIGNED AROUND QUESTIONS, BUILT WITH INTENT.</span><div className="footer-links">{profile.github ? <a href={profile.github} target="_blank" rel="noreferrer" onClick={() => track('portfolio_github_click')}><GitBranch size={14} /> GITHUB</a> : <span><GitBranch size={14} /> GITHUB PENDING</span>}{profile.linkedin ? <a href={profile.linkedin} target="_blank" rel="noreferrer"><Globe2 size={14} /> LINKEDIN</a> : <span><Globe2 size={14} /> LINKEDIN PENDING</span>}{resumeUrl ? <a href={resumeUrl} target="_blank" rel="noreferrer" onClick={() => track('portfolio_resume_download')}><ArrowDown size={14} /> RESUME</a> : <span><ArrowDown size={14} /> RESUME PENDING</span>}{analyticsId && <button className="privacy-link" onClick={() => setShowPrivacySettings(true)}>PRIVACY SETTINGS</button>}</div></footer>

    <button className="assistant-fab" onClick={openChat} aria-label="Open AI portfolio assistant"><span className="fab-orb"><i /><i /><i /></span><span>ASK THE INTERFACE</span><MessageCircle size={15} /></button>

    {analyticsId && (consent === 'unknown' || showPrivacySettings) && <div className="consent-panel"><div><b>Analytics preference</b><p>Optional, privacy-conscious site analytics help me understand which areas are useful. No chat content or personal details are sent.</p></div><button onClick={() => setAnalyticsChoice('declined')}>Decline</button><button className="consent-accept" onClick={() => setAnalyticsChoice('accepted')}>Allow analytics</button></div>}

    <AnimatePresence>{chatOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setChatOpen(false) }}>
      <motion.div className="chat-window" role="dialog" aria-modal="true" aria-labelledby="chat-title" initial={{ y: 20, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 16, opacity: 0, scale: 0.98 }}>
        <div className="chat-head"><div className="chat-head-orb"><SignalOrb small /></div><div><span>PERSONAL KNOWLEDGE INTERFACE</span><h2 id="chat-title">Portfolio assistant</h2><small><i /> VERIFIED KNOWLEDGE MODE</small></div><button aria-label="Close assistant" onClick={() => setChatOpen(false)}><X size={18} /></button></div>
        <div className="chat-suggestions"><span>START WITH</span>{['What areas are you exploring?', 'Tell me about the projects', 'How can I contact you?'].map((question) => <button key={question} onClick={() => sendMessage(question)}>{question}<ArrowUpRight size={12} /></button>)}</div>
        <div className="chat-messages" aria-live="polite">{messages.map((message, i) => <div className={`chat-message ${message.role}`} key={`${i}-${message.role}`}><span>{message.role === 'assistant' ? 'SYSTEM' : 'YOU'}</span><p>{message.content}</p></div>)}{chatBusy && <div className="chat-message assistant"><span>SYSTEM</span><p className="typing-indicator"><i /><i /><i /></p></div>}<div ref={chatEndRef} /></div>
        <form className="chat-input" onSubmit={(event) => { event.preventDefault(); void sendMessage() }}><input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask about the portfolio…" aria-label="Ask the portfolio assistant" maxLength={1000} /><button type="button" aria-label="Voice input is not configured" title="Voice input is not configured"><AudioLines size={17} /></button><button className="chat-send" aria-label="Send message" disabled={chatBusy || !chatInput.trim()}><ArrowUpRight size={17} /></button></form>
        <div className="chat-foot"><LockKeyhole size={11} /> Answers are limited to verified portfolio information. No meeting is booked here.</div>
      </motion.div>
    </motion.div>}</AnimatePresence>

    <AnimatePresence>{activeProject && <motion.div className="modal-backdrop project-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveProject(null) }}>
      <motion.div className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-title" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
        <button className="modal-close" aria-label="Close project details" onClick={() => setActiveProject(null)}><X size={19} /></button><div className="project-modal-image" style={{ '--project-color': activeProject.color } as React.CSSProperties}>{activeProject.image ? <img src={activeProject.image} alt="" /> : <div className="project-modal-art"><SignalOrb /></div>}<span>{activeProject.type.toUpperCase()} / PROJECT</span></div>
        <div className="project-modal-body"><div className="modal-index">PROJECT FILE / {activeProject.id.toUpperCase()}</div><h2 id="project-title">{activeProject.title}<span>.</span></h2><p className="modal-summary">{activeProject.summary}</p><div className="project-facts">{activeProject.problem && <div><span>PROBLEM SPACE</span><p>{activeProject.problem}</p></div>}{activeProject.architecture.length > 0 && <div><span>WORKFLOW / ARCHITECTURE</span><div className="architecture-flow">{activeProject.architecture.map((step, i) => <span key={step}>{step}{i < activeProject.architecture.length - 1 && <ArrowRight size={12} />}</span>)}</div></div>}{activeProject.technologies.length > 0 && <div><span>TECHNOLOGIES</span><div className="skill-pills project-tech-pills">{activeProject.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></div>}{activeProject.challenge && <div><span>ENGINEERING CHALLENGE</span><p>{activeProject.challenge}</p></div>}{activeProject.outcome && <div><span>OUTCOME / IMPACT</span><p>{activeProject.outcome}</p></div>}</div><div className="modal-integrations">{activeProject.repository ? <a href={activeProject.repository} target="_blank" rel="noreferrer" onClick={() => track('portfolio_github_click')}><GitBranch size={14} /> OPEN REPOSITORY <ArrowUpRight size={12} /></a> : <span><GitBranch size={14} /> REPOSITORY NOT ADDED</span>}{activeProject.demo ? <a href={activeProject.demo} target="_blank" rel="noreferrer"><Play size={13} /> OPEN LIVE DEMO <ArrowUpRight size={12} /></a> : <span><Play size={13} /> LIVE DEMO NOT ADDED</span>}</div></div>
      </motion.div>
    </motion.div>}</AnimatePresence>
  </div>
}

export default App
