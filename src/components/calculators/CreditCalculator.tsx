import { useMemo, useState } from 'react'
import { ArrowDownRight, Calculator, Gauge } from 'lucide-react'
import { CreditBalanceChart } from '@/components/LazyCharts'
import { CalculationNotice, ErrorText, NumberField } from '@/components/fields'
import { calculateCredit, calculateEarlyRepayment, formatMoney, formatMonths } from '@/lib/finance'
import type { Offer } from '@/types/demo'

export function CreditCalculator({ sourceOffer }: { sourceOffer?: Offer | null }) {
  const initialAmount = sourceOffer?.amountMin ? Math.min(sourceOffer.amountMax ?? Number.MAX_SAFE_INTEGER, Math.max(300000, sourceOffer.amountMin)) : 500000
  const [amount, setAmount] = useState(initialAmount)
  const [rate, setRate] = useState(sourceOffer?.calculationRate ?? 18)
  const [months, setMonths] = useState(36)
  const [type, setType] = useState<'annuity' | 'differentiated'>('annuity')
  const [extra, setExtra] = useState(0)

  const result = useMemo(() => {
    try {
      const calculation = calculateCredit(amount, rate, months, type)
      const early = type === 'annuity' && extra > 0 ? calculateEarlyRepayment(amount, rate, months, extra) : undefined
      return { calculation, early, error: '' }
    } catch (error) {
      return { calculation: null, early: undefined, error: error instanceof Error ? error.message : 'Проверьте вводные данные' }
    }
  }, [amount, rate, months, type, extra])

  const scenarios = useMemo(() => [Math.max(0, rate - 2), rate, rate + 2].map((scenarioRate) => {
    try { return { rate: scenarioRate, calculation: calculateCredit(amount, scenarioRate, months, 'annuity') } }
    catch { return { rate: scenarioRate, calculation: null } }
  }), [amount, rate, months])

  const active = result.early ?? result.calculation

  return (
    <div className="advanced-calculator">
      <div className="calculator-layout">
        <section className="calculator-form">
          <div className="calculator-form-title"><Calculator size={22} /><div><h2>Кредитный калькулятор</h2><p>График, сценарии ставки и досрочное погашение</p></div></div>
          {sourceOffer && <div className="source-offer">Сценарий по продукту: <strong>{sourceOffer.name}</strong> · нижняя ставка без «Максимум выгоды», не персональное предложение</div>}
          <NumberField label="Сумма кредита" value={amount} onChange={setAmount} suffix="₽" min={1} step={10000} />
          <NumberField label="Процентная ставка" value={rate} onChange={setRate} suffix="% годовых" step={0.1} />
          <NumberField label="Срок" value={months} onChange={setMonths} suffix="месяцев" min={1} max={600} />
          <fieldset className="term-fieldset"><legend>Тип платежей</legend><div className="segmented-control two-options"><button type="button" className={type === 'annuity' ? 'is-active' : ''} onClick={() => setType('annuity')} aria-pressed={type === 'annuity'}>Аннуитет</button><button type="button" className={type === 'differentiated' ? 'is-active' : ''} onClick={() => setType('differentiated')} aria-pressed={type === 'differentiated'}>Дифференцированный</button></div></fieldset>
          {type === 'annuity' && <div className="early-payment-field"><NumberField label="Досрочно каждый месяц" value={extra} onChange={setExtra} suffix="₽" min={0} step={1000} hint="Взнос добавляется к платежу с первого месяца и сокращает срок." /></div>}
        </section>

        <section className="calculator-result" aria-live="polite">
          <span className="section-kicker">Предварительный расчёт</span>
          {result.error ? <ErrorText>{result.error}</ErrorText> : active && result.calculation && <>
            <div className="main-result"><span>{result.early ? 'Первый месяц с досрочным взносом' : type === 'annuity' ? 'Ежемесячный платёж' : 'Первый платёж'}</span><strong>{formatMoney(active.firstPayment)}</strong>{type === 'differentiated' && <small>Последний: {formatMoney(active.lastPayment)}</small>}{result.early && <small>В том числе досрочно: {formatMoney(extra)} в первый месяц</small>}</div>
            <div className="result-pair"><div><span>Переплата</span><strong>{formatMoney(active.overpayment)}</strong></div><div><span>Всего выплат</span><strong>{formatMoney(active.total)}</strong></div></div>
            {result.early && <div className="early-benefit"><ArrowDownRight size={20} /><div><strong>Срок короче на {formatMonths(result.early.monthsSaved)}</strong><span>Сценарная экономия на процентах: {formatMoney(result.early.savedInterest)}</span></div></div>}
          </>}
          <CalculationNotice>Расчёт не включает неизвестные комиссии и не является расчётом ПСК, одобрением или предложением банка.</CalculationNotice>
        </section>
      </div>

      {!result.error && result.calculation && <CreditBalanceChart rows={result.calculation.rows} earlyRows={result.early?.rows} />}

      {!result.error && <section className="rate-scenarios"><div className="chart-heading"><div><Gauge size={20} /><strong>Проверка чувствительности к ставке</strong><span>Одинаковые сумма и срок, аннуитет, без досрочных взносов.</span></div></div><div className="scenario-grid">{scenarios.map((scenario, index) => <button type="button" key={`${scenario.rate}-${index}`} onClick={() => setRate(scenario.rate)} className={index === 1 ? 'is-current' : ''}><span>{index === 0 ? 'Ставка ниже' : index === 1 ? 'Текущий сценарий' : 'Ставка выше'}</span><strong>{scenario.calculation ? formatMoney(scenario.calculation.firstPayment) : '—'} / мес.</strong><small>{String(scenario.rate).replace('.', ',')}% · переплата {scenario.calculation ? formatMoney(scenario.calculation.overpayment) : '—'}</small></button>)}</div></section>}

      {!result.error && active && <details className="schedule-details advanced-schedule"><summary>Показать полный график · {formatMonths(active.rows.length)}</summary><div className="schedule-table-wrap"><table><thead><tr><th>Мес.</th><th>Платёж</th><th>Проценты</th>{result.early && <th>Досрочно</th>}<th>Остаток</th></tr></thead><tbody>{active.rows.map((row) => <tr key={row.month}><td>{row.month}</td><td>{formatMoney(row.payment)}</td><td>{formatMoney(row.interest)}</td>{result.early && <td>{formatMoney(row.extraPayment ?? 0)}</td>}<td>{formatMoney(row.balance)}</td></tr>)}</tbody></table></div></details>}
    </div>
  )
}
