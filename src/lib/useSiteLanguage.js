import { useEffect, useState } from 'react'
import { getInitialLanguage } from '../i18n'

// The language the visitor chose, kept up to date for buttons that live outside the pages (the
// Feedback tab, the Speak button): every page sets <html lang> when the language changes.
export function useSiteLanguage() {
  const [language, setLanguage] = useState(getInitialLanguage)
  useEffect(() => {
    const update = () => setLanguage(getInitialLanguage())
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
    return () => observer.disconnect()
  }, [])
  return language
}
