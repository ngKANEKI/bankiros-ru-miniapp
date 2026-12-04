import type { ReactNode } from 'react'
import { BadgeRussianRuble, CalendarRange, Check, GitCompareArrows, House, PiggyBank, Share2, WalletCards } from 'lucide-react'
import { CurrencyCalculator, LoanCalculator, MortgageCalculator } from '@/components/calculators/BasicCalculators'
import { CreditCalculator } from '@/components/calculators/CreditCalculator'
import { DepositCalculator } from '@/components/calculators/DepositCalculator'
import { RefinanceCalculator } from '@/components/calculators/RefinanceCalculator'
import type { CalculatorId, Offer } from '@/types/demo'

interface ServicesProps {
  active: CalculatorId
  onActive: (calculator: CalculatorId) => void
  onShare: () => void
  sourceOffer?: Offer | null
}

const calculatorTabs: { id: CalculatorId; name: string; icon: ReactNode }[] = [
  { id: 'credit', name: 'Кредит', icon: <WalletCards size={19} /> },
  { id: 'mortgage', name: 'Ипотека', icon: <House size={19} /> },
  { id: 'deposit', name: 'Вклад', icon: <PiggyBank size={19} /> },
  { id: 'refinance', name: 'Рефинансирование', icon: <GitCompareArrows size={19} /> },
  { id: 'loan', name: 'Заём', icon: <CalendarRange size={19} /> },
  { id: 'currency', name: 'Валюты', icon: <BadgeRussianRuble size={19} /> },
]

export function Services({ active, onActive, onShare, sourceOffer }: ServicesProps) {
  return (
    <div className="page services-page">
      <div className="page-title-row"><div><span className="section-kicker">Финансовая лаборатория</span><h1>Расчёты и сценарии</h1><p>Меняйте параметры и проверяйте не только платёж, но и стоимость, срок и устойчивость результата.</p></div><button className="button button-secondary share-calculator" type="button" onClick={onShare}><Share2 size={18} /> Поделиться калькулятором</button></div>
      <div className="services-trust-row"><span><Check size={16} /> Формулы выполняются локально</span><span><Check size={16} /> Допущения видны до результата</span><span><Check size={16} /> Нет расчёта вероятности одобрения</span></div>
      <div className="calculator-tabs" role="tablist" aria-label="Калькуляторы">{calculatorTabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={active === tab.id} className={active === tab.id ? 'is-active' : ''} onClick={() => onActive(tab.id)}>{tab.icon}<span>{tab.name}</span></button>)}</div>
      <div key={`${active}-${sourceOffer?.id ?? 'default'}`}>
        {active === 'credit' && <CreditCalculator sourceOffer={sourceOffer} />}
        {active === 'mortgage' && <MortgageCalculator sourceOffer={sourceOffer} />}
        {active === 'deposit' && <DepositCalculator sourceOffer={sourceOffer} />}
        {active === 'refinance' && <RefinanceCalculator />}
        {active === 'loan' && <LoanCalculator />}
        {active === 'currency' && <CurrencyCalculator />}
      </div>
    </div>
  )
}
