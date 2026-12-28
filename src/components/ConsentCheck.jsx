// "I have read the privacy policy and agree…" — required on forms that ask for personal details.
// The policy opens in a new tab so the half-filled form is not lost.
export default function ConsentCheck({ id, checked, onChange, error, t }) {
  return <div className="consent-check">
    <label htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {' '}{t('consent_before')} <a href={`${import.meta.env.BASE_URL}privacy`} target="_blank" rel="noopener noreferrer">{t('privacy_title')}</a> {t('consent_after')} *
    </label>
    {error && <small id={`${id}-error`} className="field-error" role="alert">{error}</small>}
  </div>
}
