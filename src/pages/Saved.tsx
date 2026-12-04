import { useState, type ReactNode } from 'react'
import { ArrowRight, Bookmark, GitCompareArrows, Heart, History, Trash2 } from 'lucide-react'
import { categories, offers, organizations } from '@/data/demo'
import { formatMoney } from '@/lib/finance'
import type { Offer, SelectionHistoryItem } from '@/types/demo'

interface SavedProps {
  favoriteIds: string[]
  compareIds: string[]
  history: SelectionHistoryItem[]
  onOffer: (offer: Offer) => void
  onFavorite: (id: string) => void
  onCompare: () => void
  onCatalog: () => void
  onRepeatSelection: (item: SelectionHistoryItem) => void
}

type SavedTab = 'favorites' | 'history'

export function Saved({ favoriteIds, compareIds, history, onOffer, onFavorite, onCompare, onCatalog, onRepeatSelection }: SavedProps) {
  const [tab, setTab] = useState<SavedTab>('favorites')
  const favoriteOffers = offers.filter((offer) => favoriteIds.includes(offer.id))
  return (
    <div className="page saved-page">
      <div className="page-title-row"><div><span className="section-kicker">Личная подборка</span><h1>Сохранено</h1><p>Избранное и параметры подборов хранятся только в этом браузере.</p></div></div>
      <div className="saved-tabs" role="tablist" aria-label="Сохранённые данные">
        <button type="button" role="tab" aria-selected={tab === 'favorites'} className={tab === 'favorites' ? 'is-active' : ''} onClick={() => setTab('favorites')}><Heart size={18} /> Избранное <span>{favoriteIds.length}</span></button>
        <button type="button" role="tab" aria-selected={tab === 'history'} className={tab === 'history' ? 'is-active' : ''} onClick={() => setTab('history')}><History size={18} /> Подборы <span>{history.length}</span></button>
      </div>

      {compareIds.length > 0 && <button className="saved-compare-banner" type="button" onClick={onCompare}><GitCompareArrows size={22} /><span><strong>Текущее сравнение</strong><small>{compareIds.length} предложения · открыть таблицу различий</small></span><ArrowRight size={19} /></button>}

      {tab === 'favorites' && (favoriteOffers.length ? <div className="saved-list">{favoriteOffers.map((offer) => {
        const organization = organizations.find((item) => item.id === offer.organizationId)
        return <article className="saved-offer" key={offer.id}><span className="organization-sign" style={{ backgroundColor: organization?.color }}>{organization?.initials}</span><button type="button" className="saved-offer-main" onClick={() => onOffer(offer)}><strong>{offer.name}</strong><small>{organization?.name}</small><span>{offer.metrics[0]?.value}</span></button><button className="icon-button" type="button" onClick={() => onFavorite(offer.id)} aria-label={`Удалить ${offer.name} из сохранённых`}><Trash2 size={19} /></button></article>
      })}</div> : <EmptySaved icon={<Bookmark size={30} />} title="Пока ничего не сохранено" text="Добавляйте реальные продукты сердцем в каталоге. В карточке всегда останется ссылка на официальный источник." action="Перейти в каталог" onAction={onCatalog} />)}

      {tab === 'history' && (history.length ? <div className="history-list">{history.map((item) => <button type="button" key={item.id} onClick={() => onRepeatSelection(item)}><History size={20} /><span><strong>{categories.find((category) => category.id === item.category)?.name}</strong><small>{formatMoney(item.amount, 0)} · {item.termMonths} мес. · приоритет: {item.priority === 'rate' ? 'ставка' : item.priority === 'payment' ? 'платёж' : 'переплата'}</small></span><ArrowRight size={18} /></button>)}</div> : <EmptySaved icon={<History size={30} />} title="История подборов пуста" text="Быстрый подбор на главной сохранит сумму, срок и выбранный приоритет." action="Перейти в каталог" onAction={onCatalog} />)}
    </div>
  )
}

function EmptySaved({ icon, title, text, action, onAction }: { icon: ReactNode; title: string; text: string; action: string; onAction: () => void }) {
  return <div className="empty-state">{icon}<h2>{title}</h2><p>{text}</p><button className="button button-primary" type="button" onClick={onAction}>{action}</button></div>
}
