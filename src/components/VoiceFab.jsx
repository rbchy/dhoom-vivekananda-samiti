import { lazy, Suspense, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Mic } from 'lucide-react'
import Modal from './Modal'
import { getInitialLanguage, translate } from '../i18n'
import './voice-fab.css'

// The round 🎙️ button on every public page: opens the devotees' blog form in a pop-up, so a visitor can
// record (or write) a memory of the Samiti, a comment or advice from anywhere. Saved as pending —
// it appears on the website (/blog) only after an admin approves it.
const BlogForm = lazy(() => import('./BlogForm'))
const HIDDEN = [/^\/admin/, /^\/blog/]

export default function VoiceFab() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [language, setLanguage] = useState(getInitialLanguage)
  if (HIDDEN.some(re => re.test(pathname))) return null
  const t = key => translate(language, key)
  const show = () => { setLanguage(getInitialLanguage()); setOpen(true) }

  return <>
    <button type="button" className={`voice-fab${pathname === '/' ? ' raised' : ''}`} onClick={show} aria-label={`${t('vf_short')} — ${t('vf_btn')}`} title={t('vf_btn')}>
      <Mic size={22} /><span>{t('vf_short')}</span>
    </button>
    {open && <Modal title={t('vf_title')} closeLabel={t('close')} onClose={() => setOpen(false)}>
      <p className="vf-intro">{t('vf_intro')}</p>
      <Suspense fallback={<p>…</p>}><BlogForm t={t} language={language} idPrefix="vf" heading={false} /></Suspense>
    </Modal>}
  </>
}
