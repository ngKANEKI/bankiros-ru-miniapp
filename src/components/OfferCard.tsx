import { Check, GitCompareArrows, Heart, ArrowUpRight } from 'lucide-react'
import { organizations } from '@/data/demo'
import type { Offer } from '@/types/demo'

interface OfferCardProps {
  offer: Offer
  favorite: boolean
  comparing: boolean
  compareDisabled: boolean
  compareHint?: string
  onOpen: () => void
  onFavorite: () => void
  onCompare: () => void
}

export function OfferCard({ offer, favorite, comparing, compareDisabled, compareHint, onOpen, onFavorite, onCompare }: OfferCardProps) {
  const organization = organizations.find((item) => item.id === offer.organizationId)
  return (
    <article className="offer-card">
      <div className="offer-topline">
        <div className="organization-sign" style={{ backgroundColor: organization?.color }} aria-hidden="true">
          {organization?.initials}
        </div>
        <div className="offer-organization">
          <span>{organization?.name}</span>
          <small>Официальный источник · {offer.checkedAt}</small>
        </div>
        <button
          className={`icon-button favorite-button ${favorite ? 'is-active' : ''}`}
          type="button"
          onClick={onFavorite}
          aria-label={favorite ? `Удалить ${offer.name} из сохранённых` : `Сохранить ${offer.name}`}
          title={favorite ? 'Удалить из сохранённых' : 'Сохранить'}
        >
          <Heart size={20} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <button className="offer-title-button" type="button" onClick={onOpen}>
        <span>
          <strong>{offer.name}</strong>
          <small>{offer.tagline}</small>
        </span>
        <ArrowUpRight size={20} aria-hidden="true" />
      </button>

      <div className="metrics-grid">
        {offer.metrics.slice(0, 3).map((metric) => (
          <div className="metric" key={`${offer.id}-${metric.label}`}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>

      <div className="feature-list" aria-label="Особенности">
        {offer.features.slice(0, 3).map((feature) => <span key={feature}>{feature}</span>)}
      </div>

      <div className="offer-actions">
        <button className="button button-secondary" type="button" onClick={onOpen}>Подробнее</button>
        <button
          className={`button button-compare ${comparing ? 'is-selected' : ''}`}
          type="button"
          onClick={onCompare}
          disabled={compareDisabled && !comparing}
          title={compareDisabled && !comparing ? (compareHint ?? 'Сравниваются до трёх предложений одной категории') : undefined}
          aria-label={compareDisabled && !comparing && compareHint ? `Сравнить: ${compareHint}` : undefined}
        >
          {comparing ? <Check size={18} /> : <GitCompareArrows size={18} />}
          {comparing ? 'В сравнении' : 'Сравнить'}
        </button>
      </div>
    </article>
  )
}
