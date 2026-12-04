import type { FinancialPlan } from '@/types/demo'

export const defaultFinancialPlan: FinancialPlan = {
  configured: false,
  income: 120000,
  expenses: 65000,
  debtPayments: 12000,
  paymentShare: 35,
  initialCapital: 100000,
  monthlySaving: 15000,
  goalAmount: 500000,
  goalMonths: 24,
  savingRate: 10,
}
