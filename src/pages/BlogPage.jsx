import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MessagesSquare, Mic } from 'lucide-react'
import SubPageShell, { newId, useSubPage, PageBanner } from '../components/SubPageShell'
import FormGuide, { guideText } from '../components/FormGuide'
import VoiceRecorder from '../components/VoiceRecorder'
import { supabase } from '../lib/supabaseClient'
import { PRAYERS } from '../prayers'
import '../forms.css'
import '../visits.css'
import '../calendar.css'
import '../prayers.css'

// Public page: /blog — devotees' comments, advice and memories of the Samiti, typed or spoken.
// A spoken post keeps the recording (storage bucket "voice-notes") and the text the browser heard.
// New posts are saved as "pending" and show here only after an admin approves them (Admin → Disciples & Blog);
// the admin is told by e-mail (Edge Function notify-admin).
const KINDS = ['memory', 'comment', 'advice']
const SPEECH_LANG = { bn: 'bn-BD', en: 'en-US', hi: 'hi-IN' }
const empty = { author_name: '', place: '', kind: 'memory', prayer_id: '', language: 'bn', message: '', website: '' }
const kindLabel = (t, kind) => t(kind === 'advice' ? 'bl_kind_advice' : kind === 'memory' ? 'bl_kind_memory' : 'bl_kind_comment')

export default function BlogPage() {
  const page = useSubPage('bl_title')
  const { t, locale } = page
  const [posts, setPosts] = useState(undefined)
  const [show, setShow] = useState('all')

  useEffect(() => {
    supabase.from('blog_posts').select('id,author_name,place,kind,prayer_id,language,message,audio_url,created_at').eq('status', 'approved').order('created_at', { ascending: false })
      .then(({ data, error }) => setPosts(error ? [] : data || []))
  }, [])

  const prayerName = id => PRAYERS.find(p => p.id === id)?.title
  const date = value => new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
  const shown = (posts || []).filter(p => show === 'all' || p.kind === show)

  return <SubPageShell page={page} className="bl-page">
    <PageBanner src="images/ramakrishna-mandir.webp" alt={t('brand_name')} framed fill="#f6e3c4" />
    <section className="cal-hero">
      <span className="section-eyebrow">{t('pr_title')}</span>
      <h1><MessagesSquare size={34} /> {t('bl_title')}</h1>
      <p>{t('bl_intro')}</p>
    </section>
    <main className="bl-main">
      <Link className="sub-back" to="/prayers"><ArrowLeft size={17} /> {t('pr_back')}</Link>
      {posts?.length > 0 && <div className="bl-filter" role="group" aria-label={t('bl_show')}>
        {['all', ...KINDS].map(key => <button type="button" key={key} aria-pressed={show === key} className={show === key ? 'active' : ''} onClick={() => setShow(key)}>
          {key === 'all' ? t('bl_all') : kindLabel(t, key)} ({key === 'all' ? posts.length : posts.filter(p => p.kind === key).length})
        </button>)}
      </div>}
      <section className="bl-list" aria-label={t('bl_title')}>
        {posts === undefined && <p className="bl-empty">{t('hv_loading')}</p>}
        {posts?.length === 0 && <p className="bl-empty">{t('bl_empty')}</p>}
        {shown.map(post => <figure key={post.id} className={`bl-post ${post.kind}`}>
          <header>
            <strong>{post.author_name}</strong>
            {post.place && <span>· {post.place}</span>}
            <span className="bl-tag">{kindLabel(t, post.kind)}</span>
            {prayerName(post.prayer_id) && <span lang="bn">· {prayerName(post.prayer_id)}</span>}
            <time dateTime={post.created_at}>· {date(post.created_at)}</time>
          </header>
          {post.audio_url && <div className="bl-audio"><Mic size={16} aria-hidden="true" /><audio controls preload="none" src={post.audio_url} aria-label={`${t('bl_voice')} — ${post.author_name}`} /></div>}
          {post.message && <blockquote lang={post.language || undefined}>{post.message}</blockquote>}
        </figure>)}
      </section>
      <BlogForm t={t} />
    </main>
  </SubPageShell>
}

function BlogForm({ t }) {
  const [form, setForm] = useState(empty)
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
      setForm(empty); setAudio(null); setRecorderKey(k => k + 1)
    }
  }

  const field = (name, label, props = {}) => <div>
    <label htmlFor={`bl-${name}`}>{label}</label>
    {props.rows ? <textarea id={`bl-${name}`} name={name} value={form[name]} onChange={change} aria-invalid={Boolean(errors[name])} {...props} /> : <input id={`bl-${name}`} name={name} value={form[name]} onChange={change} aria-invalid={Boolean(errors[name])} {...props} />}
    {errors[name] && <small className="field-error">{errors[name]}</small>}
  </div>

  if (status === 'sent') return <p className="form-success" role="status">{t('bl_thanks')}</p>

  return <FormGuide text={guideText(t)} className="fg-inline"><form className="public-form bl-form" onSubmit={submit} noValidate>
    <h2>{t('bl_form_title')}</h2>
    <p className="hv-muted">{t('bl_note')}</p>
    {status === 'fix' && <p className="form-error-summary" role="alert">{t('fix_fields')}</p>}
    {status === 'failed' && <p className="form-error-summary" role="alert">{t('send_failed')}</p>}
    {status === 'upload' && <p className="form-error-summary" role="alert">{t('bl_err_upload')}</p>}
    <div className="form-row">{field('author_name', `${t('f_name')} *`, { maxLength: 100, autoComplete: 'name' })}{field('place', t('hv_f_place'), { maxLength: 100 })}</div>
    <div className="form-row">
      <div><label htmlFor="bl-kind">{t('bl_f_kind')}</label><select id="bl-kind" name="kind" value={form.kind} onChange={change}>{KINDS.map(k => <option key={k} value={k}>{kindLabel(t, k)}</option>)}</select></div>
      {form.kind === 'memory'
        ? <p className="bl-hint">{t('bl_memory_hint')}</p>
        : <div><label htmlFor="bl-prayer_id">{t('bl_f_prayer')}</label><select id="bl-prayer_id" name="prayer_id" value={form.prayer_id} onChange={change}><option value="">{t('bl_any')}</option>{PRAYERS.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></div>}
    </div>
    <div className="form-row"><div><label htmlFor="bl-language">{t('bl_f_lang')}</label><select id="bl-language" name="language" value={form.language} onChange={change}><option value="bn">বাংলা</option><option value="en">English</option><option value="hi">हिन्दी</option></select></div><div /></div>
    <fieldset className="bl-voice"><legend>🎙️ {t('bl_or_record')}</legend>
      <VoiceRecorder key={`${recorderKey}-${form.language}`} lang={SPEECH_LANG[form.language]} onAudio={setAudio} onText={addText} t={t} />
    </fieldset>
    {field('message', `${t('bl_f_message')}${audio ? '' : ' *'}`, { rows: 6, maxLength: 4000 })}
    <div className="hv-trap" aria-hidden="true"><label htmlFor="bl-website">Website</label><input id="bl-website" name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" /></div>
    <div className="hv-form-actions"><button type="submit" disabled={sending}>{sending ? t('hv_sending') : t('bl_send')}</button></div>
  </form></FormGuide>
}
