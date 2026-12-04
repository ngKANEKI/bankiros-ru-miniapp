import { useMemo } from 'react'
import { ArrowRight, CircleAlert, Download, RotateCcw, ShieldCheck, Target, WalletCards } from 'lucide-react'
import { CashflowChart, DepositGrowthChart } from '@/components/LazyCharts'
import { CalculationNotice, ErrorText, NumberField } from '@/components/fields'
import { defaultFinancialPlan } from '@/data/plan'
import { calculateDeposit, formatMoney, formatMonths } from '@/lib/finance'
import type { CalculatorId, FinancialPlan } from '@/types/demo'

interface PlannerProps {
  plan: FinancialPlan
  onChange: (plan: FinancialPlan) => void
  onNotify: (message: string) => void
  onCalculator: (calculator: CalculatorId) => void
}

export function Planner({ plan, onChange, onNotify, onCalculator }: PlannerProps) {
  function update<K extends keyof FinancialPlan>(key: K, value: FinancialPlan[K]) {
    onChange({ ...plan, [key]: value, configured: true })
  }

  const budgetValid = [plan.income, plan.expenses, plan.debtPayments, plan.paymentShare].every((value) => Number.isFinite(value) && value >= 0) && plan.income > 0 && plan.paymentShare <= 100
  const free = budgetValid ? plan.income - plan.expenses - plan.debtPayments : 0
  const currentDebtShare = budgetValid ? plan.debtPayments / plan.income * 100 : 0
  const paymentBudget = budgetValid ? Math.max(0, Math.min(free, plan.income * plan.paymentShare / 100 - plan.debtPayments)) : 0

  const goal = useMemo(() => {
    try {
      if (!Number.isFinite(plan.goalAmount) || plan.goalAmount <= 0) throw new Error('Введите цель больше нуля')
      const calculation = calculateDeposit(plan.initialCapital, plan.savingRate, plan.goalMonths, plan.monthlySaving, true)
      const reachedMonth = plan.initialCapital >= plan.goalAmount ? 0 : calculation.rows.find((row) => row.value >= plan.goalAmount)?.month ?? null
      return { calculation, reachedMonth, error: '' }
    } catch (error) {
      return { calculation: null, reachedMonth: null, error: error instanceof Error ? error.message : 'Проверьте параметры цели' }
    }
  }, [plan.initialCapital, plan.savingRate, plan.goalMonths, plan.monthlySaving, plan.goalAmount])

  const progress = goal.calculation ? Math.min(100, goal.calculation.finalAmount / Math.max(1, plan.goalAmount) * 100) : 0

  const downloadPlan = () => {
    if (!goal.calculation || !budgetValid) {
      onNotify('Сначала исправьте параметры плана')
      return
    }
    const lines = [
      'Личный финансовый план — Bankiros.ru · неофициальный концепт',
      'Сценарный расчёт. Не является рекомендацией или одобрением банка.',
      '',
      `Доход: ${formatMoney(plan.income, 0)}`,
      `Обязательные расходы: ${formatMoney(plan.expenses, 0)}`,
      `Текущие долговые платежи: ${formatMoney(plan.debtPayments, 0)}`,
      `Свободный остаток: ${formatMoney(free, 0)}`,
      `Сценарный ориентир на новый платёж: ${formatMoney(paymentBudget, 0)}`,
      '',
      `Цель: ${formatMoney(plan.goalAmount, 0)}`,
      `Прогноз через ${formatMonths(plan.goalMonths)}: ${formatMoney(goal.calculation.finalAmount)}`,
      `Внесено: ${formatMoney(goal.calculation.contributions)}`,
      `Сценарные проценты: ${formatMoney(goal.calculation.interest)}`,
      `Ставка в модели: ${String(plan.savingRate).replace('.', ',')}% годовых`,
      '',
      'Модель не учитывает налоги, изменение ставки, инфляцию и нерегулярные расходы.',
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'мой-финансовый-план.txt'
    anchor.click()
    URL.revokeObjectURL(url)
    onNotify('План скачан в текстовом файле')
  }

  return (
    <div className="page planner-page">
      <div className="page-title-row planner-title">
        <div><span className="section-kicker">Личная финансовая модель</span><h1>План без догадок</h1><p>Свяжите бюджет, долговую нагрузку и цель. Все показатели меняются от ваших вводных и сохраняются только в этом браузере.</p></div>
        <span className={`plan-mode-badge ${plan.configured ? 'is-personal' : ''}`}>{plan.configured ? 'Ваш локальный план' : 'Сценарный пример'}</span>
      </div>

      <section className="planner-budget-grid">
        <div className="planner-input-section">
          <div className="planner-section-heading"><WalletCards size={22} /><div><h2>Месячный бюджет</h2><p>Только агрегированные суммы, без реквизитов и документов.</p></div></div>
          <NumberField label="Устойчивый доход после налогов" value={plan.income} onChange={(value) => update('income', value)} suffix="₽ / мес." step={5000} min={0} />
          <NumberField label="Обязательные и бытовые расходы" value={plan.expenses} onChange={(value) => update('expenses', value)} suffix="₽ / мес." step={5000} min={0} />
          <NumberField label="Текущие платежи по кредитам" value={plan.debtPayments} onChange={(value) => update('debtPayments', value)} suffix="₽ / мес." step={1000} min={0} />
          <NumberField label="Ваш лимит на все долговые платежи" value={plan.paymentShare} onChange={(value) => update('paymentShare', value)} suffix="% дохода" step={1} min={0} max={100} hint="Вы задаёте границу сами. Это не норматив и не правило банка." />
          {!budgetValid && <ErrorText>Введите доход больше нуля и долю платежей от 0 до 100%.</ErrorText>}
        </div>

        <div className="planner-output-section">
          <span className="section-kicker">Структура месяца</span>
          <CashflowChart expenses={plan.expenses} debtPayments={plan.debtPayments} free={free} />
          <div className="planner-stat-grid">
            <div><span>Свободный остаток</span><strong className={free < 0 ? 'negative-value' : ''}>{formatMoney(free, 0)}</strong></div>
            <div><span>Текущие долги в доходе</span><strong>{currentDebtShare.toFixed(1).replace('.', ',')}%</strong></div>
            <div><span>Ориентир на новый платёж</span><strong>{formatMoney(paymentBudget, 0)}</strong></div>
          </div>
          {free < 0 && <div className="planner-warning"><CircleAlert size={18} /><p>Расходы и текущие долговые платежи превышают введённый доход на {formatMoney(Math.abs(free), 0)}. Новый платёж в таком сценарии не добавляется.</p></div>}
          <button className="button button-secondary button-full" type="button" onClick={() => update('monthlySaving', Math.max(0, free))}>Использовать свободный остаток для цели <ArrowRight size={18} /></button>
        </div>
      </section>

      <section className="goal-planner">
        <div className="planner-section-heading"><Target size={22} /><div><h2>Цель и накопления</h2><p>Прогноз с ежемесячной капитализацией и пополнением в конце месяца.</p></div></div>
        <div className="goal-form-grid">
          <NumberField label="Желаемая сумма" value={plan.goalAmount} onChange={(value) => update('goalAmount', value)} suffix="₽" step={50000} min={1} />
          <NumberField label="Уже накоплено" value={plan.initialCapital} onChange={(value) => update('initialCapital', value)} suffix="₽" step={10000} min={0} />
          <NumberField label="Пополнение каждый месяц" value={plan.monthlySaving} onChange={(value) => update('monthlySaving', value)} suffix="₽" step={1000} min={0} />
          <NumberField label="Срок цели" value={plan.goalMonths} onChange={(value) => update('goalMonths', value)} suffix="месяцев" step={1} min={1} max={120} />
          <NumberField label="Доходность в модели" value={plan.savingRate} onChange={(value) => update('savingRate', value)} suffix="% годовых" step={0.1} min={0} hint="Модель предполагает неизменную ставку на весь срок." />
        </div>

        {goal.error ? <ErrorText>{goal.error}</ErrorText> : goal.calculation && (
          <div className="goal-results">
            <div className="goal-result-copy">
              <span>Прогноз к концу срока</span>
              <strong>{formatMoney(goal.calculation.finalAmount)}</strong>
              <p>{goal.reachedMonth === 0 ? 'Начальная сумма уже покрывает цель.' : goal.reachedMonth ? `Цель достигнута в модели на ${goal.reachedMonth}-м месяце.` : `До цели не хватает ${formatMoney(Math.max(0, plan.goalAmount - goal.calculation.finalAmount))}.`}</p>
              <div className="goal-progress" aria-label={`Выполнение цели в модели: ${progress.toFixed(0)}%`}><i style={{ width: `${progress}%` }} /></div>
              <div className="goal-result-meta"><span>Внесено: <strong>{formatMoney(goal.calculation.contributions)}</strong></span><span>Проценты: <strong>{formatMoney(goal.calculation.interest)}</strong></span></div>
            </div>
            <DepositGrowthChart rows={goal.calculation.rows} />
          </div>
        )}
        <CalculationNotice>Прогноз не учитывает налоги, инфляцию, изменение ставки и пропущенные пополнения. Это математическая модель, а не гарантированный доход.</CalculationNotice>
      </section>

      <section className="planner-actions-panel">
        <div><ShieldCheck size={23} /><div><h2>План остаётся на вашем устройстве</h2><p>Никаких реквизитов, паспортных данных и отправки в банк. Скачанный файл содержит только введённые суммы и пояснения.</p></div></div>
        <div className="planner-action-buttons">
          <button className="button button-primary" type="button" onClick={downloadPlan}><Download size={18} /> Скачать план</button>
          <button className="button button-secondary" type="button" onClick={() => onCalculator('credit')}>Проверить кредитный платёж</button>
          <button className="button button-quiet" type="button" onClick={() => { onChange(defaultFinancialPlan); onNotify('Восстановлен исходный сценарий') }}><RotateCcw size={17} /> Вернуть пример</button>
        </div>
      </section>
    </div>
  )
}
