// The site's written content: every translation present, prayers and help complete
import { describe, it, expect } from 'vitest'
import { LANGUAGES, TRANSLATIONS } from '../../src/i18n'
import { PRAYERS, LISTEN_ALL } from '../../src/prayers'
import { HELP_LANGS, HELP_SECTIONS } from '../../src/help'

describe('translations', () => {
  const en = TRANSLATIONS.en
  it('all 10 languages are loaded', () => {
    expect(LANGUAGES.map(l => l.code)).toEqual(['en', 'bn', 'hi', 'ko', 'ja', 'zh', 'es', 'fr', 'ar', 'ru'])
    for (const { code } of LANGUAGES) expect(TRANSLATIONS[code], code).toBeTruthy()
  })
  it('Bangla has every text that English has', () => {
    const missing = Object.keys(en).filter(key => !(key in TRANSLATIONS.bn))
    expect(missing).toEqual([])
  })
  it('no language has a text English does not have (a misspelt key is never shown)', () => {
    for (const { code } of LANGUAGES) {
      const extra = Object.keys(TRANSLATIONS[code]).filter(key => !(key in en))
      expect(extra, code).toEqual([])
    }
  })
  it('no text is empty', () => {
    for (const { code } of LANGUAGES) {
      const empty = Object.entries(TRANSLATIONS[code]).filter(([, v]) => typeof v === 'string' && !v.trim()).map(([k]) => k)
      expect(empty, code).toEqual([])
    }
  })
})

describe('prayers', () => {
  it('each prayer has a unique id, a title, its words and a meaning', () => {
    const ids = PRAYERS.map(p => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const p of PRAYERS) {
      expect(p.id, p.id).toMatch(/^[a-z0-9-]+$/)
      expect(p.title.trim(), p.id).not.toBe('')
      // words may wait to be added only for a song that links to its recording
      if (!p.text.trim()) expect(p.listen, `${p.id} has no words and no recording`).toBeTruthy()
      expect(p.meaning?.trim(), `${p.id} meaning`).toBeTruthy()
    }
  })
  it('listening links are https', () => {
    for (const url of [LISTEN_ALL, ...PRAYERS.map(p => p.listen).filter(Boolean)]) expect(url).toMatch(/^https:\/\//)
  })
  it('a recording of our own, if set, is a file in public/audio', () => {
    for (const p of PRAYERS.filter(p => p.audio)) expect(p.audio).toMatch(/^audio\/[\w-]+\.mp3$/)
  })
})

describe('help page', () => {
  it('every section is written in English, Bangla and Hindi, with the same steps', () => {
    for (const s of HELP_SECTIONS) {
      for (const lang of HELP_LANGS) {
        expect(s.title[lang], `${s.id} ${lang}`).toBeTruthy()
        expect(s.steps[lang].length, `${s.id} ${lang}`).toBe(s.steps.en.length)
      }
    }
  })
  it('section ids are unique', () => {
    const ids = HELP_SECTIONS.map(s => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
