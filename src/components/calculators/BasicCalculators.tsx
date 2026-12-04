import { useMemo, useState } from 'react'
import { ArrowLeftRight, BadgeRussianRuble, CalendarRange, Check, House } from 'lucide-react'
import { CreditBalanceChart } from '@/components/LazyCharts'
import { CalculationNotice, ErrorText, NumberField } from '@/components/fields'
import { currencyRates, currencyRatesLabel } from '@/data/demo'
import { calculateCredit, calculateSimpleLoan, convertCurrency, formatDecimal, formatMoney } from '@/lib/finance'
import type { Offer } from '@/types/demo'

export function MortgageCalculator({ sourceOffer }: { sourceOffer?: Offer | null }) {
  const [price, setPrice] = useState(6000000)
  const [downPayment, setDownPayment] = useState(1500000)
  const [rate, setRate] = useState(sourceOffer?.calculationRate ?? 20)
  const [months, setMonths] = useState(240)
  const principal = Math.max(0, price - downPayment)
  const result = useMemo(() => {
    try {
      if (!Number.isFinite(price) || !Number.isFinite(downPayment) || downPayment < 0) throw new Error('Проверьте стоимость и первоначальный взнос')
      if (downPayment >= price) throw new Error('Первоначальный взнос должен быть меньше стоимости объекта')
      return { calculation: calculateCredit(principal, rate, months, 'annuity'), error: '' }
    } catch (error) { return { calculation: null, error: error instanceof Error ? error.message : 'Проверьте вводные данные' } }
  }, [principal, downPayment, price, rate, months])

  return (
    <div className="advanced-calculator">
      <div className="calculator-layout">
        <section className="calculator-form">
          <div className="calculator-form-title"><House size={22} /><div><h2>Ипотечный калькулятор</h2><p>Стоимость объекта, взнос, кредит и график</p></div></div>
          {sourceOffer && <div className="source-offer">Сценарные параметры: <strong>{sourceOffer.name}</strong></div>}
          <NumberField label="Стоимость недвижимости" value={price} onChange={setPrice} suffix="₽" min={1} step={100000} />
          <NumberField label="Первоначальный взнос" value={downPayment} onChange={setDownPayment} suffix="₽" step={100000} />
          <NumberField label="Ставка" value={rate} onChange={setRate} suffix="% годовых" step={0.1} />
          <NumberField label="Срок" value={months} onChange={setMonths} suffix="месяцев" min={1} max={360} />
          <div className="derived-value"><span>Сумма кредита</span><strong>{formatMoney(principal, 0)}</strong></div>
          <div className="derived-value"><span>Доля взноса</span><strong>{price > 0 ? `${(downPayment / price * 100).toFixed(1).replace('.', ',')}%` : '—'}</strong></div>
        </section>
        <section className="calculator-result" aria-live="polite">
          <span className="section-kicker">Предварительный расчёт</span>
          {result.error ? <ErrorText>{result.error}</ErrorText> : result.calculation && <><div className="main-result"><span>Ежемесячный платёж</span><strong>{formatMoney(result.calculation.firstPayment)}</strong></div><div className="result-pair"><div><span>Переплата</span><strong>{formatMoney(result.calculation.overpayment)}</strong></div><div><span>Взнос и все платежи</span><strong>{formatMoney(downPayment + result.calculation.total)}</strong></div></div></>}
          <CalculationNotice>Оценка, страхование, государственные пошлины и дополнительные расходы не включены. Это не ипотечное одобрение.</CalculationNotice>
        </section>
      </div>
      {result.calculation && <CreditBalanceChart rows={result.calculation.rows} />}
    </div>
  )
}

export function LoanCalculator() {
  const [amount, setAmount] = useState(30000)
  const [days, setDays] = useState(14)
  const [dailyRate, setDailyRate] = useState(0.8)
  const result = useMemo(() => {
    try { return { calculation: calculateSimpleLoan(amount, days, dailyRate), error: '' } }
    catch (error) { return { calculation: null, error: error instanceof Error ? error.message : 'Проверьте вводные данные' } }
  }, [amount, days, dailyRate])
  return (
    <div className="calculator-layout">
      <section className="calculator-form"><div className="calculator-form-title"><CalendarRange size={22} /><div><h2>Калькулятор займа</h2><p>Сценарная модель простого начисления</p></div></div><NumberField label="Сумма" value={amount} onChange={setAmount} suffix="₽" min={1} step={1000} /><NumberField label="Срок" value={days} onChange={setDays} suffix="дней" min={1} max={365} /><NumberField label="Ставка" value={dailyRate} onChange={setDailyRate} suffix="% в день" step={0.1} /></section>
      <section className="calculator-result" aria-live="polite"><span className="section-kicker">Сценарный результат</span>{result.error ? <ErrorText>{result.error}</ErrorText> : result.calculation && <><div className="main-result"><span>Сумма к возврату</span><strong>{formatMoney(result.calculation.total)}</strong></div><div className="result-pair"><div><span>Проценты</span><strong>{formatMoney(result.calculation.interest)}</strong></div><div><span>Схема</span><strong>сумма × ставка × дни</strong></div></div></>}<CalculationNotice>Формула не универсальна и не включает комиссии, просрочку или условия конкретного договора. Реальную ПСК смотрите в документах кредитора.</CalculationNotice></section>
    </div>
  )
}

export function CurrencyCalculator() {
  const [amount, setAmount] = useState(100)
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('RUB')
  const result = useMemo(() => {
    try { return { value: convertCurrency(amount, from, to, currencyRates), error: '' } }
    catch (error) { return { value: 0, error: error instanceof Error ? error.message : 'Проверьте вводные данные' } }
  }, [amount, from, to])
  const swap = () => { setFrom(to); setTo(from) }
  return (
    <div className="calculator-layout">
      <section className="calculator-form"><div className="calculator-form-title"><BadgeRussianRuble size={22} /><div><h2>Конвертер валют</h2><p>Официальные курсы ЦБ РФ на 03.12.2026</p></div></div><NumberField label="Сумма" value={amount} onChange={setAmount} suffix={from} step={10} /><div className="currency-fields"><label>Из<select value={from} onChange={(event) => setFrom(event.target.value)}>{Object.keys(currencyRates).map((currency) => <option key={currency}>{currency}</option>)}</select></label><button className="icon-button" type="button" onClick={swap} aria-label="Поменять валюты местами"><ArrowLeftRight size={20} /></button><label>В<select value={to} onChange={(event) => setTo(event.target.value)}>{Object.keys(currencyRates).map((currency) => <option key={currency}>{currency}</option>)}</select></label></div></section>
      <section className="calculator-result" aria-live="polite"><span className="section-kicker">Курс ЦБ РФ · 03.12.2026</span>{result.error ? <ErrorText>{result.error}</ErrorText> : <><div className="main-result"><span>{formatDecimal(amount)} {from} равно</span><strong>{formatDecimal(result.value, 2, 2)} {to}</strong></div><div className="rate-source"><Check size={17} /><span>USD 83,0426 · EUR 90,5746 · CNY 12,4308</span></div></>}<CalculationNotice>{currencyRatesLabel}. Справочный расчёт: банк или платёжный сервис может применять собственный курс и комиссии. <a href="https://www.cbr.ru/scripts/XML_daily.asp?date_req=03/12/2026" target="_blank" rel="noreferrer">Источник ЦБ РФ</a>.</CalculationNotice></section>
    </div>
  )
}
