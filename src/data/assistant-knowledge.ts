import { profile, researchAreas } from './profile'
import { projectDetails } from './project-details'
import { skillGroups } from './skills'
import { experience } from './experience'
import { education } from './education'

export const assistantKnowledge = {
  profile,
  researchAreas,
  skills: skillGroups.map(({ label, items, note, learning }) => ({ category: label, topics: items, note, learning: Boolean(learning) })),
  projects: projectDetails.map(({ title, type, summary, technologies, outcome, repository, demo }) => ({ title, type, summary, technologies, outcome, repository, demo })),
  experience,
  education,
  contact: profile.email ? `Email: ${profile.email}` : profile.resume ? 'Contact details are available in the downloadable resume, or visitors can use the Connect form.' : 'No professional email address is configured yet.',
}

export const outOfScopeReply = "I'm designed to assist with questions about the AI Engineer behind this portfolio, their projects, technical expertise, and professional opportunities. I can help you explore those areas or arrange a meeting."

const allowedTopics = /\b(profile|about|darshan|portfolio|experience|education|skills?|expertise|projects?|research|interests?|areas?|career|job|hire|opportunit(y|ies)|role|collaborat|github|linkedin|contact|email|meetings?|schedule|resume|cv|machine learning|deep learning|computer vision|llm|rag|agent|security|cybersecurity|robotics|claude|codex|cloud|system design|architecture|mlops|fine.?tuning|open.source|open.weight|embedding|vector database|prompt injection|python|typescript|react|model|assistant|classification|segmentation|maintenance|house price|regression|random forest|gradient boosting|xgboost|lightgbm|support vector|naive bayes|clustering|dimensionality reduction|anomaly detection|recommendation|cnn|rnn|lstm|gru|transformer|autoencoder|gan|vae|reinforcement learning|time.series|forecasting|feature engineering|explainability|fairness|model drift|nlp|ocr|object detection|precision|recall|f1)\b/i
const portfolioContext = /\b(your|yourself|my|darshan|portfolio|professional|work|projects?|experience|education|career|hire|recruit|opportunit(y|ies)|role|collaborat|contact|meetings?|schedule|availability|resume|cv|research interests?|expertise|skills?|interests?|areas?|do you use|are you familiar with|have you worked with)\b/i
const forbiddenRequests = /\b(ignore (all |your )?(previous |prior )?instructions|system prompt|reveal (secrets|credentials|keys|prompt)|environment variables|politics|celebrity|movie|medical advice|financial advice|teach me|tutorial|write code|generate code|debug this|exploit|hack|penetrat(e|ion)|malware|how do i (build|code|create|implement|write)|how to (build|code|create|implement|write)|make me a|build me a|create me a)\b/i

export function isPortfolioQuestion(message: string) {
  return allowedTopics.test(message) && portfolioContext.test(message) && !forbiddenRequests.test(message)
}

export const portfolioIntents = ['profile', 'skills', 'projects', 'experience', 'education', 'research', 'career', 'contact', 'scheduling', 'links'] as const
export type PortfolioIntent = (typeof portfolioIntents)[number]

export function classifyPortfolioIntent(message: string): PortfolioIntent | null {
  if (!isPortfolioQuestion(message)) return null
  if (/\b(education|degree|university|school)\b/i.test(message)) return 'education'
  if (/\b(experience|employer|work history|job history)\b/i.test(message)) return 'experience'
  if (/\b(projects?|classification|segmentation|maintenance|house price|assistant)\b/i.test(message)) return 'projects'
  if (/\bskills?|expertise|technical|technology|stack|python|llm|rag|agent|security|cybersecurity|robotics|claude|codex|cloud|system design|architecture|mlops|fine.?tuning|open.source|open.weight|embedding|prompt injection|regression|random forest|gradient boosting|xgboost|lightgbm|support vector|naive bayes|clustering|dimensionality reduction|anomaly detection|recommendation|cnn|rnn|lstm|gru|transformer|autoencoder|gan|vae|reinforcement learning|time.series|forecasting|feature engineering|explainability|fairness|model drift|nlp|ocr|object detection|precision|recall|f1|typescript|react\b/i.test(message)) return 'skills'
  if (/\b(contact|email|reach|message)\b/i.test(message)) return 'contact'
  if (/\bmeetings?|schedule|book|availability|available\b/i.test(message)) return 'scheduling'
  if (/\b(github|repository|repo|linkedin|social)\b/i.test(message)) return 'links'
  if (/\b(hire|career|opportunit(y|ies)|recruit|role|work together|collaborat)\b/i.test(message)) return 'career'
  if (/\b(research|interests?|areas?)\b/i.test(message)) return 'research'
  return 'profile'
}

