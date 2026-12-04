import { useState, type KeyboardEvent } from 'react'
import { ArrowRight, Bitcoin, Nfc, RotateCcw, RotateCw, ShieldCheck } from 'lucide-react'

export interface CardFace {
  number: string
  holder: string
  expiry: string
}

interface BankCardVisualProps {
  compact?: boolean
  tone?: 'forest' | 'graphite' | 'lavender'
  organizationName?: string
  productName?: string
  face?: CardFace
}

export function BankCardVisual({
  compact = false,
  tone = 'graphite',
  organizationName = 'BANKIROS.RU · ПОДБОР',
  productName = 'Финансовый продукт',
  face,
}: BankCardVisualProps) {
  return (
    <div className={`bank-card-visual tone-${tone} ${compact ? 'is-compact' : ''}`} role="img" aria-label={`Стилизованное изображение продукта ${organizationName}: ${productName}. Данные на карте вымышленные, это не платёжный инструмент.`}>
      <div className="bank-card-glow" aria-hidden="true" />
      <div className="bank-card-topline">
        <span className="bank-card-wordmark">{organizationName}</span>
        <Nfc size={compact ? 21 : 26} aria-hidden="true" />
      </div>
      <div className="bank-card-chip" aria-hidden="true"><i /><i /><i /></div>
      {face ? (
        <>
          <div className="bank-card-number">{face.number}</div>
          <div className="bank-card-bottomline card-face-line">
            <span><small>ДЕРЖАТЕЛЬ</small><strong>{face.holder}</strong></span>
            <span><small>СРОК</small><strong>{face.expiry}</strong></span>
            <span><small>ИЗОБРАЖЕНИЕ</small><strong><ShieldCheck size={14} /> СТИЛИЗАЦИЯ</strong></span>
          </div>
        </>
      ) : (
        <>
          <div className="bank-card-number">{productName}</div>
          <div className="bank-card-bottomline">
            <span><small>СТАТУС</small><strong>РЕАЛЬНЫЙ ПРОДУКТ</strong></span>
            <span><small>ИЗОБРАЖЕНИЕ</small><strong><ShieldCheck size={14} /> СТИЛИЗАЦИЯ</strong></span>
          </div>
        </>
      )}
    </div>
  )
}

interface CryptoFlipCardProps {
  onOpenDetails: () => void
}

const cardFacts = [
  ['Провайдер', 'Banxe · Tompay LTD, FCA EMI № 931509'],
  ['Валюты', 'BTC · ETH · TRX · USDC'],
  ['Доступность', 'Не для UK · без FOS/FSCS'],
  ['Bankiros.ru', 'Не эмитент карты'],
] as const

export function CryptoFlipCard({ onOpenDetails }: CryptoFlipCardProps) {
  const [flipped, setFlipped] = useState(false)
  const toggle = () => setFlipped((value) => !value)
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggle()
    }
  }

  return (
    <div className="flip-card-zone">
      <div
        className={`flip-card-scene ${flipped ? 'is-flipped' : ''}`}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? 'Оборот стилизованной мультикарты: факты о провайдере. Нажмите, чтобы вернуть лицевую сторону.' : 'Стилизованная мультикарта Bankiros с вымышленными данными. Нажмите, чтобы перевернуть и увидеть факты о провайдере.'}
        onClick={toggle}
        onKeyDown={onKeyDown}
      >
        <div className="flip-card-inner">
          <div className="flip-card-face flip-card-front">
            <span className="card-edge card-edge-top" aria-hidden="true" />
            <span className="card-edge card-edge-left" aria-hidden="true" />
            <span className="card-shine" aria-hidden="true" />
            <div className="bank-card-topline">
              <span className="flip-card-wordmark"><Bitcoin size={17} aria-hidden="true" /> CRYPTO · BANKIROS</span>
              <Nfc size={24} aria-hidden="true" />
            </div>
            <div className="bank-card-chip" aria-hidden="true"><i /><i /><i /></div>
            <div className="flip-card-number">5536 91•• •••• 2026</div>
            <div className="bank-card-bottomline card-face-line">
              <span><small>ДЕРЖАТЕЛЬ</small><strong>IVAN IVANOV</strong></span>
              <span><small>СРОК</small><strong>03/30</strong></span>
              <span><small>ИЗОБРАЖЕНИЕ</small><strong><ShieldCheck size={14} /> СТИЛИЗАЦИЯ</strong></span>
            </div>
          </div>
          <div className="flip-card-face flip-card-back">
            <span className="card-edge card-edge-top" aria-hidden="true" />
            <span className="card-edge card-edge-left" aria-hidden="true" />
            <span className="card-shine" aria-hidden="true" />
            <div className="flip-card-stripe" aria-hidden="true" />
            <button
              className="flip-card-unflip"
              type="button"
              onClick={(event) => { event.stopPropagation(); setFlipped(false) }}
              onKeyDown={(event) => event.stopPropagation()}
              aria-label="Вернуть лицевую сторону карты"
            >
              <RotateCcw size={11} aria-hidden="true" /> Назад
            </button>
            <dl className="flip-card-facts">
              {cardFacts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <button
              className="flip-card-cta"
              type="button"
              onClick={(event) => { event.stopPropagation(); setFlipped(false); onOpenDetails() }}
              onKeyDown={(event) => event.stopPropagation()}
            >
              Оформить мультикарту <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
      <button className="flip-card-hint" type="button" onClick={toggle} aria-label={flipped ? 'Вернуть лицевую сторону карты' : 'Перевернуть карту'}>
        <RotateCw size={13} aria-hidden="true" /> {flipped ? 'Вернуть лицевую сторону' : 'Перевернуть карту — на обороте факты'}
      </button>
    </div>
  )
}
