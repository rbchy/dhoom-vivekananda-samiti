import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import './form-guide.css'

// What to show in a tip bar for the field that has focus: its label, whether it is required,
// whether it has an error, and its hint (title, a .field-hint next to it, or its placeholder).
export function fieldTip(el) {
  if (!el || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.type === 'hidden' || el.tabIndex < 0) return null
  const rawLabel = el.labels?.[0]?.textContent || el.getAttribute('aria-label') || ''
  const label = rawLabel.replace(/\s+/g, ' ').replace(/\s*\*\s*$/, '').trim()
  let hint = el.title || ''
  if (!hint) {
    let sib = el.nextElementSibling
    for (let i = 0; sib && i < 3; i++, sib = sib.nextElementSibling) {
      if (sib.classList?.contains('field-hint')) { hint = sib.textContent.trim(); break }
    }
  }
  if (!hint && el.placeholder && el.placeholder.trim() !== label) hint = el.placeholder.trim()
  if (!label && !hint) return null
  return { label: label || hint, hint: label ? hint : '', required: el.required || /\*\s*$/.test(rawLabel.trim()), error: el.getAttribute('aria-invalid') === 'true' }
}

// Wraps a website form: a tip bar on top that explains the field being filled.
// text: { idle, required, fix } in the visitor's language.
export default function FormGuide({ text, className = '', children }) {
  const [tip, setTip] = useState(null)
  return <div className={`fg-wrap ${className}`} onFocusCapture={event => { const next = fieldTip(event.target); if (next) setTip(next) }}>
    <div className={tip ? 'fg-tip show' : 'fg-tip'} aria-hidden="true">
      <Lightbulb size={16} aria-hidden="true" />
      {tip
        ? <span><b>{tip.label}</b>{tip.required && <em> · {text.required}</em>}{tip.error && <em className="fg-tip-error"> · {text.fix}</em>}{tip.hint && <> — {tip.hint}</>}</span>
        : <span>{text.idle}</span>}
    </div>
    {children}
  </div>
}

// The three tip-bar texts from a page's translate function
export const guideText = t => ({ idle: t('form_tip_idle'), required: t('form_tip_required'), fix: t('form_tip_fix') })
