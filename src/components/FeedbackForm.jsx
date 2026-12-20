import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import VoiceRecorder from './VoiceRecorder'
import { newId } from './SubPageShell'
import { supabase } from '../lib/supabaseClient'
import { deviceInfo } from '../lib/device'
import '../forms.css'
import '../visits.css'
import './feedback.css'

// Website feedback from testers and visitors: 1–5 stars and/or a comment, typed or spoken.
// The page and the kind of device are added by themselves. Private — never shown on the website;
// the admin reads it in Admin → Website feedback and gets an e-mail (notify-admin).
const SPEECH_LANG = { bn: 'bn-BD', en: 'en-US', hi: 'hi-IN' }
const STARS = [1, 2, 3, 4, 5]

export default function FeedbackForm({ t, language = 'bn', onDone }) {
  const { pathname, hash } = useLocation()
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [trap, setTrap] = useState('')
  const [audio, setAudio] = useState(null)
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const addText = text => setMessage(m => `${m}${m && !/\s$/.test(m) ? ' ' : ''}${text}`.slice(0, 2000))

  async function submit(event) {
    event.preventDefault()
    if (trap) { setStatus('sent'); return } // filled only by spam robots
    if (!rating && message.trim().length < 3 && !audio) { setStatus('empty'); return }
    setSending(true); setStatus('')
    const id = newId()
    let audio_url = null
    if (audio) {
      const ext = audio.type.includes('mp4') ? 'm4a' : audio.type.includes('ogg') ? 'ogg' : 'webm'
      const path = `feedback/${id}.${ext}`
      const up = await supabase.storage.from('voice-notes').upload(path, audio, { contentType: audio.type || 'audio/webm', upsert: false })
      if (up.error) { setSending(false); setStatus('upload'); return }
      audio_url = supabase.storage.from('voice-notes').getPublicUrl(path).data.publicUrl
    }
    const { device, browser, screen } = deviceInfo()
    const { error } = await supabase.from('site_feedback').insert({ id, rating: rating || null, message: message.trim(), author_name: name.trim() || null,
      page: `${pathname}${hash}`.slice(0, 200) || '/', device, browser, screen, language, audio_url, status: 'pending' })
    setSending(false)
    if (error) { setStatus('failed'); return }
    supabase.functions.invoke('notify-admin', { body: { table: 'site_feedback', id } }).catch(() => {}) // e-mail the admin; saved either way
    setStatus('sent')
  }

  if (status === 'sent') return <div className="fb-thanks" role="status">
    <p className="form-success">{t('fb_thanks')}</p>
    {onDone && <button type="button" onClick={onDone}>{t('close')}</button>}
  </div>

  return <form className="public-form fb-form" onSubmit={submit} noValidate>
    <p className="hv-muted">{t('fb_intro')}</p>
    {status === 'empty' && <p className="form-error-summary" role="alert">{t('fb_err_empty')}</p>}
    {status === 'failed' && <p className="form-error-summary" role="alert">{t('send_failed')}</p>}
    {status === 'upload' && <p className="form-error-summary" role="alert">{t('bl_err_upload')}</p>}
    <fieldset className="fb-stars">
      <legend>{t('fb_rate')}</legend>
      <div className="fb-star-row">
        {STARS.map(n => <label key={n} className={n <= rating ? 'on' : ''}>
          <input type="radio" name="fb-rating" value={n} checked={rating === n} onChange={() => { setRating(n); setStatus('') }} />
          <span aria-hidden="true">★</span><span className="sr-only">{t(`fb_star_${n}`)}</span>
        </label>)}
      </div>
      <p className="fb-star-word" aria-live="polite">{rating ? t(`fb_star_${rating}`) : '\u00a0'}</p>
    </fieldset>
    <fieldset className="bl-voice"><legend>🎙️ {t('fb_speak')}</legend>
      <VoiceRecorder lang={SPEECH_LANG[language] || 'bn-BD'} onAudio={setAudio} onText={addText} t={t} maxSeconds={120} />
    </fieldset>
    <div><label htmlFor="fb-message">{t('fb_message')}</label>
      <textarea id="fb-message" rows={4} maxLength={2000} value={message} onChange={e => { setMessage(e.target.value); setStatus('') }} placeholder={t('fb_placeholder')} /></div>
    <div><label htmlFor="fb-name">{t('fb_name')}</label><input id="fb-name" maxLength={100} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></div>
    <div className="hv-trap" aria-hidden="true"><label htmlFor="fb-website">Website</label><input id="fb-website" value={trap} onChange={e => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" /></div>
    <p className="fb-private">🔒 {t('fb_private')}</p>
    <div className="hv-form-actions"><button type="submit" disabled={sending}>{sending ? t('hv_sending') : t('fb_send')}</button></div>
  </form>
}
