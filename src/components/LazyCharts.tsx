import { lazy, Suspense, type ReactNode } from 'react'
import type { CreditCalculationRow, DepositCalculationRow } from '@/types/demo'

const CreditBalance = lazy(() => import('@/components/charts').then((module) => ({ default: module.CreditBalanceChart })))
const DepositGrowth = lazy(() => import('@/components/charts').then((module) => ({ default: module.DepositGrowthChart })))
const Cashflow = lazy(() => import('@/components/charts').then((module) => ({ default: module.CashflowChart })))
const RefinanceCompare = lazy(() => import('@/components/charts').then((module) => ({ default: module.RefinanceCompareChart })))
const ComparisonCost = lazy(() => import('@/components/charts').then((module) => ({ default: module.ComparisonCostChart })))

function LoadableChart({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="chart-block chart-loading" role="status">Строим график по введённым данным…</div>}>{children}</Suspense>
}

export function CreditBalanceChart({ rows, earlyRows }: { rows: CreditCalculationRow[]; earlyRows?: CreditCalculationRow[] }) {
  return <LoadableChart><CreditBalance rows={rows} earlyRows={earlyRows} /></LoadableChart>
}

export function DepositGrowthChart({ rows }: { rows: DepositCalculationRow[] }) {
  return <LoadableChart><DepositGrowth rows={rows} /></LoadableChart>
}

export function CashflowChart({ expenses, debtPayments, free }: { expenses: number; debtPayments: number; free: number }) {
  return <LoadableChart><Cashflow expenses={expenses} debtPayments={debtPayments} free={free} /></LoadableChart>
}

export function RefinanceCompareChart({ currentTotal, newTotal }: { currentTotal: number; newTotal: number }) {
  return <LoadableChart><RefinanceCompare currentTotal={currentTotal} newTotal={newTotal} /></LoadableChart>
}

export function ComparisonCostChart({ items }: { items: { name: string; payment: number; overpayment: number }[] }) {
  return <LoadableChart><ComparisonCost items={items} /></LoadableChart>
}
