import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMoney } from '@/lib/finance'
import type { CreditCalculationRow, DepositCalculationRow } from '@/types/demo'

const compactMoney = (value: number) => `${new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 }).format(value)} ₽`
const compactAxisMoney = (value: number) => new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
const tooltipStyle = { background: 'var(--surface-raised)', border: '1px solid var(--line)', borderRadius: '10px', color: 'var(--app-text)', fontSize: '12px', boxShadow: 'var(--shadow)' }

export function CreditBalanceChart({ rows, earlyRows }: { rows: CreditCalculationRow[]; earlyRows?: CreditCalculationRow[] }) {
  const step = Math.max(1, Math.ceil(rows.length / 24))
  const earlyFinalMonth = earlyRows?.at(-1)?.month
  const sampled = rows.filter((row, index) => index % step === 0 || index === rows.length - 1 || row.month === earlyFinalMonth)
  const data = sampled.map((row) => {
    const early = earlyRows?.find((item) => item.month === row.month)
    return { month: row.month, balance: row.balance, earlyBalance: earlyRows ? (early?.balance ?? 0) : undefined }
  })
  return (
    <div className="chart-block" role="img" aria-label="График уменьшения остатка долга по месяцам">
      <div className="chart-heading"><div><strong>Остаток долга</strong><span>{earlyRows ? 'Обычный график и досрочное погашение' : 'По выбранному графику платежей'}</span></div>{earlyRows && <div className="chart-legend"><span>Базовый</span><span>Досрочный</span></div>}</div>
      <div className="chart-canvas">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 12, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={30} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} tickFormatter={(value) => `${value} мес.`} />
            <YAxis width={60} tickLine={false} axisLine={false} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} tickFormatter={compactAxisMoney} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatMoney(Number(value))} labelFormatter={(label) => `Месяц ${label}`} />
            <Area type="monotone" dataKey="balance" name="Базовый остаток" stroke="var(--chart-primary)" fill="var(--chart-primary)" fillOpacity={0.12} strokeWidth={2.2} isAnimationActive={false} />
            {earlyRows && <Line type="monotone" dataKey="earlyBalance" name="С досрочными взносами" stroke="var(--chart-secondary)" strokeWidth={2.2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function DepositGrowthChart({ rows }: { rows: DepositCalculationRow[] }) {
  const step = Math.max(1, Math.ceil(rows.length / 24))
  const data = rows.filter((_, index) => index % step === 0 || index === rows.length - 1)
  return (
    <div className="chart-block" role="img" aria-label="График роста накоплений и внесённых средств">
      <div className="chart-heading"><div><strong>Динамика накоплений</strong><span>Сумма с процентами и внесённый капитал</span></div><div className="chart-legend"><span>С процентами</span><span>Внесено</span></div></div>
      <div className="chart-canvas">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={30} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} tickFormatter={(value) => `${value} мес.`} />
            <YAxis width={60} tickLine={false} axisLine={false} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} tickFormatter={compactAxisMoney} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatMoney(Number(value))} labelFormatter={(label) => `Месяц ${label}`} />
            <Area type="monotone" dataKey="value" name="С процентами" stroke="var(--chart-primary)" fill="var(--chart-primary)" fillOpacity={0.13} strokeWidth={2.2} isAnimationActive={false} />
            <Line type="monotone" dataKey="contributed" name="Внесено" stroke="var(--chart-secondary)" strokeWidth={2} dot={false} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function CashflowChart({ expenses, debtPayments, free }: { expenses: number; debtPayments: number; free: number }) {
  const data = [
    { name: 'Обязательные расходы', value: Math.max(0, expenses), color: 'var(--chart-secondary)' },
    { name: 'Текущие платежи по долгам', value: Math.max(0, debtPayments), color: 'var(--chart-tertiary)' },
    { name: 'Свободный остаток', value: Math.max(0, free), color: 'var(--chart-primary)' },
  ].filter((item) => item.value > 0)
  if (!data.length) return <div className="chart-empty">Введите доход и расходы, чтобы построить структуру бюджета.</div>
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <div className="cashflow-chart" role="img" aria-label="Структура введённого ежемесячного бюджета">
      <div className="cashflow-donut">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart><Pie data={data} dataKey="value" innerRadius="68%" outerRadius="92%" paddingAngle={2} stroke="none" isAnimationActive={false}>{data.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip contentStyle={tooltipStyle} formatter={(value) => formatMoney(Number(value))} /></PieChart>
        </ResponsiveContainer>
        <div><span>Учтено</span><strong>{compactMoney(total)}</strong></div>
      </div>
      <div className="cashflow-legend">{data.map((item) => <div key={item.name}><i style={{ background: item.color }} /><span>{item.name}</span><strong>{formatMoney(item.value, 0)}</strong></div>)}</div>
    </div>
  )
}

export function RefinanceCompareChart({ currentTotal, newTotal }: { currentTotal: number; newTotal: number }) {
  const data = [{ name: 'Текущий', value: currentTotal }, { name: 'Новый + расходы', value: newTotal }]
  return (
    <div className="chart-block compact-chart" role="img" aria-label="Сравнение будущих выплат по текущему и новому кредиту">
      <div className="chart-heading"><div><strong>Будущие выплаты</strong><span>Включая указанные расходы на новый сценарий</span></div></div>
      <div className="chart-canvas small">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} />
            <YAxis width={60} tickLine={false} axisLine={false} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} tickFormatter={compactAxisMoney} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatMoney(Number(value))} cursor={{ fill: 'var(--surface-muted)' }} />
            <Bar dataKey="value" name="Выплаты" radius={[5, 5, 0, 0]} isAnimationActive={false}>{data.map((item, index) => <Cell key={item.name} fill={index === 0 ? 'var(--chart-secondary)' : 'var(--chart-primary)'} />)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function ComparisonCostChart({ items }: { items: { name: string; payment: number; overpayment: number }[] }) {
  return (
    <div className="chart-block comparison-chart" role="img" aria-label="Сравнение сценарного платежа и переплаты выбранных кредитов">
      <div className="chart-heading"><div><strong>Одинаковые вводные — разная стоимость</strong><span>Сценарный аннуитетный расчёт для сопоставимых кредитов</span></div></div>
      <div className="chart-canvas small">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={items} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} />
            <YAxis width={60} tickLine={false} axisLine={false} tick={{ fill: 'var(--chart-muted)', fontSize: 12 }} tickFormatter={compactAxisMoney} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatMoney(Number(value))} cursor={{ fill: 'var(--surface-muted)' }} />
            <Bar dataKey="payment" name="Платёж в месяц" fill="var(--chart-primary)" radius={[5, 5, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="overpayment" name="Переплата" fill="var(--chart-tertiary)" radius={[5, 5, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
