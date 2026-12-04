import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, BookOpenText, Bookmark, Building2, Calculator, Headset, Heart, Home as HomeIcon, Layers3, Menu, Newspaper, ShieldCheck, Target, UserRound, X } from 'lucide-react'
import './App.css'
import './styles/upgrade.css'
import { ArticleDialog, ComparisonDialog, OfferDialog } from '@/components/dialogs'
import { Modal } from '@/components/Modal'
import { offers, organizations } from '@/data/demo'
import { defaultFinancialPlan } from '@/data/plan'
import { usePersistentState } from '@/hooks/usePersistentState'
import { buildShareUrl, getTelegramWebApp, hapticTap, initializeTelegram, shareUrl } from '@/lib/telegram'
import { Banks } from '@/pages/Banks'
import { Catalog } from '@/pages/Catalog'
import { Home } from '@/pages/Home'
import { Journal } from '@/pages/Journal'
import { News } from '@/pages/News'
import { Planner } from '@/pages/Planner'
import { Profile } from '@/pages/Profile'
import { Saved } from '@/pages/Saved'
import { Services } from '@/pages/Services'
import { Support } from '@/pages/Support'
import { TrustCenter } from '@/pages/TrustCenter'
import type { Article, CalculatorId, CatalogFilters, FinancialPlan, Offer, SelectionHistoryItem, ThemeMode, ViewId } from '@/types/demo'

const defaultFilters: CatalogFilters = { category: 'all', search: '', amount: null, term: null, onlineOnly: false, sort: 'recommended' }
const navigation: { id: ViewId; label: string; icon: typeof HomeIcon }[] = [
  { id: 'home', label: 'Главная', icon: HomeIcon },
  { id: 'planner', label: 'Мой план', icon: Target },
  { id: 'catalog', label: 'Каталог', icon: Layers3 },
  { id: 'services', label: 'Калькуляторы', icon: Calculator },
  { id: 'journal', label: 'Журнал', icon: BookOpenText },
  { id: 'news', label: 'Новости', icon: Newspaper },
  { id: 'saved', label: 'Сохранено', icon: Heart },
  { id: 'banks', label: 'Организации', icon: Building2 },
  { id: 'trust', label: 'Методика', icon: ShieldCheck },
  { id: 'support', label: 'Поддержка', icon: Headset },
  { id: 'profile', label: 'Профиль', icon: UserRound },
]
const bottomNavigation = navigation.filter((item) => ['home', 'planner', 'catalog', 'saved', 'profile'].includes(item.id))

