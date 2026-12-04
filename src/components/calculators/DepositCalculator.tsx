import { useMemo, useState } from 'react'
import { PiggyBank } from 'lucide-react'
import { DepositGrowthChart } from '@/components/LazyCharts'
import { CalculationNotice, ErrorText, NumberField } from '@/components/fields'
import { calculateDeposit, formatMoney } from '@/lib/finance'
import type { Offer } from '@/types/demo'

export function DepositCalculator({ sourceOffer }: { sourceOffer?: Offer | null }) {
  const [initial, setInitial] = useState(sourceOffer?.amountMin ? Math.max(100000, sourceOffer.amountMin) : 300000)
  const [rate, setRate] = useState(sourceOffer?.calculationRate ?? 15)
  const [months, setMonths] = useState(sourceOffer?.termMinMonths && sourceOffer.termMinMonths === sourceOffer.termMaxMonths ? sourceOffer.termMinMonths : 12)
  const [contribution, setContribution] = useState(10000)
  const [capitalization, setCapitalization] = useState(true)
  const result = useMemo(() => {
    try { return { calculation: calculateDeposit(initial, rate, months, contribution, capitalization), error: '' } }
    catch (error) { return { calculation: null, error: error instanceof Error ? error.message : 'Проверьте вводные данные' } }
  }, [initial, rate, months, contribution, capitalization])

  return (
    <div className="advanced-calculator">
      <div className="calculator-layout">
        <section className="calculator-form">
          <div className="calculator-form-title"><PiggyBank size={22} /><div><h2>Калькулятор вклада</h2><p>Ежемесячное начисление и пополнение в конце месяца</p></div></div>
          {sourceOffer && <div className="source-offer">Сценарные параметры: <strong>{sourceOffer.name}</strong> · проверьте выбранный вариант вклада у банка</div>}
          <NumberField label="Начальная сумма" value={initial} onChange={setInitial} suffix="₽" step={10000} />
          <NumberField label="Ставка" value={rate} onChange={setRate} suffix="% годовых" step={0.1} />
          <NumberField label="Срок" value={months} onChange={setMonths} suffix="месяцев" min={1} max={120} />
          <NumberField label="Пополнение каждый месяц" value={contribution} onChange={setContribution} suffix="₽" step={1000} />
          <label className="switch-row"><span><strong>Капитализация</strong><small>Проценты добавляются к вкладу</small></span><input type="checkbox" checked={capitalization} onChange={(event) => setCapitalization(event.target.checked)} /></label>
        </section>
        <section className="calculator-result" aria-live="polite">
          <span className="section-kicker">Сценарный результат</span>
          {result.error ? <ErrorText>{result.error}</ErrorText> : result.calculation && <><div className="main-result"><span>Сумма с процентами</span><strong>{formatMoney(result.calculation.finalAmount)}</strong></div><div className="result-pair"><div><span>Начислено процентов</span><strong>{formatMoney(result.calculation.interest)}</strong></div><div><span>Внесено</span><strong>{formatMoney(result.calculation.contributions)}</strong></div></div></>}
          <CalculationNotice>Модель использует месячную ставку «годовая ÷ 12». Налоги, изменения ставки и особые условия досрочного закрытия не учитываются.</CalculationNotice>
        </section>
      </div>
      {result.calculation && <DepositGrowthChart rows={result.calculation.rows} />}
    </div>
  )
}
