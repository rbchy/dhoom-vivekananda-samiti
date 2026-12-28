import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, UserPlus } from 'lucide-react'
import SubPageShell, { newId, useSubPage, PageBanner } from '../components/SubPageShell'
import FormGuide, { guideText } from '../components/FormGuide'
import ConsentCheck from '../components/ConsentCheck'
import { supabase } from '../lib/supabaseClient'
import { checkPhone, EMAIL_PATTERN } from '../lib/validation'
import '../forms.css'
import '../visits.css'
import '../calendar.css'
import '../prayers.css'

// Public page: /disciple-registration — disciples and devotees register as members of the Samiti.
// Saved as "pending" in disciple_registrations; only admins can read it (Admin → Disciples & Blog),
// and the admin is told by e-mail (Edge Function notify-admin).
export const HELP_OPTIONS = ['puja', 'seva', 'festival', 'clinic', 'study']
const empty = { full_name: '', guardian_name: '', date_of_birth: '', phone: '', email: '', address: '', occupation: '', is_initiated: false, diksha_guru: '', diksha_year: '', help_with: [], message: '', website: '' }

export default function DiscipleRegistrationPage() {
  const page = useSubPage('dr_title')
  const { t } = page
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [consent, setConsent] = useState(false)

  function change(event) {
    const { name, value, type, checked } = event.target
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value })); setErrors(p => ({ ...p, [name]: '' }))
  }
  const toggleHelp = key => setForm(p => ({ ...p, help_with: p.help_with.includes(key) ? p.help_with.filter(k => k !== key) : [...p.help_with, key] }))

  async function submit(event) {
    event.preventDefault()
    if (form.website) { setStatus('sent'); return } // filled only by spam robots
    const year = form.diksha_year.trim()
    const found = {
      full_name: form.full_name.trim().length < 2 || form.full_name.trim().length > 100 ? t('err_name') : '',
      phone: checkPhone(form.phone, { required: true }) ? t('err_phone') : '',
      email: form.email.trim() && !EMAIL_PATTERN.test(form.email.trim()) ? t('bd_err_email') : '',
      address: form.address.trim().length < 5 ? t('dr_err_address') : '',
      date_of_birth: form.date_of_birth && (form.date_of_birth < '1900-01-01' || form.date_of_birth > new Date().toISOString().slice(0, 10)) ? t('dr_err_dob') : '',
      diksha_year: year && !(/^\d{4}$/.test(year) && Number(year) >= 1900 && Number(year) <= new Date().getFullYear()) ? t('dr_err_year') : '',
      consent: consent ? '' : t('err_consent')
    }
    setErrors(found)
    if (Object.values(found).some(Boolean)) { setStatus('fix'); return }
    setSending(true); setStatus('')
    const clean = v => v.trim() || null
    const id = newId()
    const { error } = await supabase.from('disciple_registrations').insert({
      id, full_name: form.full_name.trim(), guardian_name: clean(form.guardian_name), date_of_birth: form.date_of_birth || null,
      phone: form.phone.trim(), email: clean(form.email), address: form.address.trim(), occupation: clean(form.occupation),
      is_initiated: form.is_initiated, diksha_guru: form.is_initiated ? clean(form.diksha_guru) : null,
      diksha_year: form.is_initiated && year ? Number(year) : null, help_with: form.help_with, message: clean(form.message), status: 'pending'
    })
    setSending(false)
    setStatus(error ? 'failed' : 'sent')
    if (!error) {
      supabase.functions.invoke('notify-admin', { body: { table: 'disciple_registrations', id } }).catch(() => {}) // e-mail the admin; saved either way
      setForm(empty); setConsent(false); window.scrollTo({ top: 0 })
    }
  }

  const field = (name, label, props = {}) => <div>
    <label htmlFor={`dr-${name}`}>{label}</label>
    {props.rows ? <textarea id={`dr-${name}`} name={name} value={form[name]} onChange={change} aria-invalid={Boolean(errors[name])} {...props} /> : <input id={`dr-${name}`} name={name} value={form[name]} onChange={change} aria-invalid={Boolean(errors[name])} {...props} />}
    {errors[name] && <small className="field-error">{errors[name]}</small>}
  </div>

  return <SubPageShell page={page} className="dr-page">
    <PageBanner src="images/ramakrishna-mandir.webp" alt={t('brand_name')} framed fill="#f6e3c4" />
    <section className="cal-hero">
      <span className="section-eyebrow">{t('pr_title')}</span>
      <h1><UserPlus size={34} /> {t('dr_title')}</h1>
      <p>{t('dr_intro')}</p>
    </section>
    <main className="dr-main">
      <Link className="sub-back" to="/prayers"><ArrowLeft size={17} /> {t('pr_back')}</Link>
      {status === 'sent' ? <p className="form-success" role="status">{t('dr_thanks')}</p> : <FormGuide text={guideText(t)} className="fg-inline"><form className="public-form" onSubmit={submit} noValidate>
        {status === 'fix' && <p className="form-error-summary" role="alert">{t('fix_fields')}</p>}
        {status === 'failed' && <p className="form-error-summary" role="alert">{t('send_failed')}</p>}
        <div className="form-row">{field('full_name', `${t('f_name')} *`, { maxLength: 100, autoComplete: 'name' })}{field('guardian_name', t('dr_f_guardian'), { maxLength: 100 })}</div>
        <div className="form-row">{field('phone', `${t('f_phone')} *`, { maxLength: 30, type: 'tel', autoComplete: 'tel' })}{field('email', t('f_email'), { maxLength: 254, type: 'email', autoComplete: 'email' })}</div>
        {field('address', `${t('dr_f_address')} *`, { rows: 2, maxLength: 300, autoComplete: 'street-address' })}
        <div className="form-row">{field('date_of_birth', t('dr_f_dob'), { type: 'date' })}{field('occupation', t('dr_f_occupation'), { maxLength: 100 })}</div>
        <label className="dr-check"><input type="checkbox" name="is_initiated" checked={form.is_initiated} onChange={change} /> {t('dr_f_initiated')}</label>
        {form.is_initiated && <div className="form-row">{field('diksha_guru', t('dr_f_guru'), { maxLength: 150, placeholder: t('dr_f_guru_ph') })}{field('diksha_year', t('dr_f_year'), { maxLength: 4, inputMode: 'numeric' })}</div>}
        <fieldset className="dr-help"><legend>{t('dr_f_help')}</legend>
          {HELP_OPTIONS.map(key => <label key={key}><input type="checkbox" checked={form.help_with.includes(key)} onChange={() => toggleHelp(key)} /> {t(`dr_help_${key}`)}</label>)}
        </fieldset>
        {field('message', t('dr_f_message'), { rows: 4, maxLength: 1000 })}
        <div className="hv-trap" aria-hidden="true"><label htmlFor="dr-website">Website</label><input id="dr-website" name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" /></div>
        <p className="dr-privacy">🔒 {t('dr_privacy')}</p>
        <ConsentCheck id="dr-consent" checked={consent} onChange={v => { setConsent(v); setErrors(p => ({ ...p, consent: '' })) }} error={errors.consent} t={t} />
        <div className="hv-form-actions"><button type="submit" disabled={sending}>{sending ? t('hv_sending') : t('dr_send')}</button></div>
      </form></FormGuide>}
    </main>
  </SubPageShell>
}
