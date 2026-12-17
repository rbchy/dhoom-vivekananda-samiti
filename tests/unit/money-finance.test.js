// Money formatting and account heads (src/lib/money.js, src/lib/finance.js)
import { describe, it, expect } from 'vitest'
import { formatMoney, monthLabel, monthStart, methodLabel } from '../../src/lib/money'
import { categoryLabel, headLabel, headsFromRows, slugify, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../src/lib/finance'

describe('formatMoney', () => {
  it('Taka uses Bangladeshi grouping (lakh) and the ৳ sign', () => {
    expect(formatMoney(150000)).toBe('৳1,50,000')
    expect(formatMoney(12550.5)).toBe('৳12,550.5')
    expect(formatMoney(null)).toBe('৳0')
  })
  it('dollars use the currency format', () => {
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50')
  })
})

describe('months', () => {
  it('first day of the month and its name', () => {
    expect(monthStart(new Date(2026, 11, 17))).toBe('2026-12-01')
    expect(monthLabel('2026-12-01')).toBe('December 2026')
    expect(monthLabel('')).toBe('')
  })
})

describe('account heads', () => {
  it('built-in heads are used until the table has rows', () => {
    const heads = headsFromRows([])
    expect(heads.length).toBe(INCOME_CATEGORIES.length + EXPENSE_CATEGORIES.length)
    expect(heads.every(h => h.builtin)).toBe(true)
  })
  it('a head from the table shows both names', () => {
    const heads = headsFromRows([{ id: 1, head_type: 'income', code: 'puja_box', name_en: 'Puja box', name_bn: 'প্রণামী বাক্স' }])
    expect(headLabel(heads, 'income', 'puja_box')).toBe('Puja box — প্রণামী বাক্স')
  })
  it('an unknown code falls back to the code itself', () => {
    expect(categoryLabel('no_such_code')).toBe('no_such_code')
    expect(methodLabel('no_such_method')).toBe('no_such_method')
  })
  it('category codes are unique within income, and within expenses', () => {
    for (const list of [INCOME_CATEGORIES, EXPENSE_CATEGORIES]) {
      const codes = list.map(c => c.code)
      expect(new Set(codes).size).toBe(codes.length)
    }
  })
  it('slugify makes a safe code', () => {
    expect(slugify('Puja Box (Main Temple)!')).toBe('puja_box_main_temple')
  })
})
