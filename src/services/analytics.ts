type AnalyticsWindow = Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] }

export function track(name: string, params: Record<string, string> = {}) {
  if (localStorage.getItem('portfolio-analytics-consent') !== 'accepted') return
  const w = window as AnalyticsWindow
  w.gtag?.('event', name, params)
}

export function loadAnalytics(measurementId: string) {
  if (!measurementId || document.querySelector('[data-ga-loader]')) return
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  script.dataset.gaLoader = 'true'
  document.head.append(script)
  const w = window as AnalyticsWindow
  w.dataLayer = w.dataLayer || []
  w.gtag = (...args: unknown[]) => { w.dataLayer?.push(args) }
  w.gtag('consent', 'default', { analytics_storage: 'granted' })
  w.gtag('js', new Date())
  w.gtag('config', measurementId, { anonymize_ip: true })
}

export function updateAnalyticsConsent(choice: 'accepted' | 'declined') {
  const w = window as AnalyticsWindow
  w.gtag?.('consent', 'update', { analytics_storage: choice === 'accepted' ? 'granted' : 'denied' })
}
