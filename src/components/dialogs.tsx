import { useMemo } from 'react'
import { ArrowRight, ArrowUpRight, BookOpenText, Check, GitCompareArrows, Heart, Info, Share2 } from 'lucide-react'
import { ComparisonCostChart } from '@/components/LazyCharts'
import { BankCardVisual } from '@/components/FinancialVisual'
import { Modal } from '@/components/Modal'
import { categories, organizations } from '@/data/demo'
import { calculateCredit, formatMoney } from '@/lib/finance'
import type { Article, Offer } from '@/types/demo'

interface OfferDialogProps {
  offer: Offer
  favorite: boolean
  comparing: boolean
  onClose: () => void
  onFavorite: () => void
  onCompare: () => void
  onCalculator: () => void
  onShare: () => void
}

export function OfferDialog({ offer, favorite, comparing, onClose, onFavorite, onCompare, onCalculator, onShare }: OfferDialogProps) {
  const organization = organizations.find((item) => item.id === offer.organizationId)
  const category = categories.find((item) => item.id === offer.category)
  const isCard = offer.category === 'credit-cards' || offer.category === 'debit-cards' || offer.category === 'crypto-cards'
  const estimate = useMemo(() => {
    if (offer.calculator !== 'credit' || !offer.calculationRate || !offer.amountMin || !offer.amountMax || !offer.termMinMonths || !offer.termMaxMonths) return null
    const amount = Math.min(offer.amountMax, Math.max(offer.amountMin, 300000))
    const months = Math.min(offer.termMaxMonths, Math.max(offer.termMinMonths, 24))
    try { return { ...calculateCredit(amount, offer.calculationRate, months, 'annuity'), amount, months } } catch { return null }
  }, [offer])

  return <Modal title={offer.name} onClose={onClose} wide>
    <div className="offer-dialog-hero">
      <div className="offer-dialog-org"><span className="organization-sign large" style={{ backgroundColor: organization?.color }}>{organization?.initials}</span><div><strong>{organization?.name}</strong><span>{category?.name} · реальный продукт</span></div></div>
      <button className="icon-button" type="button" onClick={onShare} aria-label="Поделиться предложением"><Share2 size={20} /></button>
    </div>
    {isCard && <BankCardVisual compact tone={offer.category === 'credit-cards' ? 'graphite' : offer.category === 'crypto-cards' ? 'lavender' : 'forest'} organizationName={organization?.name.toUpperCase()} productName={offer.name} face={offer.cardFace} />}
    <p className="offer-dialog-tagline">{offer.tagline}</p>
    <div className="metrics-grid dialog-metrics">{offer.metrics.map((metric) => <div className="metric" key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong></div>)}</div>
    <div className="dialog-demo-warning verification-note"><Info size={19} /><p><strong>Проверено {offer.checkedAt} по официальной странице.</strong> Условия могут измениться; ставка, лимит и решение могут быть индивидуальными. Это не оферта и не одобрение.</p></div>
    {estimate && <div className="estimate-block"><span>Сценарный аннуитетный расчёт</span><strong>{formatMoney(estimate.firstPayment)} / мес.</strong><p>{formatMoney(estimate.amount, 0)} на {estimate.months} мес. по ставке {String(offer.calculationRate).replace('.', ',')}% годовых — нижней границе диапазона без услуги «Максимум выгоды». Переплата: {formatMoney(estimate.overpayment)}. Это не персональное предложение банка.</p></div>}
    <section className="dialog-section"><h3>Условия и ограничения</h3><dl className="details-list">{offer.details.map((detail) => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl></section>
    <section className="dialog-section"><h3>Что проверить перед оформлением</h3><ul className="requirements-list">{offer.requirements.map((requirement) => <li key={requirement}><Check size={17} />{requirement}</li>)}</ul></section>
    <section className="source-panel" aria-label="Официальный источник">
      <div><span>Официальный источник</span><strong>{offer.sourceLabel}</strong><small>Дата снимка условий: {offer.checkedAt}</small></div>
      <a href={offer.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Открыть источник: ${offer.sourceLabel}`}><ArrowUpRight size={20} /></a>
    </section>
    <div className="official-flow-steps" aria-label="Порядок оформления">
      <b><span className="flow-step-dot">1</span> Условия</b> изучены здесь ·
      <b><span className="flow-step-dot">2</span> Чек-лист</b> выше ·
      <b className="is-current"><span className="flow-step-dot">3</span> Официальный сайт</b> — финальный шаг
    </div>
    <div className="dialog-actions-grid">
      <a className="button button-primary official-cta button-cta" href={offer.sourceUrl} target="_blank" rel="noreferrer">Оформить на официальном сайте <ArrowUpRight size={18} /></a>
      {offer.calculator && <button className="button button-secondary" type="button" onClick={onCalculator}>Сценарный калькулятор <ArrowRight size={18} /></button>}
      <button className="button button-secondary" type="button" onClick={onFavorite}><Heart size={18} fill={favorite ? 'currentColor' : 'none'} /> {favorite ? 'Удалить из сохранённых' : 'Сохранить'}</button>
      <button className="button button-secondary" type="button" onClick={onCompare}><GitCompareArrows size={18} /> {comparing ? 'Убрать из сравнения' : 'Добавить к сравнению'}</button>
    </div>
    <p className="form-note official-note">Кнопка оформления ведёт на сайт организации. Приложение не передаёт ей данные и не создаёт заявку.</p>
  </Modal>
}

export function ComparisonDialog({ items, onClose, onShare }: { items: Offer[]; onClose: () => void; onShare: () => void }) {
  const metricLabels = [...new Set(items.flatMap((offer) => offer.metrics.map((metric) => metric.label)))]
  const comparisonCalculation = useMemo(() => {
    if (items.length < 2 || items.some((offer) => offer.category !== 'credits' || !offer.calculationRate || !offer.amountMin || !offer.amountMax || !offer.termMinMonths || !offer.termMaxMonths)) return null
    const amountMin = Math.max(...items.map((offer) => offer.amountMin!))
    const amountMax = Math.min(...items.map((offer) => offer.amountMax!))
    const termMin = Math.max(...items.map((offer) => offer.termMinMonths!))
    const termMax = Math.min(...items.map((offer) => offer.termMaxMonths!))
    if (amountMin > amountMax || termMin > termMax) return null
    const amount = Math.min(amountMax, Math.max(amountMin, 300000))
    const months = Math.min(termMax, Math.max(termMin, 24))
    try {
      return {
        amount,
        months,
        items: items.map((offer) => {
          const result = calculateCredit(amount, offer.calculationRate!, months, 'annuity')
          return { name: organizations.find((organization) => organization.id === offer.organizationId)?.initials ?? offer.name, payment: result.firstPayment, overpayment: result.overpayment }
        }),
      }
    } catch { return null }
  }, [items])
  return <Modal title="Сравнение предложений" onClose={onClose} wide>
    <div className="dialog-demo-warning verification-note"><Info size={19} /><p>Сравниваются реальные продукты по официальным страницам на указанные даты. Перед решением проверьте актуальные условия и индивидуальные документы.</p></div>
    {comparisonCalculation && <><ComparisonCostChart items={comparisonCalculation.items} /><p className="form-note">Единые вводные для графика: {formatMoney(comparisonCalculation.amount, 0)} на {comparisonCalculation.months} мес. Это сценарный расчёт, а не персональное одобрение.</p></>}
    <div className="comparison-products-wrap"><div className="comparison-products">{items.map((offer) => { const organization = organizations.find((item) => item.id === offer.organizationId); return <div key={offer.id}><span className="organization-sign" style={{ backgroundColor: organization?.color }}>{organization?.initials}</span><strong>{offer.name}</strong><small>{organization?.name} · {offer.checkedAt}</small><a href={offer.sourceUrl} target="_blank" rel="noreferrer">Официальный источник <ArrowUpRight size={13} /></a></div> })}</div></div>
    <div className="comparison-table">
      {metricLabels.map((label) => <div className="comparison-row" key={label}><strong>{label}</strong>{items.map((offer) => <span key={offer.id}>{offer.metrics.find((metric) => metric.label === label)?.value ?? 'Не указано'}</span>)}</div>)}
      <div className="comparison-row"><strong>Онлайн</strong>{items.map((offer) => <span key={offer.id}>{offer.online ? 'Заявлено организацией' : 'Не подтверждено'}</span>)}</div>
      <div className="comparison-row"><strong>Особенности</strong>{items.map((offer) => <span key={offer.id}>{offer.features.join(' · ')}</span>)}</div>
    </div>
    <button className="button button-primary button-full" type="button" onClick={onShare}><Share2 size={18} /> Поделиться сравнением</button>
  </Modal>
}

export function ArticleDialog({ article, onClose }: { article: Article; onClose: () => void }) {
  return <Modal title={article.title} onClose={onClose} wide><article className="article-dialog"><div className="article-meta"><BookOpenText size={18} /> {article.category} · {article.readTime}</div>{(article.author || article.updated) && <div className="article-byline">{article.author && <span>{article.author}</span>}{article.updated && <span>{article.updated}</span>}</div>}<p className="article-intro">{article.intro}</p>{article.keyPoints && <aside className="article-key-points"><strong>Коротко</strong><ul>{article.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul></aside>}{article.sections.map((section) => <section key={section.heading}><h3>{section.heading}</h3><p>{section.text}</p></section>)}<div className="legal-note"><Info size={18} /><p>Методический материал для интерфейсного прототипа. Он не является индивидуальной финансовой рекомендацией.</p></div></article></Modal>
}
