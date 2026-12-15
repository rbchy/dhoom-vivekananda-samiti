import { Link, useLocation } from 'react-router-dom'
import { LifeBuoy } from 'lucide-react'

// "Help" button beside the language button on every page → the help page (/help).
// Styled like the language button; on small screens only the icon shows.
export default function HelpButton({ t }) {
  const { pathname } = useLocation()
  const here = pathname.startsWith('/help')
  return <Link to="/help" className="help-button" aria-label={t('menu_help')} title={t('help_title')} aria-current={here ? 'page' : undefined}>
    <LifeBuoy size={16} aria-hidden="true" /><span>{t('menu_help')}</span>
  </Link>
}
