import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LifeBuoy, X } from 'lucide-react'
import { getInitialLanguage, translate } from '../i18n'
import './first-visit-help.css'

// A small welcome note the FIRST time someone opens the website: where the help page is,
// and about the 🎙️ record button and the devotees' blog. Shown once — closing it, or opening Help, hides it for good.
const SEEN_KEY = 'dvs-help-seen'
const seen = () => { try { return localStorage.getItem(SEEN_KEY) === '1' } catch { return true } }
const remember = () => { try { localStorage.setItem(SEEN_KEY, '1') } catch { /* private mode */ } }

export default function FirstVisitHelp() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const t = key => translate(getInitialLanguage(), key)

  useEffect(() => {
    if (seen() || /^\/(admin|help)/.test(pathname)) return undefined
    const timer = setTimeout(() => setOpen(true), 1500) // let the page appear first
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => { if (pathname.startsWith('/help') && open) { remember(); setOpen(false) } }, [pathname])

  if (!open) return null
  const close = () => { remember(); setOpen(false) }
  return <aside className="fv-help" role="dialog" aria-labelledby="fv-help-title" aria-modal="false">
    <button type="button" className="fv-close" onClick={close} aria-label={t('close')}><X size={18} /></button>
    <h2 id="fv-help-title"><LifeBuoy size={20} /> {t('fv_title')}</h2>
    <p>{t('fv_text')}</p>
    <ul>
      <li>🎙️ {t('fv_voice')}</li>
      <li>💬 {t('fv_blog')}</li>
      <li>🌐 {t('fv_lang')}</li>
    </ul>
    <div className="fv-actions">
      <Link to="/help" className="fv-primary" onClick={close}>{t('fv_open')}</Link>
      <button type="button" className="fv-later" onClick={close}>{t('fv_later')}</button>
    </div>
  </aside>
}
