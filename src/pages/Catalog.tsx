import { useMemo, useState } from 'react'
import { Check, ChevronDown, Filter, GitCompareArrows, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { OfferCard } from '@/components/OfferCard'
import { categories, offers, organizations } from '@/data/demo'
import { calculateCredit, formatNumber } from '@/lib/finance'
import type { CatalogFilters, Offer } from '@/types/demo'

interface CatalogProps {
  filters: CatalogFilters
  onFilters: (filters: CatalogFilters) => void
  favoriteIds: string[]
  compareIds: string[]
  onFavorite: (id: string) => void
  onCompare: (id: string) => void
  onOpen: (offer: Offer) => void
  onOpenComparison: () => void
}

const amountCategories = ['credits', 'loans', 'credit-cards', 'deposits', 'mortgage', 'business']
const termCategories = ['credits', 'loans', 'deposits', 'mortgage', 'business']

export function Catalog({ filters, onFilters, favoriteIds, compareIds, onFavorite, onCompare, onOpen, onOpenComparison }: CatalogProps) {
  const [showFilters, setShowFilters] = useState(false)
  const activeCategory = categories.find((category) => category.id === filters.category)
  const supportsAmount = filters.category === 'all' || amountCategories.includes(filters.category)
  const supportsTerm = filters.category === 'all' || termCategories.includes(filters.category)
  const supportsPaymentSort = filters.category === 'credits' && filters.amount && filters.term
  const effectiveSort: CatalogFilters['sort'] =
    ((filters.sort === 'payment-low' || filters.sort === 'overpayment-low') && !supportsPaymentSort) ||
    (filters.sort === 'rate-low' && filters.category === 'all')
      ? 'recommended'
      : filters.sort

  const filteredOffers = useMemo(() => {
    const query = filters.search.trim().toLocaleLowerCase('ru-RU')
    const result = offers.filter((offer) => {
      if (filters.category !== 'all' && offer.category !== filters.category) return false
      if (filters.onlineOnly && !offer.online) return false
      if (filters.amount !== null) {
        if (offer.amountMin === undefined || offer.amountMax === undefined) return false
        if (filters.amount < offer.amountMin || filters.amount > offer.amountMax) return false
      }
      if (filters.term !== null) {
        if (offer.termMinMonths === undefined || offer.termMaxMonths === undefined) return false
        if (filters.term < offer.termMinMonths || filters.term > offer.termMaxMonths) return false
      }
      if (query) {
        const organization = organizations.find((item) => item.id === offer.organizationId)
        const haystack = [offer.name, offer.tagline, organization?.name, ...offer.features, ...offer.metrics.map((metric) => metric.value)].join(' ').toLocaleLowerCase('ru-RU')
        if (!haystack.includes(query)) return false
      }
      return true
    })

    const estimate = (offer: Offer) => {
      if (!filters.amount || !filters.term || offer.calculator !== 'credit' || !offer.calculationRate) return null
      try {
        return calculateCredit(filters.amount, offer.calculationRate, filters.term, 'annuity')
      } catch {
        return null
      }
    }

    return [...result].sort((a, b) => {
      if (effectiveSort === 'rate-low') return (a.sortRate ?? Infinity) - (b.sortRate ?? Infinity)
      if (effectiveSort === 'amount-max') return (b.amountMax ?? 0) - (a.amountMax ?? 0)
      if (effectiveSort === 'payment-low') return (estimate(a)?.firstPayment ?? Infinity) - (estimate(b)?.firstPayment ?? Infinity)
      if (effectiveSort === 'overpayment-low') return (estimate(a)?.overpayment ?? Infinity) - (estimate(b)?.overpayment ?? Infinity)
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.name.localeCompare(b.name, 'ru')
    })
  }, [filters, effectiveSort])

  const activeFilterCount = Number(filters.amount !== null) + Number(filters.term !== null) + Number(filters.onlineOnly)
  const resetFilters = () => onFilters({ ...filters, amount: null, term: null, onlineOnly: false, sort: 'recommended', search: '' })

  return (
    <div className="page catalog-page">
      <div className="page-title-row">
        <div><span className="section-kicker">Единый каталог</span><h1>{activeCategory?.name ?? 'Все продукты'}</h1><p>Сравнивайте реальные предложения и открывайте официальные источники.</p></div>
        <div className="demo-data-badge"><span /> ОФИЦИАЛЬНЫЕ ИСТОЧНИКИ</div>
      </div>

      <div className="category-scroll" role="tablist" aria-label="Категории продуктов">
        <button type="button" role="tab" aria-selected={filters.category === 'all'} className={filters.category === 'all' ? 'is-active' : ''} onClick={() => onFilters({ ...filters, category: 'all', amount: null, term: null, sort: 'recommended' })}>Все</button>
        {categories.map((category) => (
          <button key={category.id} type="button" role="tab" aria-selected={filters.category === category.id} className={filters.category === category.id ? 'is-active' : ''} onClick={() => onFilters({ ...filters, category: category.id, amount: null, term: null, sort: 'recommended' })}>{category.shortName}</button>
        ))}
      </div>

      <div className="catalog-toolbar">
        <label className="catalog-search">
          <Search size={19} />
          <span className="sr-only">Поиск в каталоге</span>
          <input value={filters.search} onChange={(event) => onFilters({ ...filters, search: event.target.value })} placeholder="Название, организация или условие" />
          {filters.search && <button type="button" onClick={() => onFilters({ ...filters, search: '' })} aria-label="Очистить поиск"><X size={18} /></button>}
        </label>
        <button className={`button filter-button ${showFilters || activeFilterCount ? 'is-active' : ''}`} type="button" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
          <SlidersHorizontal size={19} /> Фильтры {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
        </button>
      </div>

      {showFilters && (
        <section className="filter-panel" aria-label="Параметры фильтрации">
          <div className="filter-panel-heading"><strong><Filter size={18} /> Параметры подбора</strong><button className="text-button" type="button" onClick={resetFilters}><RotateCcw size={16} /> Сбросить</button></div>
          <div className="filter-fields">
            {supportsAmount && <label>Сумма, ₽<input type="number" min="0" step="10000" value={filters.amount ?? ''} onChange={(event) => onFilters({ ...filters, amount: event.target.value ? Number(event.target.value) : null })} placeholder="Например, 300 000" /></label>}
            {supportsTerm && <label>Срок, месяцев{filters.category === 'loans' && <small>Для короткого займа можно указать 0,25 — примерно неделя</small>}<input type="number" min={filters.category === 'loans' ? '0.25' : '1'} max="600" step={filters.category === 'loans' ? '0.25' : '1'} value={filters.term ?? ''} onChange={(event) => onFilters({ ...filters, term: event.target.value ? Number(event.target.value) : null })} placeholder={filters.category === 'loans' ? 'Например, 0,25 или 1' : 'Например, 24'} /></label>}
            <label className="switch-row"><span><strong>Онлайн-оформление</strong><small>Заявлено на официальной странице организации</small></span><input type="checkbox" checked={filters.onlineOnly} onChange={(event) => onFilters({ ...filters, onlineOnly: event.target.checked })} /></label>
          </div>
          <p className="form-note">Если у предложения нет данных о сумме или сроке, оно исключается при включённом соответствующем фильтре.</p>
        </section>
      )}

      <div className="results-heading">
        <div><strong>{formatNumber(filteredOffers.length)}</strong> {filteredOffers.length === 1 ? 'предложение' : filteredOffers.length < 5 && filteredOffers.length > 1 ? 'предложения' : 'предложений'}<span> · реальные продукты</span></div>
        <label className="sort-select"><span className="sr-only">Сортировка</span><select value={effectiveSort} onChange={(event) => onFilters({ ...filters, sort: event.target.value as CatalogFilters['sort'] })}><option value="recommended">Сначала основные</option>{filters.category !== 'all' && <option value="rate-low">{filters.category === 'loans' ? 'По дневной ставке' : 'По минимальной ставке'}</option>}<option value="amount-max">По максимальной сумме</option>{supportsPaymentSort && <option value="payment-low">По сценарному платежу</option>}{supportsPaymentSort && <option value="overpayment-low">По сценарной переплате</option>}</select><ChevronDown size={17} /></label>
      </div>

      {supportsPaymentSort && (filters.sort === 'payment-low' || filters.sort === 'overpayment-low') && <div className="inline-notice">Сортировка использует только продукты со сценарной ставкой и одинаковые введённые вами сумму и срок. Это не персональное одобрение.</div>}

      {filteredOffers.length ? (
        <div className="offers-grid">
          {filteredOffers.map((offer) => {
            const sameCategoryCompare = compareIds.length === 0 || offers.find((item) => item.id === compareIds[0])?.category === offer.category
            const aloneInCategory = offers.filter((item) => item.category === offer.category).length < 2
            return <OfferCard key={offer.id} offer={offer} favorite={favoriteIds.includes(offer.id)} comparing={compareIds.includes(offer.id)} compareDisabled={compareIds.length >= 3 || !sameCategoryCompare || aloneInCategory} compareHint={aloneInCategory ? 'Пока единственное проверенное предложение в категории — сравнивать не с чем' : undefined} onOpen={() => onOpen(offer)} onFavorite={() => onFavorite(offer.id)} onCompare={() => onCompare(offer.id)} />
          })}
        </div>
      ) : (
        <div className="empty-state"><Search size={30} /><h2>Совпадений нет</h2><p>Измените сумму, срок или поисковый запрос. Сброс фильтров вернёт весь проверенный каталог.</p><button className="button button-primary" type="button" onClick={resetFilters}>Сбросить фильтры</button></div>
      )}

      {compareIds.length > 0 && (
        <div className="compare-dock" role="status">
          <div><GitCompareArrows size={20} /><span><strong>Сравнение: {compareIds.length} из 3</strong><small>Только предложения одной категории</small></span></div>
          <button className="button button-primary" type="button" onClick={onOpenComparison} disabled={compareIds.length < 2}>{compareIds.length < 2 ? 'Добавьте ещё одно' : 'Сравнить'}</button>
        </div>
      )}

      <div className="catalog-footnote"><Check size={17} /><span>Фильтры используют только явно заполненные поля. Неизвестные условия не считаются подходящими.</span></div>
    </div>
  )
}
