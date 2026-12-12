import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import FormGuide from './FormGuide'

// guide: tip-bar texts — makes this a form popup (themed header, tip bar for the field being filled)
export default function Modal({ title, onClose, closeLabel = 'Close', guide, children }) {
  const dialogRef = useRef(null)
  const headRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const firstField = dialogRef.current?.querySelector('input, select, textarea, button:not(.modal-close)')
    firstField?.focus()
    function handleKey(event) { if (event.key === 'Escape') closeRef.current() }
    document.addEventListener('keydown', handleKey)
    const head = headRef.current
    const observer = guide && head && typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => dialogRef.current?.style.setProperty('--mf-head-h', `${head.offsetHeight}px`)) : null
    observer?.observe(head)
    return () => {
      observer?.disconnect()
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [])

  return (
    <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className={guide ? 'modal-dialog modal-form' : 'modal-dialog'} role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={dialogRef}
        style={guide ? { '--mf-bg': `url("${import.meta.env.BASE_URL}images/ramakrishna-mandir-watercolor.webp")` } : undefined}>
        <div className="modal-header" ref={headRef}>
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label={closeLabel}><X size={22} /></button>
        </div>
        <div className="modal-body">{guide ? <FormGuide text={guide}>{children}</FormGuide> : children}</div>
      </div>
    </div>
  )
}