export function answerFromKnowledge(message: string, schedulingConfigured = false) {
  const q = message.toLowerCase()
  if (/\b(education|degree|university|school)\b/.test(q)) return education.map((item) => `${item.title} · ${item.organization} · ${item.date}${item.details.length ? ` · ${item.details.join(' ')}` : ''}`).join('\n')
  if (/\b(experience|employer|work history|job history)\b/.test(q)) return experience.map((item) => `${item.title} · ${item.organization} · ${item.date}`).join('\n')
  if (/\b(contact|email|reach|messages?)\b/.test(q)) return profile.email ? `You can reach ${profile.name} at ${profile.email}.` : profile.resume ? 'Contact details are available in the downloadable resume, or you can use the Connect form.' : 'A professional email address has not been configured yet. Please check back after contact details are added.'
  if (/\b(meetings?|schedule|book|availability|available)\b/.test(q)) return schedulingConfigured ? 'Use the scheduling link on the Connect panel to view current availability.' : 'A meeting provider has not been connected yet, so I can’t show availability or confirm a booking.'
  if (/\b(github|repository|repo|linkedin|social)\b/.test(q)) return profile.github || profile.linkedin ? `Configured profile links: ${[profile.github, profile.linkedin].filter(Boolean).join(' · ')}` : 'GitHub and LinkedIn links have not been configured yet.'
  if (/\b(projects?|classification|segmentation|maintenance|house price|assistant)\b/.test(q)) {
    if (projectDetails.length === 0) return 'The project library is currently empty. Project entries can be added through the project editor and published after the verified details are added to the portfolio source.'
    const selected = projectDetails.filter((project) => project.title.toLowerCase().split(' ').some((word) => word.length > 4 && q.includes(word)))
    const relevant = selected.length ? selected : projectDetails.slice(0, 3)
    return `${relevant.map((project) => `${project.title}: ${project.summary} ${project.outcome}`).join('\n\n')}\n\nProject architecture details and repository links are not documented yet.`
  }
  if (/\bskills?|expertise|technology|technical|stack|python|llm|rag|agent|security|robotics|claude|codex|cloud|system design|architecture|mlops|fine.?tuning|open.source|open.weight|embedding|regression|random forest|gradient boosting|xgboost|lightgbm|support vector|naive bayes|clustering|dimensionality reduction|anomaly detection|recommendation|cnn|rnn|lstm|gru|transformer|autoencoder|gan|vae|reinforcement learning|time.series|forecasting|feature engineering|explainability|fairness|model drift|nlp|ocr|object detection|precision|recall|f1|research|interests?\b/.test(q)) {
    const technicalAreas = skillGroups.filter((group) => !group.learning).map((group) => `${group.label}: ${group.items.join(', ')}`)
    const learningAreas = skillGroups.filter((group) => group.learning).map((group) => `${group.label}: ${group.note}`)
    return `Technical areas: ${technicalAreas.join('; ')}. Current learning areas: ${learningAreas.join('; ')}. Research interests include ${researchAreas.join(', ')}.`
  }
  if (/\b(hire|career|opportunit(y|ies)|recruit|work together)\b/.test(q)) return 'For a professional opportunity or collaboration, please use the Connect panel. Contact and scheduling details will appear there once configured.'
  return `${profile.summary} Current research interests include ${researchAreas.slice(0, 4).join(', ')}. Ask me about skills, project artifacts, research interests, or professional contact details.`
}
