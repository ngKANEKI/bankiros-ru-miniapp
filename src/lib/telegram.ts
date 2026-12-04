interface TelegramButton {
  show: () => void
  hide: () => void
  onClick: (callback: () => void) => void
  offClick: (callback: () => void) => void
}

interface TelegramWebApp {
  ready: () => void
  expand: () => void
  colorScheme?: 'light' | 'dark'
  themeParams?: Record<string, string>
  initData?: string
  initDataUnsafe?: { start_param?: string }
  BackButton?: TelegramButton
  HapticFeedback?: { impactOccurred: (style: 'light' | 'medium' | 'heavy') => void }
  openTelegramLink?: (url: string) => void
  onEvent?: (event: string, callback: () => void) => void
  offEvent?: (event: string, callback: () => void) => void
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp }
    TelegramWebviewProxy?: unknown
  }
}

export const isTelegramEnvironment = () =>
  /Telegram/i.test(window.navigator.userAgent) ||
  window.location.search.includes('tgWebAppData') ||
  Boolean(window.TelegramWebviewProxy)

let initialization: Promise<TelegramWebApp | null> | null = null

export function initializeTelegram(): Promise<TelegramWebApp | null> {
  if (initialization) return initialization
  initialization = new Promise((resolve) => {
    if (!isTelegramEnvironment()) {
      resolve(null)
      return
    }

    const finish = () => {
      const app = window.Telegram?.WebApp ?? null
      if (app) {
        app.ready()
        app.expand()
      }
      resolve(app)
    }

    if (window.Telegram?.WebApp) {
      finish()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://telegram.org/js/telegram-web-app.js'
    script.async = true
    script.onload = finish
    script.onerror = () => resolve(null)
    document.head.appendChild(script)
  })
  return initialization
}

export function getTelegramWebApp() {
  return window.Telegram?.WebApp ?? null
}

export function hapticTap() {
  try {
    getTelegramWebApp()?.HapticFeedback?.impactOccurred('light')
  } catch {
    // Haptics are optional and depend on the Telegram client.
  }
}

export function buildShareUrl(kind: 'product' | 'comparison' | 'calculator', value: string) {
  const configured = (import.meta.env.VITE_TELEGRAM_SHARE_URL as string | undefined) ?? 'https://t.me/bankiros_ru_bot'
  const compact = `${kind}-${value}`.replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 160)
  if (configured) {
    const url = new URL(configured)
    url.searchParams.set('startapp', compact)
    return url.toString()
  }
  const url = new URL(window.location.href)
  url.hash = `share=${encodeURIComponent(compact)}`
  return url.toString()
}

export async function shareUrl(url: string, title: string) {
  const telegram = getTelegramWebApp()
  if (telegram?.openTelegramLink) {
    telegram.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`)
    return 'telegram'
  }
  if (navigator.share) {
    try {
      await navigator.share({ title, url })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url)
      return 'copied'
    } catch {
      // Continue to the selection-based fallback below.
    }
  }

  const textarea = document.createElement('textarea')
  textarea.value = url
  textarea.readOnly = true
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('Clipboard is unavailable')
  return 'copied'
}
