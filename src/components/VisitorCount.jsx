import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import { visitTotal } from '../lib/siteVisits'
import { getLanguage } from '../i18n'
import { useSiteLanguage } from '../lib/useSiteLanguage'

// "Total visitors: 12,345" — at the foot of each page (variant 'line') and as a badge in the band under the
// home page banner (variant 'badge'). Hidden until the count is set up in Supabase.
export default function VisitorCount({ t, variant = 'line' }) {
  const language = useSiteLanguage()
  const [count, setCount] = useState(null)
  useEffect(() => { let live = true; visitTotal().then(data => { if (live && data && Number(data.visitors) > 0) setCount(Number(data.visitors)) }); return () => { live = false } }, [])
  if (count == null) return null
  const locale = getLanguage(language)?.locale || 'en-IN'
  if (variant === 'badge') return <span className="visitor-badge" role="status"><Eye size={17} aria-hidden="true" /> {t('visitors_total')} <strong>{new Intl.NumberFormat(locale).format(count)}</strong></span>
  return <span className="visitor-count"><span aria-hidden="true">·</span> <Eye size={13} aria-hidden="true" /> {t('visitors_total')}: <strong>{new Intl.NumberFormat(locale).format(count)}</strong></span>
}
