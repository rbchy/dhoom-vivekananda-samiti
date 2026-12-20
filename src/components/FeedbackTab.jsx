import { lazy, Suspense, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { MessageSquareHeart } from 'lucide-react'
import Modal from './Modal'
import { translate } from '../i18n'
import { useSiteLanguage } from '../lib/useSiteLanguage'
import './feedback.css'

// The "মতামত দিন / Feedback" tab on the right edge of every public page: testers and visitors rate the
// website and tell what is hard to use. Private — only the admin reads it (Admin → Website feedback).
const FeedbackForm = lazy(() => import('./FeedbackForm'))

export default function FeedbackTab() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const language = useSiteLanguage()
  if (pathname.startsWith('/admin')) return null
  const t = key => translate(language, key)
  const show = () => setOpen(true)

  return <>
    <button type="button" className="feedback-tab" onClick={show} title={t('fb_title')}>
      <MessageSquareHeart size={18} aria-hidden="true" /><span>{t('fb_btn')}</span>
    </button>
    {open && <Modal title={t('fb_title')} closeLabel={t('close')} onClose={() => setOpen(false)}>
      <Suspense fallback={<p>…</p>}><FeedbackForm t={t} language={language} onDone={() => setOpen(false)} /></Suspense>
    </Modal>}
  </>
}
