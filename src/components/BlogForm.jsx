import { useState } from 'react'
import FormGuide, { guideText } from './FormGuide'
import VoiceRecorder from './VoiceRecorder'
import { newId } from './SubPageShell'
import { supabase } from '../lib/supabaseClient'
import { PRAYERS } from '../prayers'
import '../forms.css'
import '../visits.css'
import '../prayers.css'

// The devotees' blog form — a memory of the Samiti, a comment or advice, typed or spoken.
// Used on /blog and in the "Record your words" pop-up that every page has (VoiceFab).
// A spoken post keeps the recording (storage bucket "voice-notes") and the text the browser heard.
// Saved as "pending": it shows on the website only after an admin approves it; the admin is e-mailed (notify-admin).
export const KINDS = ['memory', 'comment', 'advice']
const SPEECH_LANG = { bn: 'bn-BD', en: 'en-US', hi: 'hi-IN' }
const empty = { author_name: '', place: '', kind: 'memory', prayer_id: '', language: 'bn', message: '', website: '' }
export const kindLabel = (t, kind) => t(kind === 'advice' ? 'bl_kind_advice' : kind === 'memory' ? 'bl_kind_memory' : 'bl_kind_comment')

export default function BlogForm({ t, language = 'bn', idPrefix = 'bl', heading = true }) {
  const [form, setForm] = useState(() => ({ ...empty, language: SPEECH_LANG[language] ? language : 'bn' }))
  const [audio, setAudio] = useState(null)
  const [recorderKey, setRecorderKey] = useState(0)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  function change(event) {
    const { name, value } = event.target
    setForm(p => ({ ...p, [name]: value })); setErrors(p => ({ ...p, [name]: '' }))
  }
  // Each sentence the browser recognised is added to the text box, where it can be corrected
  const addText = text => { setForm(p => ({ ...p, message: `${p.message}${p.message && !/\s$/.test(p.message) ? ' ' : ''}${text}`.slice(0, 4000) })); setErrors(p => ({ ...p, message: '' })) }

  async function submit(event) {
    event.preventDefault()
    if (form.website) { setStatus('sent'); return } // filled only by spam robots
    const found = {
      author_name: form.author_name.trim().length < 2 || form.author_name.trim().length > 100 ? t('err_name') : '',
      message: (!audio && form.message.trim().length < 10) || form.message.trim().length > 4000 ? t('bl_err_message') : ''
    }
    setErrors(found)
    if (Object.values(found).some(Boolean)) { setStatus('fix'); return }
    setSending(true); setStatus('')
    const id = newId()
    let audio_url = null
    if (audio) {
      const ext = audio.type.includes('mp4') ? 'm4a' : audio.type.includes('ogg') ? 'ogg' : 'webm'
      const path = `blog/${id}.${ext}`
      const up = await supabase.storage.from('voice-notes').upload(path, audio, { contentType: audio.type || 'audio/webm', upsert: false })
      if (up.error) { setSending(false); setStatus('upload'); return }
      audio_url = supabase.storage.from('voice-notes').getPublicUrl(path).data.publicUrl
    }
    const { error } = await supabase.from('blog_posts').insert({ id, author_name: form.author_name.trim(), place: form.place.trim() || null, kind: form.kind,
      prayer_id: form.kind === 'memory' ? null : form.prayer_id || null, language: form.language, message: form.message.trim(), audio_url, status: 'pending' })
    setSending(false)
    setStatus(error ? 'failed' : 'sent')
    if (!error) {
      supabase.functions.invoke('notify-admin', { body: { table: 'blog_posts', id } }).catch(() => {}) // e-mail the admin; the post is saved either way
      setForm(p => ({ ...empty, language: p.language })); setAudio(null); setRecorderKey(k => k + 1)
    }
  }

  const field = (name, label, props = {}) => <div>
    <label htmlFor={`${idPrefix}-${name}`}>{label}</label>
    {props.rows ? <textarea id={`${idPrefix}-${name}`} name={name} value={form[name]} onChange={change} aria-invalid={Boolean(errors[name])} {...props} /> : <input id={`${idPrefix}-${name}`} name={name} value={form[name]} onChange={change} aria-invalid={Boolean(errors[name])} {...props} />}
    {errors[name] && <small className="field-error">{errors[name]}</small>}
  </div>

  if (status === 'sent') return <p className="form-success" role="status">{t('bl_thanks')}</p>

  return <FormGuide text={guideText(t)} className="fg-inline"><form className="public-form bl-form" onSubmit={submit} noValidate>
    {heading && <h2>{t('bl_form_title')}</h2>}
    <p className="hv-muted">{t('bl_note')}</p>
    {status === 'fix' && <p className="form-error-summary" role="alert">{t('fix_fields')}</p>}
    {status === 'failed' && <p className="form-error-summary" role="alert">{t('send_failed')}</p>}
    {status === 'upload' && <p className="form-error-summary" role="alert">{t('bl_err_upload')}</p>}
    <div className="form-row">{field('author_name', `${t('f_name')} *`, { maxLength: 100, autoComplete: 'name' })}{field('place', t('hv_f_place'), { maxLength: 100 })}</div>
    <div className="form-row">
      <div><label htmlFor={`${idPrefix}-kind`}>{t('bl_f_kind')}</label><select id={`${idPrefix}-kind`} name="kind" value={form.kind} onChange={change}>{KINDS.map(k => <option key={k} value={k}>{kindLabel(t, k)}</option>)}</select></div>
      {form.kind === 'memory'
        ? <p className="bl-hint">{t('bl_memory_hint')}</p>
        : <div><label htmlFor={`${idPrefix}-prayer_id`}>{t('bl_f_prayer')}</label><select id={`${idPrefix}-prayer_id`} name="prayer_id" value={form.prayer_id} onChange={change}><option value="">{t('bl_any')}</option>{PRAYERS.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></div>}
    </div>
    <div className="form-row"><div><label htmlFor={`${idPrefix}-language`}>{t('bl_f_lang')}</label><select id={`${idPrefix}-language`} name="language" value={form.language} onChange={change}><option value="bn">বাংলা</option><option value="en">English</option><option value="hi">हिन्दी</option></select></div><div /></div>
    <fieldset className="bl-voice"><legend>🎙️ {t('bl_or_record')}</legend>
      <VoiceRecorder key={`${recorderKey}-${form.language}`} lang={SPEECH_LANG[form.language]} onAudio={setAudio} onText={addText} t={t} />
    </fieldset>
    {field('message', `${t('bl_f_message')}${audio ? '' : ' *'}`, { rows: 6, maxLength: 4000 })}
    <div className="hv-trap" aria-hidden="true"><label htmlFor={`${idPrefix}-website`}>Website</label><input id={`${idPrefix}-website`} name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" /></div>
    <div className="hv-form-actions"><button type="submit" disabled={sending}>{sending ? t('hv_sending') : t('bl_send')}</button></div>
  </form></FormGuide>
}
