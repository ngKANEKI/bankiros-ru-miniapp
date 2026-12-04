import { describe, expect, it } from 'vitest'
import { calculateCredit, calculateDeposit, calculateEarlyRepayment, calculateRefinance, calculateSimpleLoan, convertCurrency, formatMonths } from '@/lib/finance'

const rates = { RUB: 1, USD: 80, EUR: 92 }

describe('calculateCredit', () => {
  it('handles a zero-rate annuity without interest', () => {
    const result = calculateCredit(1200, 0, 12, 'annuity')
    expect(result.firstPayment).toBe(100)
    expect(result.lastPayment).toBe(100)
    expect(result.total).toBe(1200)
    expect(result.overpayment).toBe(0)
    expect(result.rows.at(-1)?.balance).toBe(0)
  })

  it('calculates a standard annuity and closes the balance', () => {
    const result = calculateCredit(100000, 12, 12, 'annuity')
    expect(result.firstPayment).toBeCloseTo(8884.88, 2)
    expect(result.rows).toHaveLength(12)
    expect(result.rows.at(-1)?.balance).toBe(0)
    expect(result.total).toBeCloseTo(100000 + result.overpayment, 2)
  })

  it('reduces differentiated payments over time', () => {
    const result = calculateCredit(1200, 12, 12, 'differentiated')
    expect(result.firstPayment).toBe(112)
    expect(result.lastPayment).toBe(101)
    expect(result.total).toBe(1278)
    expect(result.rows.at(-1)?.balance).toBe(0)
  })

  it('rejects invalid input', () => {
    expect(() => calculateCredit(0, 10, 12, 'annuity')).toThrow()
    expect(() => calculateCredit(1000, -1, 12, 'annuity')).toThrow()
    expect(() => calculateCredit(1000, 10, 1.5, 'annuity')).toThrow()
  })
})

describe('calculateDeposit', () => {
  it('capitalizes interest monthly', () => {
    const result = calculateDeposit(100000, 12, 12, 0, true)
    expect(result.finalAmount).toBeCloseTo(112682.5, 2)
    expect(result.interest).toBeCloseTo(12682.5, 2)
  })

  it('tracks paid-out interest separately without losing it from the result', () => {
    const result = calculateDeposit(100000, 12, 12, 0, false)
    expect(result.finalAmount).toBe(112000)
    expect(result.contributions).toBe(100000)
    expect(result.interest).toBe(12000)
  })

  it('adds each contribution at month end', () => {
    const result = calculateDeposit(0, 12, 12, 1000, true)
    expect(result.contributions).toBe(12000)
    expect(result.interest).toBeGreaterThan(0)
    expect(result.finalAmount).toBeCloseTo(result.contributions + result.interest, 2)
  })

  it('rejects non-finite values', () => {
    expect(() => calculateDeposit(Number.NaN, 12, 12, 0, true)).toThrow()
  })
})

describe('loan and currency educational models', () => {
  it('calculates simple daily interest transparently', () => {
    expect(calculateSimpleLoan(10000, 10, 0.8)).toEqual({ interest: 800, total: 10800 })
  })

  it('converts in both directions using explicit demo rates', () => {
    expect(convertCurrency(100, 'USD', 'RUB', rates)).toBe(8000)
    expect(convertCurrency(8000, 'RUB', 'USD', rates)).toBe(100)
    expect(convertCurrency(100, 'USD', 'EUR', rates)).toBeCloseTo(86.96, 2)
  })

  it('rejects unsupported and invalid inputs', () => {
    expect(() => calculateSimpleLoan(-1, 10, 0.8)).toThrow()
    expect(() => convertCurrency(100, 'GBP', 'RUB', rates)).toThrow()
    expect(() => convertCurrency(100, 'USD', 'RUB', { ...rates, RUB: 0 })).toThrow()
  })
})

describe('advanced planning models', () => {
  it('reduces the term and interest with monthly early repayment', () => {
    const base = calculateCredit(100000, 18, 24, 'annuity')
    const result = calculateEarlyRepayment(100000, 18, 24, 2000)
    expect(result.rows.length).toBeLessThan(base.rows.length)
    expect(result.savedInterest).toBeGreaterThan(0)
    expect(result.rows.at(-1)?.balance).toBe(0)
    expect(result.extraPaid).toBeGreaterThan(0)
  })

  it('returns the base schedule when early repayment is zero', () => {
    const result = calculateEarlyRepayment(1200, 0, 12, 0)
    expect(result.total).toBe(1200)
    expect(result.savedInterest).toBe(0)
    expect(result.monthsSaved).toBe(0)
  })

  it('shows both monthly and lifetime effects of refinancing including costs', () => {
    const result = calculateRefinance(500000, 24, 36, 18, 36, 10000)
    expect(result.monthlyDifference).toBeGreaterThan(0)
    expect(result.newTotalWithCosts).toBe(result.replacement.total + 10000)
    expect(result.lifetimeDifference).toBeCloseTo(result.current.total - result.newTotalWithCosts, 2)
  })

  it('exposes deposit points for a data-driven growth chart', () => {
    const result = calculateDeposit(100000, 12, 12, 1000, true)
    expect(result.rows).toHaveLength(12)
    expect(result.rows[0]?.contributed).toBe(101000)
    expect(result.rows.at(-1)?.value).toBe(result.finalAmount)
  })
})

describe('Russian month formatting', () => {
  it('handles singular, paucal and teen forms', () => {
    expect(formatMonths(1)).toBe('1 месяц')
    expect(formatMonths(2)).toBe('2 месяца')
    expect(formatMonths(11)).toBe('11 месяцев')
    expect(formatMonths(21)).toBe('21 месяц')
  })
})
