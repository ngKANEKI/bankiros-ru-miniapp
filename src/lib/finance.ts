import type { CreditCalculation, CreditCalculationRow, DepositCalculation, DepositCalculationRow, EarlyRepaymentCalculation } from '@/types/demo'

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100

function annuityPayment(principal: number, annualRate: number, months: number) {
  const monthlyRate = annualRate / 100 / 12
  if (monthlyRate === 0) return principal / months
  const factor = (1 + monthlyRate) ** months
  return principal * (monthlyRate * factor) / (factor - 1)
}

export function calculateCredit(
  principal: number,
  annualRate: number,
  months: number,
  type: 'annuity' | 'differentiated',
): CreditCalculation {
  if (!Number.isFinite(principal) || principal <= 0) throw new Error('Введите сумму больше нуля')
  if (!Number.isFinite(annualRate) || annualRate < 0) throw new Error('Ставка не может быть отрицательной')
  if (!Number.isInteger(months) || months < 1 || months > 600) throw new Error('Срок должен быть от 1 до 600 месяцев')

  const monthlyRate = annualRate / 100 / 12
  const scheduledAnnuity = annuityPayment(principal, annualRate, months)
  let balance = principal
  let total = 0
  const rows: CreditCalculationRow[] = []

  for (let month = 1; month <= months; month += 1) {
    const interest = balance * monthlyRate
    const basePrincipal = type === 'annuity' ? scheduledAnnuity - interest : principal / months
    const principalPart = month === months ? balance : Math.min(balance, Math.max(0, basePrincipal))
    const payment = principalPart + interest
    balance = Math.max(0, balance - principalPart)
    total += payment
    rows.push({ month, payment: round2(payment), principal: round2(principalPart), interest: round2(interest), balance: round2(balance) })
  }

  return {
    rows,
    firstPayment: rows[0]?.payment ?? 0,
    lastPayment: rows.at(-1)?.payment ?? 0,
    total: round2(total),
    overpayment: round2(total - principal),
  }
}

export function calculateEarlyRepayment(
  principal: number,
  annualRate: number,
  months: number,
  extraMonthly: number,
): EarlyRepaymentCalculation {
  if (!Number.isFinite(extraMonthly) || extraMonthly < 0) throw new Error('Досрочный взнос не может быть отрицательным')
  const base = calculateCredit(principal, annualRate, months, 'annuity')
  if (extraMonthly === 0) return { ...base, savedInterest: 0, monthsSaved: 0, extraPaid: 0 }

  const monthlyRate = annualRate / 100 / 12
  const scheduledAnnuity = annuityPayment(principal, annualRate, months)
  let balance = principal
  let total = 0
  let extraPaid = 0
  let month = 0
  const rows: CreditCalculationRow[] = []

  while (balance > 0.005 && month < months) {
    month += 1
    const interest = balance * monthlyRate
    const scheduled = Math.min(scheduledAnnuity, balance + interest)
    const extra = Math.min(extraMonthly, Math.max(0, balance + interest - scheduled))
    const payment = scheduled + extra
    const principalPart = Math.max(0, payment - interest)
    balance = Math.max(0, balance - principalPart)
    total += payment
    extraPaid += extra
    rows.push({ month, payment: round2(payment), principal: round2(principalPart), interest: round2(interest), balance: round2(balance), extraPayment: round2(extra) })
  }

  const overpayment = round2(total - principal)
  return {
    rows,
    firstPayment: rows[0]?.payment ?? 0,
    lastPayment: rows.at(-1)?.payment ?? 0,
    total: round2(total),
    overpayment,
    savedInterest: round2(Math.max(0, base.overpayment - overpayment)),
    monthsSaved: Math.max(0, base.rows.length - rows.length),
    extraPaid: round2(extraPaid),
  }
}

export function calculateRefinance(
  currentBalance: number,
  currentRate: number,
  remainingMonths: number,
  newRate: number,
  newMonths: number,
  costs: number,
) {
  if (!Number.isFinite(costs) || costs < 0) throw new Error('Расходы на рефинансирование не могут быть отрицательными')
  const current = calculateCredit(currentBalance, currentRate, remainingMonths, 'annuity')
  const replacement = calculateCredit(currentBalance, newRate, newMonths, 'annuity')
  return {
    current,
    replacement,
    monthlyDifference: round2(current.firstPayment - replacement.firstPayment),
    lifetimeDifference: round2(current.total - replacement.total - costs),
    newTotalWithCosts: round2(replacement.total + costs),
  }
}

export function calculateDeposit(
  initial: number,
  annualRate: number,
  months: number,
  monthlyContribution: number,
  capitalization: boolean,
): DepositCalculation {
  if (![initial, monthlyContribution, annualRate].every(Number.isFinite) || initial < 0 || monthlyContribution < 0 || annualRate < 0) throw new Error('Введите конечные неотрицательные значения')
  if (!Number.isInteger(months) || months < 1 || months > 120) throw new Error('Срок должен быть от 1 до 120 месяцев')

  let balance = initial
  let paidInterest = 0
  const monthlyRate = annualRate / 100 / 12
  const rows: DepositCalculationRow[] = []

  for (let month = 1; month <= months; month += 1) {
    const periodInterest = balance * monthlyRate
    if (capitalization) balance += periodInterest
    else paidInterest += periodInterest
    balance += monthlyContribution
    const contributed = initial + monthlyContribution * month
    rows.push({
      month,
      contributed: round2(contributed),
      value: round2(balance + (capitalization ? 0 : paidInterest)),
      interest: round2(capitalization ? balance - contributed : paidInterest),
    })
  }

  const contributions = initial + monthlyContribution * months
  const interest = capitalization ? balance - contributions : paidInterest
  return {
    finalAmount: round2(balance + (capitalization ? 0 : paidInterest)),
    contributions: round2(contributions),
    interest: round2(interest),
    rows,
  }
}

export function calculateSimpleLoan(amount: number, days: number, dailyRate: number) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Введите сумму больше нуля')
  if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('Срок должен быть от 1 до 365 дней')
  if (!Number.isFinite(dailyRate) || dailyRate < 0) throw new Error('Ставка не может быть отрицательной')
  const interest = amount * (dailyRate / 100) * days
  return { interest: round2(interest), total: round2(amount + interest) }
}

export function convertCurrency(amount: number, from: string, to: string, rates: Record<string, number>) {
  if (amount < 0 || !Number.isFinite(amount)) throw new Error('Введите корректную сумму')
  if (!Number.isFinite(rates[from]) || !Number.isFinite(rates[to]) || rates[from] <= 0 || rates[to] <= 0) throw new Error('Курс для валюты не задан')
  return round2((amount * rates[from]) / rates[to])
}

export const formatMoney = (value: number, maximumFractionDigits = 2) =>
  `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits, minimumFractionDigits: 0 }).format(value)} ₽`

export const formatNumber = (value: number) => new Intl.NumberFormat('ru-RU').format(value)

export const formatDecimal = (value: number, maximumFractionDigits = 2, minimumFractionDigits = 0) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits, minimumFractionDigits }).format(value)

export function formatMonths(months: number) {
  const mod10 = months % 10
  const mod100 = months % 100
  if (mod10 === 1 && mod100 !== 11) return `${months} месяц`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${months} месяца`
  return `${months} месяцев`
}
