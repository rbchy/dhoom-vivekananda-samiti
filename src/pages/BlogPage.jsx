import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MessagesSquare } from 'lucide-react'
import SubPageShell, { useSubPage, PageBanner } from '../components/SubPageShell'
import FormGuide, { guideText } from '../components/FormGuide'
import { supabase } from '../lib/supabaseClient'
import { PRAYERS } from '../prayers'
import '../forms.css'
import '../visits.css'
import '../calendar.css'
import '../prayers.css'

// Public page: /blog — devotees' comments and advice about the Prayer and Music page.
// New posts are saved as "pending" and show here only after an admin approves them (Admin → Disciples & Blog).
const empty = { author_name: '', place: '', kind: 'comment', prayer_id: '', message: '', website: '' }

export default function BlogPage() {
  const page = useSubPage('bl_title')
  const { t, locale } = page
  const [posts, setPosts] = useState(undefined)

  useEffect(() => {
    supabase.from('blog_posts').select('id,author_name,place,kind,prayer_id,message,created_at').eq('status', 'approved').order('created_at', { ascending: false })
      .then(({ data, error }) => setPosts(error ? [] : data || []))
  }, [])

  const prayerName = id => PRAYERS.find(p => p.id === id)?.title
  const date = value => new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })

  return <SubPageShell page={page} className="bl-page">
    <PageBanner src="images/ramakrishna-mandir.webp" alt={t('brand_name')} framed fill="#f6e3c4" />
    <section className="cal-hero">
      <span className="section-eyebrow">{t('pr_title')}</span>
      <h1><MessagesSquare size={34} /> {t('bl_title')}</h1>
      <p>{t('bl_intro')}</p>
    </section>
    <main className="bl-main">
      <Link className="sub-back" to="/prayers"><ArrowLeft size={17} /> {t('pr_back')}</Link>
      <section className="bl-list" aria-label={t('bl_title')}>
        {posts === undefined && <p className="bl-empty">{t('hv_loading')}</p>}
        {posts?.length === 0 && <p className="bl-empty">{t('bl_empty')}</p>}
        {posts?.map(post => <figure key={post.id} className={`bl-post ${post.kind}`}>
          <header>
            <strong>{post.author_name}</strong>
            {post.place && <span>· {post.place}</span>}
            <span className="bl-tag">{t(post.kind === 'advice' ? 'bl_kind_advice' : 'bl_kind_comment')}</span>
            {prayerName(post.prayer_id) && <span lang="bn">· {prayerName(post.prayer_id)}</span>}
            <time dateTime={post.created_at}>· {date(post.created_at)}</time>
          </header>
          <blockquote>{post.message}</blockquote>
        </figure>)}
      </section>
      <BlogForm t={t} />
    </main>
  </SubPageShell>
}

function BlogForm({ t }) {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  function change(event) {
    const { name, value } = event.target
    setForm(p => ({ ...p, [name]: value })); setErrors(p => ({ ...p, [name]: '' }))
  }

  async function submit(event) {
    event.preventDefault()
    if (form.website) { setStatus('sent'); return } // filled only by spam robots
    const found = {
      author_name: form.author_name.trim().length < 2 || form.author_name.trim().length > 100 ? t('err_name') : '',
      message: form.message.trim().length < 10 || form.message.trim().length > 2000 ? t('bl_err_message') : ''
    }
    setErrors(found)
    if (Object.values(found).some(Boolean)) { setStatus('fix'); return }
    setSending(true); setStatus('')
    const { error } = await supabase.from('blog_posts').insert({ author_name: form.author_name.trim(), place: form.place.trim() || null, kind: form.kind, prayer_id: form.prayer_id || null, message: form.message.trim(), status: 'pending' })
    setSending(false)
    setStatus(error ? 'failed' : 'sent')
    if (!error) setForm(empty)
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
    <div className="form-row">{field('author_name', `${t('f_name')} *`, { maxLength: 100, autoComplete: 'name' })}{field('place', t('hv_f_place'), { maxLength: 100 })}</div>
    <div className="form-row">
      <div><label htmlFor="bl-kind">{t('bl_f_kind')}</label><select id="bl-kind" name="kind" value={form.kind} onChange={change}><option value="comment">{t('bl_kind_comment')}</option><option value="advice">{t('bl_kind_advice')}</option></select></div>
      <div><label htmlFor="bl-prayer_id">{t('bl_f_prayer')}</label><select id="bl-prayer_id" name="prayer_id" value={form.prayer_id} onChange={change}><option value="">{t('bl_any')}</option>{PRAYERS.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></div>
    </div>
    {field('message', `${t('bl_f_message')} *`, { rows: 5, maxLength: 2000 })}
    <div className="hv-trap" aria-hidden="true"><label htmlFor="bl-website">Website</label><input id="bl-website" name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" /></div>
    <div className="hv-form-actions"><button type="submit" disabled={sending}>{sending ? t('hv_sending') : t('bl_send')}</button></div>
  </form></FormGuide>
}
