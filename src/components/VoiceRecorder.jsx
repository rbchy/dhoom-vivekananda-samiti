import { useEffect, useRef, useState } from 'react'
import { Mic, RotateCcw, Square } from 'lucide-react'

// Record the visitor's voice (MediaRecorder) and, where the browser can, turn the speech into text at the
// same time (Web Speech API — free, works best in Chrome / Android; Safari on iPhone records only).
//   lang       BCP-47 language of the speech, e.g. 'bn-BD'
//   onAudio    (blob | null) when a recording is finished or deleted
//   onText     (text) for each finished sentence the browser recognised
// The recording stops by itself after maxSeconds.
const SpeechRecognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg']

export const canRecord = () => typeof window !== 'undefined' && !!window.MediaRecorder && !!navigator.mediaDevices?.getUserMedia

export default function VoiceRecorder({ lang, onAudio, onText, t, maxSeconds = 180 }) {
  const [state, setState] = useState('idle') // idle | recording | done | error
  const [seconds, setSeconds] = useState(0)
  const [url, setUrl] = useState('')
  const [interim, setInterim] = useState('')
  const recorder = useRef(null)
  const recognition = useRef(null)
  const timer = useRef(null)

  useEffect(() => () => { stop(); if (url) URL.revokeObjectURL(url) }, [])

  async function start() {
    let stream
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch { setState('error'); return }
    const type = TYPES.find(x => window.MediaRecorder.isTypeSupported?.(x)) || ''
    const rec = new window.MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined)
    const chunks = []
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
    rec.onstop = () => {
      stream.getTracks().forEach(track => track.stop())
      const blob = new Blob(chunks, { type: (rec.mimeType || type || 'audio/webm').split(';')[0] })
      setUrl(old => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob) })
      setState('done'); onAudio(blob)
    }
    rec.start(1000)
    recorder.current = rec
    if (SpeechRecognition) {
      const sr = new SpeechRecognition()
      sr.lang = lang; sr.continuous = true; sr.interimResults = true
      sr.onresult = event => {
        let live = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript.trim()
          if (event.results[i].isFinal) { if (text) onText(text) } else live += ` ${text}`
        }
        setInterim(live.trim())
      }
      // Browsers stop listening after a pause: start again while still recording
      sr.onend = () => { if (recorder.current?.state === 'recording') { try { sr.start() } catch { /* already started */ } } }
      try { sr.start(); recognition.current = sr } catch { recognition.current = null }
    }
    setSeconds(0); setState('recording'); onAudio(null)
    timer.current = setInterval(() => setSeconds(s => { if (s + 1 >= maxSeconds) stop(); return s + 1 }), 1000)
  }

  function stop() {
    clearInterval(timer.current)
    const sr = recognition.current; recognition.current = null
    if (recorder.current?.state === 'recording') recorder.current.stop()
    recorder.current = null
    if (sr) { sr.onend = null; try { sr.stop() } catch { /* not running */ } }
    setInterim('')
  }

  function again() {
    if (url) URL.revokeObjectURL(url)
    setUrl(''); setState('idle'); onAudio(null)
  }

  if (!canRecord()) return <p className="vr-note">{t('vr_unsupported')}</p>
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return <div className={`vr vr-${state}`}>
    {state === 'idle' && <button type="button" className="vr-btn" onClick={start}><Mic size={18} /> {t('vr_start')}</button>}
    {state === 'recording' && <button type="button" className="vr-btn stop" onClick={stop}><Square size={16} /> {t('vr_stop')} <span className="vr-time" aria-live="off">● {time}</span></button>}
    {state === 'done' && <div className="vr-done">
      <audio controls src={url} />
      <button type="button" className="vr-btn light" onClick={again}><RotateCcw size={16} /> {t('vr_again')}</button>
    </div>}
    {state === 'error' && <p className="vr-note" role="alert">{t('vr_no_mic')} <button type="button" className="vr-link" onClick={() => setState('idle')}>{t('vr_try_again')}</button></p>}
    {state === 'recording' && interim && <p className="vr-interim" lang={lang}>{interim}…</p>}
    <p className="vr-note">{t('vr_limit')} {SpeechRecognition ? t('vr_live') : t('vr_no_text')}</p>
  </div>
}
