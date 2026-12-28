// "I have read the privacy policy and agree…" — required on forms that ask for personal details.
// The policy opens in a new tab so the half-filled form is not lost.
// The box sits beside its label, not inside it: a label holding both the box and a link toggles
// the box twice on Safari (WebKit).
export default function ConsentCheck({ id, checked, onChange, error, t }) {
  return <div className="consent-check">
    <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
    <label htmlFor={id}>
      {t('consent_before')} <a href={`${import.meta.env.BASE_URL}privacy`} target="_blank" rel="noopener noreferrer">{t('privacy_title')}</a> {t('consent_after')} *
    </label>
    {error && <small id={`${id}-error`} className="field-error" role="alert">{error}</small>}
  </div>
}
