import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, HelpCircle, Lightbulb, X } from 'lucide-react'
import './form-workspace.css'
import { fieldTip } from './FormGuide'

// Shared frame for every admin section: a centred card on a soft temple background,
// a header with Help and Exit buttons, a help panel, and a tip bar that explains the field being filled.
const GENERAL_HELP = [
  ['* চিহ্ন দেওয়া ঘরগুলো অবশ্যই পূরণ করতে হবে।', 'Fields marked * are required.'],
  ['ভুল থাকলে ঘরের নিচে লাল লেখায় কারণ দেখাবে — ঠিক করে আবার সেভ করুন।', 'Mistakes are shown in red under the field — fix them and save again.'],
  ['ফর্মের নিচের বোতামের সারি (সেভ, বাতিল, ফিরে যান) স্ক্রল করলেও দেখা যায়।', 'The button bar at the bottom of the form stays visible while you scroll.'],
  ['তালিকার কোনো রেকর্ডে "Edit" চাপলে তথ্য উপরের ফর্মে চলে আসে।', 'Press "Edit" on a saved record to load it into the form.'],
  ['লাল বোতাম (Delete / Reject) সাবধানে চাপুন — নিশ্চিত হতে জিজ্ঞেস করবে।', 'Red buttons (Delete / Reject) ask before they act — use them with care.'],
  ['সেভ না করা লেখা থাকলে বের হওয়ার আগে সতর্ক করবে।', 'If you have unsaved changes, you are warned before leaving.'],
]

const DANGER = /\b(delete|remove|reject)\b|মুছে|মুছুন|প্রত্যাখ্যান/i
const EDIT = /^\W*(edit)\b|সম্পাদনা/i

export default function FormWorkspace({ id, icon, title, subtitle, help = [], onExit, children }) {
  const [showHelp, setShowHelp] = useState(false)
  const [tip, setTip] = useState(null)
  const dirty = useRef(false)
  const bodyRef = useRef(null)
  const topRef = useRef(null)
  const headRef = useRef(null)

  // Keep the tip bar just under the sticky header, whatever the header's height
  useEffect(() => {
    const head = headRef.current
    if (!head || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => topRef.current?.style.setProperty('--fw-head-h', `${head.offsetHeight}px`))
    observer.observe(head)
    return () => observer.disconnect()
  }, [])

  // Open at the top of the card
  useEffect(() => { topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [id])

  // Colour Delete / Reject buttons red and Edit buttons amber, also for rows loaded later
  useEffect(() => {
    const root = bodyRef.current
    if (!root) return
    let frame = 0
    const paint = () => {
      frame = 0
      root.querySelectorAll('button').forEach(button => {
        const text = (button.textContent || '').trim()
        button.classList.toggle('fw-danger', DANGER.test(text))
        button.classList.toggle('fw-edit', EDIT.test(text))
      })
    }
    paint()
    const observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(paint) })
    observer.observe(root, { childList: true, subtree: true, characterData: true })
    return () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame) }
  }, [])

  function exit() {
    if (dirty.current && !window.confirm('সেভ না করা পরিবর্তন আছে। সেভ না করেই বের হবেন?\nYou have unsaved changes. Leave without saving?')) return
    onExit()
  }

  return <section className="form-workspace" id={id} ref={topRef}>
    <div className="fw-card">
      <header className="fw-head" ref={headRef}>
        <div className="fw-title">
          <span className="fw-icon" aria-hidden="true">{icon}</span>
          <div>
            <h2>{icon} {title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
        </div>
        <div className="fw-tools">
          <button type="button" className={showHelp ? 'fw-tool active' : 'fw-tool'} onClick={() => setShowHelp(v => !v)} aria-expanded={showHelp} aria-controls={`${id}-help`}>
            <HelpCircle size={18} /> <span>Help / সাহায্য</span>
          </button>
          <button type="button" className="fw-tool fw-exit" onClick={exit}>
            <ArrowLeft size={18} /> <span>Exit to Menu / মেনুতে ফিরুন</span>
          </button>
        </div>
      </header>

      {showHelp && <aside className="fw-help" id={`${id}-help`} aria-label="Help">
        <button type="button" className="fw-help-close" onClick={() => setShowHelp(false)} aria-label="Close help"><X size={18} /></button>
        <div className="fw-help-cols">
          {help.length > 0 && <div>
            <h3>এই অংশে কী করবেন · In this section</h3>
            <ul>{help.map(([bn, en]) => <li key={en}><b>{bn}</b><span>{en}</span></li>)}</ul>
          </div>}
          <div>
            <h3>সাধারণ নিয়ম · General tips</h3>
            <ul>{GENERAL_HELP.map(([bn, en]) => <li key={en}><b>{bn}</b><span>{en}</span></li>)}</ul>
          </div>
        </div>
      </aside>}

      <div className={tip ? 'fw-tip show' : 'fw-tip'} aria-hidden="true">
        <Lightbulb size={16} aria-hidden="true" />
        {tip
          ? <span><b>{tip.label}</b>{tip.required && <em> · আবশ্যক / required</em>}{tip.error && <em className="fw-tip-error"> · ঠিক করতে হবে / needs fixing</em>}{tip.hint && <> — {tip.hint}</>}</span>
          : <span>যে ঘরে লিখবেন তাতে ক্লিক করুন — এখানে সাহায্য দেখাবে। / Click a field to see help for it here.</span>}
      </div>

      <div className="fw-body" ref={bodyRef}
        onFocusCapture={event => { const next = fieldTip(event.target); if (next) setTip(next) }}
        onInputCapture={() => { dirty.current = true }}
        onSubmitCapture={() => { dirty.current = false }}>
        {children}
      </div>
    </div>
  </section>
}
