import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { LANGUAGES } from '../i18n.js'

// Microphone for the search box: tap, speak, and the words are typed into the search for you.
// For visitors who find typing hard (older people, people who cannot read or write well).
// It uses the browser's own speech recognition (Chrome, Edge, Android, Safari on iPhone);
// in a browser without it (e.g. Firefox) the button is simply not shown.
// It listens in the language the site is shown in.
const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

export default function VoiceSearch({ t, language, onText }) {
  const [state, setState] = useState('idle') // idle | listening | no-speech | blocked
  const recRef = useRef(null)
  const heard = useRef(false)

  useEffect(() => () => recRef.current?.abort(), [])
  if (!Recognition) return null

  const start = () => {
    if (state === 'listening') { recRef.current?.stop(); return }
    const rec = new Recognition()
    rec.lang = LANGUAGES.find(l => l.code === language)?.locale || 'en-US'
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1
    heard.current = false
    rec.onresult = event => {
      const text = Array.from(event.results).map(r => r[0].transcript).join(' ').trim()
      if (text) { heard.current = true; onText(text.replace(/[.।?!]+$/, '')) }
    }
    rec.onerror = event => setState(event.error === 'not-allowed' || event.error === 'service-not-allowed' ? 'blocked' : 'no-speech')
    rec.onend = () => setState(s => (s === 'listening' ? (heard.current ? 'idle' : 'no-speech') : s))
    recRef.current = rec
    setState('listening')
    try { rec.start() } catch { setState('no-speech') }
  }

  const message = { listening: t('voice_listening'), 'no-speech': t('voice_no_speech'), blocked: t('voice_blocked') }[state]
  return <>
    <button type="button" className={`voice-search${state === 'listening' ? ' listening' : ''}`} onClick={start} aria-pressed={state === 'listening'} aria-label={t('voice_search')} title={t('voice_search')}>
      {state === 'blocked' ? <MicOff size={22} aria-hidden="true" /> : <Mic size={22} aria-hidden="true" />}
    </button>
    {message && <p className={`voice-search-status ${state}`} role="status">{message}</p>}
  </>
}
