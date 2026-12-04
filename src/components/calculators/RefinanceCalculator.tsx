import { useMemo, useState } from 'react'
import { GitCompareArrows, TrendingDown, TrendingUp } from 'lucide-react'
import { RefinanceCompareChart } from '@/components/LazyCharts'
import { CalculationNotice, ErrorText, NumberField } from '@/components/fields'
import { calculateRefinance, formatMoney } from '@/lib/finance'

export function RefinanceCalculator() {
  const [balance, setBalance] = useState(800000)
  const [currentRate, setCurrentRate] = useState(24)
  const [remainingMonths, setRemainingMonths] = useState(36)
  const [newRate, setNewRate] = useState(19)
  const [newMonths, setNewMonths] = useState(36)
  const [costs, setCosts] = useState(15000)
  const result = useMemo(() => {
    try { return { calculation: calculateRefinance(balance, currentRate, remainingMonths, newRate, newMonths, costs), error: '' } }
    catch (error) { return { calculation: null, error: error instanceof Error ? error.message : 'Проверьте параметры рефинансирования' } }
  }, [balance, currentRate, remainingMonths, newRate, newMonths, costs])

  return (
    <div className="advanced-calculator">
      <div className="calculator-layout">
        <section className="calculator-form">
          <div className="calculator-form-title"><GitCompareArrows size={22} /><div><h2>Рефинансирование</h2><p>Сравнение будущих выплат, а не только ставок</p></div></div>
          <NumberField label="Остаток текущего долга" value={balance} onChange={setBalance} suffix="₽" min={1} step={10000} />
          <div className="form-two-columns"><NumberField label="Текущая ставка" value={currentRate} onChange={setCurrentRate} suffix="%" step={0.1} /><NumberField label="Осталось" value={remainingMonths} onChange={setRemainingMonths} suffix="мес." min={1} max={600} /></div>
          <div className="form-two-columns"><NumberField label="Новая ставка" value={newRate} onChange={setNewRate} suffix="%" step={0.1} /><NumberField label="Новый срок" value={newMonths} onChange={setNewMonths} suffix="мес." min={1} max={600} /></div>
          <NumberField label="Известные расходы на переход" value={costs} onChange={setCosts} suffix="₽" min={0} step={1000} hint="Например, оценка, страхование или комиссии. Неизвестные расходы не считаются нулевыми." />
        </section>
        <section className="calculator-result" aria-live="polite">
          <span className="section-kicker">Сравнение сценариев</span>
          {result.error ? <ErrorText>{result.error}</ErrorText> : result.calculation && <>
            <div className="main-result"><span>Разница ежемесячного платежа</span><strong>{formatMoney(Math.abs(result.calculation.monthlyDifference))}</strong><small>{result.calculation.monthlyDifference >= 0 ? 'Новый платёж ниже' : 'Новый платёж выше'} · текущий {formatMoney(result.calculation.current.firstPayment)}, новый {formatMoney(result.calculation.replacement.firstPayment)}</small></div>
            <div className={`refinance-verdict ${result.calculation.lifetimeDifference < 0 ? 'is-negative' : ''}`}>{result.calculation.lifetimeDifference >= 0 ? <TrendingDown size={21} /> : <TrendingUp size={21} />}<div><span>Разница будущих выплат с расходами</span><strong>{formatMoney(Math.abs(result.calculation.lifetimeDifference))}</strong><small>{result.calculation.lifetimeDifference >= 0 ? 'Сценарная экономия относительно текущего графика' : 'Сценарное увеличение стоимости относительно текущего графика'}</small></div></div>
          </>}
          <CalculationNotice>Сравниваются только будущие платежи от введённого остатка. Уже выплаченные проценты, возможные льготы и неизвестные расходы не учитываются.</CalculationNotice>
        </section>
      </div>
      {result.calculation && <RefinanceCompareChart currentTotal={result.calculation.current.total} newTotal={result.calculation.newTotalWithCosts} />}
    </div>
  )
}
