import { useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, BookOpenText, Building2, Calculator, ChartNoAxesCombined, ChevronRight, GitCompareArrows, Headset, LockKeyhole, Newspaper, Search, ShieldCheck, Target } from 'lucide-react'
import { AppIcon } from '@/components/AppIcon'
import { CryptoFlipCard } from '@/components/FinancialVisual'
import { CreditBalanceChart } from '@/components/LazyCharts'
import { articles, botInfo, categories, offers, organizations } from '@/data/demo'
import { calculateCredit, formatMoney } from '@/lib/finance'
import type { Article, CalculatorId, CategoryId, FinancialPlan, Offer, ViewId } from '@/types/demo'

interface HomeProps {
  plan: FinancialPlan
  onQuickSelect: (amount: number, term: number) => void
  onCategory: (category: CategoryId) => void
  onNavigate: (view: ViewId) => void
  onCalculator: (calculator: CalculatorId) => void
  onOffer: (offer: Offer) => void
  onArticle: (article: Article) => void
  onSearch: (query: string) => void
}

const goals = [
  { name: 'На технику', amount: 150000, term: 12 },
  { name: 'На ремонт', amount: 700000, term: 36 },
  { name: 'Своя цель', amount: 300000, term: 24 },
]

export function Home({ plan, onQuickSelect, onCategory, onNavigate, onCalculator, onOffer, onArticle, onSearch }: HomeProps) {
  const [amount, setAmount] = useState(500000)
  const [term, setTerm] = useState(36)
  const [query, setQuery] = useState('')
  const calculation = useMemo(() => calculateCredit(amount, 18, term, 'annuity'), [amount, term])
  const cryptoOffer = offers.find((offer) => offer.id === 'banxe-card')
  const featured = ['banxe-card', 'cc-120', 'credit-any'].map((id) => offers.find((offer) => offer.id === id)).filter((offer): offer is Offer => Boolean(offer))

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    onSearch(query)
  }

  return (
    <div className="page home-page">
      <section className="home-hero upgraded-hero crypto-home-hero">
        <div className="hero-copy">
          <div className="demo-label"><span className="status-dot" /> Реальные продукты · официальные источники</div>
          <h1>Криптокарты и финансы <span>с реальными условиями</span></h1>
          <p>Сравнивайте банковские продукты и сервисы с криптовалютными операциями. У каждого предложения есть официальный источник, дата проверки и явные ограничения.</p>
          <div className="hero-actions">{cryptoOffer && <button className="button button-primary button-cta" type="button" onClick={() => onOffer(cryptoOffer)}>Оформить криптокарту <ArrowRight size={18} /></button>}<button className="text-button" type="button" onClick={() => onCategory('crypto-cards')}>Сравнить условия <ArrowRight size={17} /></button></div>
          <div className="hero-trust"><ShieldCheck size={18} /> Bankiros.ru в этом концепте — интерфейс подбора, не эмитент карты</div>
        </div>
        <div className="hero-visual-column">
          {cryptoOffer && <div className="crypto-feature">
            <div className="crypto-feature-top"><span><i /> Реальный провайдер</span><small>Проверено {cryptoOffer.checkedAt}</small></div>
            <CryptoFlipCard onOpenDetails={() => onOffer(cryptoOffer)} />
            <div className="crypto-feature-details"><div><strong>Banxe Card</strong><span>Виртуальная и физическая · криптопополнение</span></div><span className="crypto-badge">CRYPTO</span></div>
            <p>Доступность зависит от страны и провайдера. Banxe не является банком; услуги имеют региональные и регуляторные ограничения.</p>
            <div className="crypto-feature-actions"><button className="button button-secondary" type="button" onClick={() => onOffer(cryptoOffer)}>Условия и чек-лист <ArrowRight size={17} /></button><a className="button button-primary" href={cryptoOffer.sourceUrl} target="_blank" rel="noreferrer">Сайт Banxe <ArrowUpRight size={18} /></a></div>
            <button className="hero-plan-shortcut" type="button" onClick={() => onNavigate('planner')}><Target size={17} /><span>{plan.configured ? 'Открыть мой финансовый план' : 'Собрать финансовый план'}</span><ArrowRight size={16} /></button>
          </div>}
        </div>
      </section>

      <section className="trust-inline-grid" aria-label="Принципы приложения">
        <div><ChartNoAxesCombined size={20} /><span><strong>Данные из формул</strong><small>Графики реагируют на ваши параметры</small></span></div>
        <div><LockKeyhole size={20} /><span><strong>Локальное хранение</strong><small>Без синхронизации и скрытой передачи</small></span></div>
        <button type="button" onClick={() => onNavigate('trust')}><ShieldCheck size={20} /><span><strong>Открытая методика</strong><small>Источники, даты и границы расчётов</small></span><ChevronRight size={17} /></button>
      </section>

      <form className="global-search" onSubmit={submitSearch} role="search"><Search size={20} aria-hidden="true" /><label className="sr-only" htmlFor="global-search-input">Поиск по продуктам и организациям</label><input id="global-search-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Кредит, вклад, карта или организация" /><button type="submit" aria-label="Найти"><ArrowRight size={19} /></button></form>

      <section className="quick-analysis-section">
        <div className="quick-analysis-controls">
          <span className="section-kicker">Быстрый кредитный сценарий</span>
          <h2>Сначала математика, потом заявка</h2>
          <p>Сценарная ставка 18% годовых нужна только для сравнения параметров. В каталоге будут показаны реальные продукты с подтверждёнными диапазонами суммы и срока.</p>
          <div className="goal-presets" aria-label="Примеры целей">{goals.map((goal) => <button type="button" key={goal.name} className={amount === goal.amount && term === goal.term ? 'is-active' : ''} onClick={() => { setAmount(goal.amount); setTerm(goal.term) }}>{goal.name}</button>)}</div>
          <label htmlFor="home-amount">Желаемая сумма</label>
          <div className="amount-display">{formatMoney(amount, 0)}</div>
          <input id="home-amount" className="range-input" type="range" min="50000" max="3000000" step="50000" value={amount} onChange={(event) => setAmount(Number(event.target.value))} aria-valuetext={formatMoney(amount, 0)} />
          <div className="range-labels"><span>50 тыс. ₽</span><span>3 млн ₽</span></div>
          <fieldset className="term-fieldset"><legend>Срок</legend><div className="segmented-control">{[12, 24, 36, 60].map((value) => <button key={value} type="button" className={term === value ? 'is-active' : ''} onClick={() => setTerm(value)} aria-pressed={term === value}>{value} мес.</button>)}</div></fieldset>
          <button className="button button-primary button-full" type="button" onClick={() => onQuickSelect(amount, term)}>Перейти к реальным вариантам <ArrowRight size={19} /></button>
        </div>
        <div className="quick-analysis-result">
          <div className="quick-result-main"><span>Платёж при сценарной ставке 18%</span><strong>{formatMoney(calculation.firstPayment)}</strong><small>Переплата за {term} мес.: {formatMoney(calculation.overpayment)}</small></div>
          <CreditBalanceChart rows={calculation.rows} />
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><div><span className="section-kicker">{offers.length} предложений · {categories.length} категорий</span><h2>Что вы хотите подобрать?</h2></div><button className="text-button" type="button" onClick={() => onNavigate('catalog')}>Весь каталог <ChevronRight size={17} /></button></div>
        <div className="category-grid">{categories.map((category, index) => <button className={`category-tile accent-${category.accent} ${index === 0 ? 'category-featured' : ''}`} type="button" key={category.id} onClick={() => onCategory(category.id)}><AppIcon name={category.icon} size={25} strokeWidth={1.8} /><span><strong>{category.name}</strong><small>{category.description}</small></span><em>{offers.filter((offer) => offer.category === category.id).length}</em><ArrowRight className="category-arrow" size={19} /></button>)}</div>
      </section>

      <section className="content-section">
        <div className="section-heading"><div><span className="section-kicker">Шесть инструментов</span><h2>Проверьте решение с разных сторон</h2></div></div>
        <div className="service-grid expanded-services">
          <button type="button" className="service-link" onClick={() => onCalculator('credit')}><Calculator size={23} /><span><strong>Кредит и досрочное погашение</strong><small>График, ставки и сокращение срока</small></span><ChevronRight size={18} /></button>
          <button type="button" className="service-link" onClick={() => onCalculator('refinance')}><GitCompareArrows size={23} /><span><strong>Рефинансирование</strong><small>Новый платёж и выплаты с расходами</small></span><ChevronRight size={18} /></button>
          <button type="button" className="service-link" onClick={() => onCalculator('mortgage')}><AppIcon name="House" size={23} /><span><strong>Ипотечный расчёт</strong><small>Взнос, стоимость и остаток долга</small></span><ChevronRight size={18} /></button>
          <button type="button" className="service-link" onClick={() => onCalculator('deposit')}><AppIcon name="PiggyBank" size={23} /><span><strong>Доход по вкладу</strong><small>Капитализация и динамика капитала</small></span><ChevronRight size={18} /></button>
          <button type="button" className="service-link" onClick={() => onCalculator('loan')}><AppIcon name="CalendarRange" size={23} /><span><strong>Стоимость займа</strong><small>Явная сценарная модель по дням</small></span><ChevronRight size={18} /></button>
          <button type="button" className="service-link" onClick={() => onCalculator('currency')}><AppIcon name="BadgeRussianRuble" size={23} /><span><strong>Конвертер валют</strong><small>По официальным курсам ЦБ РФ на 03.12.2026</small></span><ChevronRight size={18} /></button>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><div><span className="section-kicker">Реальные предложения</span><h2>Условия видны до перехода</h2></div></div>
        <div className="featured-list">{featured.map((offer) => { const organization = organizations.find((item) => item.id === offer.organizationId); return <button className="featured-offer" type="button" key={offer.id} onClick={() => onOffer(offer)}><span className="organization-sign" style={{ backgroundColor: organization?.color }}>{organization?.initials}</span><span><strong>{offer.name}</strong><small>{offer.metrics[0]?.label}: {offer.metrics[0]?.value}</small></span><ChevronRight size={19} /></button> })}</div>
      </section>

      <section className="content-section article-section">
        <div className="section-heading"><div><span className="section-kicker">Финансовый журнал · {articles.length} материалов</span><h2>Разбираемся в условиях</h2></div><button className="text-button" type="button" onClick={() => onNavigate('journal')}>Все статьи <BookOpenText size={17} /></button></div>
        <div className="article-grid">{articles.slice(-3).map((article, index) => <button className={`article-card article-${index + 1}`} type="button" key={article.id} onClick={() => onArticle(article)}><span>{article.category} · {article.readTime}</span><strong>{article.title}</strong><small>{article.excerpt}</small><span className="article-read">Читать <ArrowRight size={17} /></span></button>)}</div>
      </section>

      <section className="organizations-strip"><Building2 size={23} /><div><strong>{organizations.length} реальные организации · {offers.length} предложений</strong><span>Официальные источники, даты проверки и никаких имитаций заявок</span></div><button className="text-button" type="button" onClick={() => onNavigate('banks')}>Смотреть <ChevronRight size={17} /></button></section>

      <section className="home-service-strip" aria-label="Новости и поддержка">
        <button type="button" onClick={() => onNavigate('news')}><Newspaper size={21} /><span><strong>Новости</strong><small>Обновления концепта и официальные ленты</small></span><ChevronRight size={17} /></button>
        <button type="button" onClick={() => onNavigate('support')}><Headset size={21} /><span><strong>Поддержка</strong><small>Бот {botInfo.displayName} · контакты и FAQ</small></span><ChevronRight size={17} /></button>
      </section>
    </div>
  )
}
