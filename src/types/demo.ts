export type CategoryId =
  | 'credits'
  | 'loans'
  | 'credit-cards'
  | 'debit-cards'
  | 'deposits'
  | 'mortgage'
  | 'business'
  | 'rko'
  | 'crypto-cards'

export type ViewId = 'home' | 'planner' | 'catalog' | 'services' | 'saved' | 'journal' | 'news' | 'banks' | 'trust' | 'support' | 'profile'
export type CalculatorId = 'credit' | 'mortgage' | 'deposit' | 'refinance' | 'loan' | 'currency'
export type ThemeMode = 'system' | 'light' | 'dark'

export interface Category {
  id: CategoryId
  name: string
  shortName: string
  description: string
  icon: string
  accent: string
}

export interface Organization {
  id: string
  name: string
  initials: string
  description: string
  color: string
  websiteUrl: string
}

export interface Metric {
  label: string
  value: string
}

export interface Offer {
  id: string
  category: CategoryId
  organizationId: string
  name: string
  tagline: string
  sourceUrl: string
  sourceLabel: string
  checkedAt: string
  online: boolean
  featured?: boolean
  cardFace?: { number: string; holder: string; expiry: string }
  amountMin?: number
  amountMax?: number
  termMinMonths?: number
  termMaxMonths?: number
  sortRate?: number
  metrics: Metric[]
  features: string[]
  requirements: string[]
  details: Metric[]
  calculator?: 'credit' | 'mortgage' | 'deposit' | 'loan'
  calculationRate?: number
}

export interface Article {
  id: string
  category: string
  title: string
  excerpt: string
  readTime: string
  intro: string
  sections: { heading: string; text: string }[]
  author?: string
  updated?: string
  keyPoints?: string[]
  accent?: 'mint' | 'sage' | 'lavender' | 'peach'
}

export interface SelectionHistoryItem {
  id: string
  category: CategoryId
  amount: number
  termMonths: number
  priority: 'payment' | 'overpayment' | 'rate'
  createdAt: string
}

export interface FinancialPlan {
  configured: boolean
  income: number
  expenses: number
  debtPayments: number
  paymentShare: number
  initialCapital: number
  monthlySaving: number
  goalAmount: number
  goalMonths: number
  savingRate: number
}

export type CatalogSort = 'recommended' | 'rate-low' | 'amount-max' | 'payment-low' | 'overpayment-low'

export interface CatalogFilters {
  category: 'all' | CategoryId
  search: string
  amount: number | null
  term: number | null
  onlineOnly: boolean
  sort: CatalogSort
}

export interface CreditCalculationRow {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
  extraPayment?: number
}

export interface CreditCalculation {
  rows: CreditCalculationRow[]
  firstPayment: number
  lastPayment: number
  total: number
  overpayment: number
}

export interface EarlyRepaymentCalculation extends CreditCalculation {
  savedInterest: number
  monthsSaved: number
  extraPaid: number
}

export interface DepositCalculationRow {
  month: number
  contributed: number
  value: number
  interest: number
}

export interface DepositCalculation {
  finalAmount: number
  contributions: number
  interest: number
  rows: DepositCalculationRow[]
}
