import { useNavigate } from 'react-router-dom'
import { LayoutList } from 'lucide-react'
import './back-to-top.css'

// Round button at the bottom-right of every stand-alone page: goes back to the home page with the main menu open,
// so the visitor can pick the next page straight away.
export default function BackToMenuButton({ label }) {
  const navigate = useNavigate()
  return <button type="button" className="back-to-top back-to-menu" onClick={() => navigate('/', { state: { openMenu: true } })} aria-label={label} title={label}>
    <LayoutList size={20} strokeWidth={2.2} /><span>{label}</span>
  </button>
}
