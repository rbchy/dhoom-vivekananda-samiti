import { describe, expect, it } from 'vitest'
import { normalize, searchWords, wordForms } from '../../src/searchText.js'

describe('search words from typed or spoken text', () => {
  it('drops polite and question words when other words remain', () => {
    expect(searchWords('দর্শনে আসুন')).toEqual([normalize('দর্শনে')])
    expect(searchWords('Where is the clinic?')).toEqual(['clinic'])
    expect(searchWords('मंदिर कहाँ है')).toEqual([normalize('मंदिर')])
  })
  it('keeps the words when nothing else is left', () => {
    expect(searchWords('আসুন')).toEqual([normalize('আসুন')])
  })
  it('removes punctuation that speech recognition adds', () => {
    expect(searchWords('Durga puja.')).toEqual(['durga', 'puja'])
    expect(searchWords('কালীপূজা।')).toEqual([normalize('কালীপূজা')])
  })
})

describe('shorter forms of a word', () => {
  it('finds the root of Bangla words with endings', () => {
    expect(wordForms(normalize('দর্শনে'))).toContain(normalize('দর্শন'))
    expect(wordForms(normalize('মন্দিরের'))).toContain(normalize('মন্দির'))
    expect(wordForms(normalize('ছবিগুলো'))).toContain(normalize('ছবি'))
  })
  it('finds the singular of English plurals', () => {
    expect(wordForms('festivals')).toContain('festival')
  })
  it('never cuts a word down to almost nothing', () => {
    expect(wordForms(normalize('রে')).every(f => f.length >= 2)).toBe(true)
  })
})
