// Form checks used by every form on the site and in the admin panel (src/lib/validation.js)
import { describe, it, expect } from 'vitest'
import { checkAmount, checkEmail, checkOptionalEmail, checkPhone, checkText, checkTransactionRef, checkUrl, cleanErrors, isHttpUrl } from '../../src/lib/validation'

describe('phone numbers', () => {
  it('accepts Bangladeshi and international numbers', () => {
    for (const ok of ['01712345678', '01712-345678', '+880 1712 345678', '+1 (267) 342-5565']) expect(checkPhone(ok), ok).toBe('')
  })
  it('refuses letters, too few or too many digits', () => {
    expect(checkPhone('0171abc')).toMatch(/only digits/)
    expect(checkPhone('12345')).toMatch(/7 to 15/)
    expect(checkPhone('1234567890123456')).toMatch(/7 to 15/)
  })
  it('is optional unless required', () => {
    expect(checkPhone('')).toBe('')
    expect(checkPhone('  ', { required: true })).toMatch(/required/)
  })
})

describe('e-mail', () => {
  it('accepts a normal address and refuses broken ones', () => {
    expect(checkEmail('name@example.com')).toBe('')
    for (const bad of ['name@', 'name@example', 'name example.com', '@example.com']) expect(checkEmail(bad), bad).not.toBe('')
  })
  it('required vs optional', () => {
    expect(checkEmail('')).toMatch(/required/)
    expect(checkOptionalEmail('')).toBe('')
    expect(checkOptionalEmail('bad')).not.toBe('')
  })
})

describe('text', () => {
  it('length limits and required', () => {
    expect(checkText('ab', { label: 'Name', min: 3 })).toMatch(/at least 3/)
    expect(checkText('abcdef', { label: 'Name', max: 5 })).toMatch(/5 characters or fewer \(now 6\)/)
    expect(checkText('', { label: 'Name', required: true })).toBe('Name is required.')
    expect(checkText('   ', { label: 'Name' })).toBe('')
  })
  it('Bangla-only fields need Bangla letters', () => {
    expect(checkText('Durga Puja', { label: 'নাম', bengali: true })).toMatch(/Bangla/)
    expect(checkText('দুর্গাপূজা', { label: 'নাম', bengali: true })).toBe('')
  })
})

describe('links', () => {
  it('only http and https links', () => {
    expect(isHttpUrl('https://example.org/a.mp3')).toBe(true)
    expect(isHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isHttpUrl('ftp://example.org')).toBe(false)
    expect(checkUrl('not a link', { label: 'Link' })).toMatch(/http/)
    expect(checkUrl('', { label: 'Link' })).toBe('')
  })
})

describe('money', () => {
  it('amount: positive, at most 2 decimals, under the limit', () => {
    expect(checkAmount('500')).toBe('')
    expect(checkAmount('12.50')).toBe('')
    expect(checkAmount('0')).toMatch(/greater than 0/)
    expect(checkAmount('-5')).not.toBe('')
    expect(checkAmount('1.234')).toMatch(/2 decimal/)
    expect(checkAmount('10000001')).toMatch(/not exceed 10,000,000/)
    expect(checkAmount('')).toMatch(/required/)
  })
  it('transaction reference', () => {
    expect(checkTransactionRef('BK7Q2X9')).toBe('')
    expect(checkTransactionRef('ab')).not.toBe('')
    expect(checkTransactionRef('', { required: true })).toMatch(/required/)
    expect(checkTransactionRef('<script>')).not.toBe('')
  })
})

it('cleanErrors keeps only real messages', () => {
  expect(cleanErrors({ a: '', b: 'Wrong', c: undefined })).toEqual({ b: 'Wrong' })
})
