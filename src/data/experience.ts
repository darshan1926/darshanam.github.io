export type ExperienceEntry = {
  date: string
  title: string
  organization: string
  location: string
  focus: string[]
  impact: { value: string; label: string }[]
  details: string[]
}

export const experience: ExperienceEntry[] = [
  {
    date: 'Feb 2025 — Present', title: 'Data Scientist', organization: 'Doclens.ai Pvt Ltd', location: 'Bengaluru, India',
    focus: ['Agentic AI', 'RAG', 'Tool orchestration', 'Open-weight LLMs', 'LoRA / QLoRA'],
    impact: [
      { value: '~90%', label: 'less task time' },
      { value: '+18%', label: 'risk-classification F1' },
      { value: '10–15 min', label: 'summary-cycle target' },
    ],
    details: [
      'Delivered an agentic document assistant that orchestrates tools, grounds answers with retrieval-augmented generation (RAG), and connects to live APIs. The resume reports about 90% less task time.',
      'Extending the platform with evaluation agents for summaries and retrieval responses, plus a pull-request review workflow that suggests fixes and regenerates reports for human review.',
      'Designing clinical-document summarization for 6,000–16,000-page inputs with a 10–15-minute target cycle. Fine-tuned an open-weight LLM with supervised learning and LoRA/QLoRA, raising medical risk-classification F1 by 18%.',
    ],
  },
  {
    date: 'Aug 2024 — Jan 2025', title: 'Freelancer', organization: 'Independent practice', location: 'Remote',
    focus: ['Decision intelligence', 'Stable Diffusion', 'Demand forecasting', 'Predictive modeling'],
    impact: [
      { value: '95%', label: 'auto-loan accuracy' },
      { value: '70%', label: 'shorter approval wait' },
    ],
    details: [
      'Built an auto-loan decision platform that reported 95% accuracy and 70% shorter approval waits, supported by decision reports.',
      'Adapted Stable Diffusion for social-campaign banner generation and automated advertising workflows.',
      'Developed electric-vehicle charging demand forecasts from historical usage patterns to inform pricing strategy.',
    ],
  },
  {
    date: 'Jun 2023 — Jul 2024', title: 'Business Analyst (Data Scientist)', organization: 'Pangea Tech Solution Pvt Ltd', location: 'Bengaluru, India',
    focus: ['Stable Diffusion', 'Generative video', 'Computer vision', 'Denoising', 'Segment Anything (SAM)'],
    impact: [
      { value: '50%', label: 'less design time' },
      { value: '+25%', label: 'engagement' },
      { value: '+20%', label: 'sales' },
      { value: '4 days → 1 hour', label: 'video production' },
    ],
    details: [
      'Launched Stable Diffusion product-placement workflows for Turtlemoves.ai; the resume reports 50% less design time, 25% higher engagement, and 20% higher sales.',
      'Automated e-commerce listings and advertising, reducing listing time by 60% and lifting click rates by 30%. Built an insurance-training text-to-video workflow that cut production from four days to one hour.',
      'Combined image denoising with Segment Anything Model (SAM) for grain-size analysis, doubling identification accuracy and advancing the system from proof of concept to deployment.',
    ],
  },
  {
    date: 'Oct 2022 — Feb 2023', title: 'Data Scientist Intern', organization: 'iNeuron', location: 'Bengaluru, India',
    focus: ['Predictive analytics', 'Remaining useful life (RUL)', 'Time-series modeling', 'Tableau'],
    impact: [
      { value: '89%', label: 'turbofan RUL accuracy' },
      { value: '+25%', label: 'client conversion' },
      { value: '−15%', label: 'model turnaround' },
      { value: '+20%', label: 'productivity' },
    ],
    details: [
      'Applied prospect-level personalization to sales pitches; the resume reports a 25% improvement in client conversion.',
      'Modeled turbofan remaining useful life (RUL), reaching 89% accuracy and reducing turnaround by 15%.',
      'Built Tableau views for sales performance and territory planning; the resume reports a 20% productivity improvement.',
    ],
  },
]