export default function App() {
  const [view, setView] = useState<ViewId>('home')
  const [viewHistory, setViewHistory] = useState<ViewId[]>([])
  const [plan, setPlan] = usePersistentState<FinancialPlan>('demo-bankiros.plan.v1', defaultFinancialPlan)
  const [filters, setFilters] = usePersistentState<CatalogFilters>('demo-bankiros.filters.v2', defaultFilters)
  const [favoriteIds, setFavoriteIds] = usePersistentState<string[]>('demo-bankiros.favorites.v2', [])
  const [compareIds, setCompareIds] = usePersistentState<string[]>('demo-bankiros.compare.v2', [])
  const [history, setHistory] = usePersistentState<SelectionHistoryItem[]>('demo-bankiros.history.v1', [])
  const [theme, setTheme] = usePersistentState<ThemeMode>('demo-bankiros.theme.v1', 'system')
  const [reducedMotion, setReducedMotion] = usePersistentState('demo-bankiros.reduced-motion.v1', false)
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null)
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)
  const [comparisonOpen, setComparisonOpen] = useState(false)
  const [activeCalculator, setActiveCalculator] = useState<CalculatorId>('credit')
  const [sourceOffer, setSourceOffer] = useState<Offer | null>(null)
  const [telegramConnected, setTelegramConnected] = useState(false)
  const [resolvedDark, setResolvedDark] = useState(false)
  const [toast, setToast] = useState('')
  const [clearConfirm, setClearConfirm] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)

  const notify = useCallback((message: string) => setToast(message), [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    let active = true
    void initializeTelegram().then((app) => {
      if (!active) return
      setTelegramConnected(Boolean(app))
      const startParam = app?.initDataUnsafe?.start_param
      const hash = window.location.hash.startsWith('#share=') ? decodeURIComponent(window.location.hash.slice(7)) : ''
      const deepLink = startParam || hash
      if (deepLink.startsWith('product-')) {
        const offer = offers.find((item) => item.id === deepLink.slice(8))
        if (offer) setSelectedOffer(offer)
      } else if (deepLink.startsWith('comparison-')) {
        const ids = deepLink.slice(11).split('.').filter((id) => offers.some((offer) => offer.id === id)).slice(0, 3)
        if (ids.length >= 2) { setCompareIds(ids); setComparisonOpen(true) }
      } else if (deepLink.startsWith('calculator-')) {
        const calculator = deepLink.slice(11) as CalculatorId
        if (['credit', 'mortgage', 'deposit', 'refinance', 'loan', 'currency'].includes(calculator)) { setActiveCalculator(calculator); setView('services') }
      }
    })
    return () => { active = false }
  }, [setCompareIds])

  useEffect(() => {
    const applyTheme = () => {
      const telegramDark = getTelegramWebApp()?.colorScheme === 'dark'
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      const dark = theme === 'dark' || (theme === 'system' && (telegramDark || systemDark))
      setResolvedDark(dark)
      document.documentElement.classList.toggle('dark', dark)
      document.documentElement.classList.toggle('reduce-motion', reducedMotion)
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0a0b0d' : '#f2f3f5')

      const params = getTelegramWebApp()?.themeParams
      const safeColor = (value?: string) => value && /^#[0-9a-f]{6}$/i.test(value) ? value : null
      document.documentElement.style.setProperty('--telegram-safe-top', 'env(safe-area-inset-top, 0px)')
      if (dark) {
        document.documentElement.style.setProperty('--app-bg', safeColor(params?.bg_color) ?? '')
        document.documentElement.style.setProperty('--app-text', safeColor(params?.text_color) ?? '')
      } else {
        document.documentElement.style.removeProperty('--app-bg')
        document.documentElement.style.removeProperty('--app-text')
      }
    }
    applyTheme()
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', applyTheme)
    getTelegramWebApp()?.onEvent?.('themeChanged', applyTheme)
    return () => {
      media.removeEventListener('change', applyTheme)
      getTelegramWebApp()?.offEvent?.('themeChanged', applyTheme)
    }
  }, [theme, reducedMotion, telegramConnected])

  useEffect(() => { window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }) }, [view, reducedMotion])

  const goBack = useCallback(() => {
    if (selectedOffer) setSelectedOffer(null)
    else if (selectedArticle) setSelectedArticle(null)
    else if (comparisonOpen) setComparisonOpen(false)
    else if (clearConfirm) setClearConfirm(false)
    else if (mobileMenu) setMobileMenu(false)
    else if (viewHistory.length > 0) {
      setView(viewHistory[viewHistory.length - 1])
      setViewHistory(viewHistory.slice(0, -1))
    } else if (view !== 'home') setView('home')
  }, [selectedOffer, selectedArticle, comparisonOpen, clearConfirm, mobileMenu, view, viewHistory])

  useEffect(() => {
    const back = getTelegramWebApp()?.BackButton
    if (!back) return
    const canGoBack = Boolean(selectedOffer || selectedArticle || comparisonOpen || clearConfirm || mobileMenu || view !== 'home')
    if (canGoBack) { back.show(); back.onClick(goBack) }
    else back.hide()
    return () => { back.offClick(goBack); back.hide() }
  }, [selectedOffer, selectedArticle, comparisonOpen, clearConfirm, mobileMenu, view, goBack, telegramConnected])

  const closeOverlays = () => {
    setSelectedOffer(null)
    setSelectedArticle(null)
    setComparisonOpen(false)
    setClearConfirm(false)
  }
  const navigate = (next: ViewId) => {
    closeOverlays()
    setMobileMenu(false)
    if (next !== view) {
      setViewHistory([...viewHistory, view].slice(-20))
      setView(next)
    }
  }
  const openMenu = () => {
    closeOverlays()
    setMobileMenu(true)
  }
  const openOffer = (offer: Offer) => setSelectedOffer(offer)
  const openCalculator = (calculator: CalculatorId, offer?: Offer) => {
    setActiveCalculator(calculator)
    setSourceOffer(offer ?? null)
    setSelectedOffer(null)
    navigate('services')
  }

  const toggleFavorite = (id: string) => {
    const exists = favoriteIds.includes(id)
    setFavoriteIds(exists ? favoriteIds.filter((item) => item !== id) : [...favoriteIds, id])
    hapticTap()
    notify(exists ? 'Удалено из сохранённых' : 'Сохранено в этом браузере')
  }

  const toggleCompare = (id: string) => {
    const offer = offers.find((item) => item.id === id)
    if (!offer) return
    if (compareIds.includes(id)) { setCompareIds(compareIds.filter((item) => item !== id)); return }
    if (compareIds.length >= 3) { notify('Можно сравнить не более трёх предложений'); return }
    const first = offers.find((item) => item.id === compareIds[0])
    if (first && first.category !== offer.category) { notify('Сравнивайте предложения одной категории'); return }
    setCompareIds([...compareIds, id])
    hapticTap()
    notify('Добавлено к сравнению')
  }

  const openComparison = () => {
    if (compareIds.length < 2) { notify('Добавьте хотя бы два предложения'); return }
    setComparisonOpen(true)
  }

  const quickSelect = (amount: number, termMonths: number) => {
    setFilters({ ...defaultFilters, category: 'credits', amount, term: termMonths, sort: 'overpayment-low' })
    const selection: SelectionHistoryItem = { id: crypto.randomUUID(), category: 'credits', amount, termMonths, priority: 'overpayment', createdAt: new Date().toISOString() }
    setHistory([selection, ...history].slice(0, 10))
    navigate('catalog')
  }

  const repeatSelection = (item: SelectionHistoryItem) => {
    const sort = item.priority === 'rate' ? 'rate-low' : item.priority === 'payment' ? 'payment-low' : 'overpayment-low'
    setFilters({ ...defaultFilters, category: item.category, amount: item.amount, term: item.termMonths, sort })
    navigate('catalog')
  }

  const share = async (kind: 'product' | 'comparison' | 'calculator', value: string, title: string) => {
    try {
      const result = await shareUrl(buildShareUrl(kind, value), title)
      if (result === 'copied') notify('Ссылка скопирована')
      else if (result === 'shared' || result === 'telegram') notify('Открыт системный шаринг')
    } catch { notify('Не удалось поделиться. Проверьте доступ к буфере обмена.') }
  }

  const clearData = () => {
    setFavoriteIds([]); setCompareIds([]); setHistory([]); setFilters(defaultFilters); setPlan(defaultFinancialPlan)
    localStorage.removeItem('demo-bankiros.applications.v1')
    setClearConfirm(false)
    notify('Локальные данные очищены')
  }

  const comparedOffers = compareIds.map((id) => offers.find((offer) => offer.id === id)).filter((offer): offer is Offer => Boolean(offer))
  const hasOverlay = Boolean(selectedOffer || selectedArticle || comparisonOpen || clearConfirm || mobileMenu)

  return (
    <div className={`app-shell view-${view}`}>
      <aside className="desktop-sidebar">
        <Brand onClick={() => navigate('home')} />
        <nav aria-label="Основная навигация">{navigation.map((item) => <NavButton key={item.id} item={item} active={view === item.id} count={item.id === 'saved' ? favoriteIds.length : 0} onClick={() => navigate(item.id)} />)}</nav>
        <div className="sidebar-note"><span>VERIFIED · 4.2</span><p>Неофициальный концепт. {offers.length} реальных предложений с официальными источниками.</p></div>
      </aside>

      <div className="app-main">
        <header className="mobile-header">
          {view === 'home' && !hasOverlay ? <Brand onClick={() => navigate('home')} /> : <div className="mobile-header-context"><button className="page-back-button" type="button" onClick={goBack} aria-label="Назад"><ArrowLeft size={20} /><span>Назад</span></button><div className="mobile-page-label"><strong>{navigation.find((item) => item.id === view)?.label}</strong></div></div>}
          <div className="mobile-header-actions"><button className="icon-button" type="button" onClick={() => navigate('saved')} aria-label="Открыть сохранённые"><Bookmark size={20} />{favoriteIds.length > 0 && <span className="header-counter">{favoriteIds.length}</span>}</button><button className="icon-button" type="button" onClick={openMenu} aria-label="Открыть меню"><Menu size={21} /></button></div>
        </header>
        <main id="main-content">
          {view === 'home' && <Home plan={plan} onQuickSelect={quickSelect} onCategory={(category) => { setFilters({ ...defaultFilters, category }); navigate('catalog') }} onNavigate={navigate} onCalculator={openCalculator} onOffer={openOffer} onArticle={setSelectedArticle} onSearch={(query) => { setFilters({ ...defaultFilters, search: query }); navigate('catalog') }} />}
          {view === 'planner' && <Planner plan={plan} onChange={setPlan} onNotify={notify} onCalculator={openCalculator} />}
          {view === 'catalog' && <Catalog filters={filters} onFilters={setFilters} favoriteIds={favoriteIds} compareIds={compareIds} onFavorite={toggleFavorite} onCompare={toggleCompare} onOpen={openOffer} onOpenComparison={openComparison} />}
          {view === 'services' && <Services active={activeCalculator} onActive={(calculator) => { setActiveCalculator(calculator); setSourceOffer(null) }} sourceOffer={sourceOffer} onShare={() => void share('calculator', activeCalculator, 'Финансовый калькулятор · Bankiros.ru')} />}
          {view === 'journal' && <Journal onArticle={setSelectedArticle} />}
          {view === 'news' && <News />}
          {view === 'support' && <Support onNotify={notify} />}
          {view === 'saved' && <Saved favoriteIds={favoriteIds} compareIds={compareIds} history={history} onOffer={openOffer} onFavorite={toggleFavorite} onCompare={openComparison} onCatalog={() => navigate('catalog')} onRepeatSelection={repeatSelection} />}
          {view === 'banks' && <Banks onOrganization={(id) => { const organization = organizations.find((item) => item.id === id); setFilters({ ...defaultFilters, search: organization?.name ?? '' }); navigate('catalog') }} />}
          {view === 'trust' && <TrustCenter onNavigate={navigate} />}
          {view === 'profile' && <Profile theme={theme} resolvedDark={resolvedDark} onTheme={setTheme} reducedMotion={reducedMotion} onReducedMotion={setReducedMotion} onClearData={() => setClearConfirm(true)} telegramConnected={telegramConnected} favoriteCount={favoriteIds.length} onNavigate={navigate} />}
        </main>
      </div>

      <nav className="bottom-navigation" aria-label="Основная навигация">{bottomNavigation.map((item) => <NavButton key={item.id} item={item} active={view === item.id} count={item.id === 'saved' ? favoriteIds.length : 0} onClick={() => navigate(item.id)} />)}</nav>

      {mobileMenu && <Modal title="Все разделы" onClose={() => setMobileMenu(false)}><nav className="mobile-menu-list">{navigation.map((item) => <NavButton key={item.id} item={item} active={view === item.id} count={item.id === 'saved' ? favoriteIds.length : 0} onClick={() => navigate(item.id)} />)}</nav></Modal>}
      {selectedOffer && <OfferDialog offer={selectedOffer} favorite={favoriteIds.includes(selectedOffer.id)} comparing={compareIds.includes(selectedOffer.id)} onClose={() => setSelectedOffer(null)} onFavorite={() => toggleFavorite(selectedOffer.id)} onCompare={() => toggleCompare(selectedOffer.id)} onCalculator={() => selectedOffer.calculator && openCalculator(selectedOffer.calculator, selectedOffer)} onShare={() => void share('product', selectedOffer.id, selectedOffer.name)} />}
      {comparisonOpen && <ComparisonDialog items={comparedOffers} onClose={() => setComparisonOpen(false)} onShare={() => void share('comparison', compareIds.join('.'), 'Сравнение предложений · Bankiros.ru')} />}
      {selectedArticle && <ArticleDialog article={selectedArticle} onClose={() => setSelectedArticle(null)} />}
      {clearConfirm && <Modal title="Очистить локальные данные?" onClose={() => setClearConfirm(false)}><div className="confirm-dialog"><p>Будут удалены избранное, сравнение, финансовый план и история подборов. Настройки темы сохранятся.</p><div><button className="button button-secondary" type="button" onClick={() => setClearConfirm(false)}>Отмена</button><button className="button button-danger" type="button" onClick={clearData}>Очистить данные</button></div></div></Modal>}
      {toast && <div className="toast" role="status"><span>{toast}</span><button type="button" onClick={() => setToast('')} aria-label="Закрыть уведомление"><X size={17} /></button></div>}
    </div>
  )
}

function Brand({ onClick }: { onClick: () => void }) {
  return <button className="brand" type="button" onClick={onClick} aria-label="Bankiros.ru — на главную"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span><strong>Bankiros.ru</strong><small>НЕОФИЦИАЛЬНЫЙ КОНЦЕПТ</small></span></button>
}

function NavButton({ item, active, count, onClick }: { item: typeof navigation[number]; active: boolean; count: number; onClick: () => void }) {
  const Icon = item.icon
  return <button type="button" className={`nav-button ${active ? 'is-active' : ''}`} onClick={onClick} aria-current={active ? 'page' : undefined}><Icon size={21} strokeWidth={active ? 2.2 : 1.8} /><span>{item.label}</span>{count > 0 && <small>{count}</small>}</button>
}
