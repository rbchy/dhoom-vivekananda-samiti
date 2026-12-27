import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListMusic, Music, Pause, Play, Repeat, SkipBack, SkipForward } from 'lucide-react'
import Modal from './Modal'
import { PRAYERS } from '../prayers'
import '../prayer-player.css'

// "Prayer songs" button beside Help and Search on every page. It opens a player that goes through all the
// prayers from start to end, showing the words of the one playing. A prayer with the Samiti's own recording
// (prayer.audio in prayers.js) plays that; one without a recording yet shows its words while the Samiti's
// tanpura plays, for about as long as it takes to sing it, then moves on.
const BASE = import.meta.env.BASE_URL
const TANPURA = `${BASE}audio/abahan-sangeet-tanpura.mp3`
// seconds to stay on a prayer that has no recording: about six seconds a line, at least 40
export const readingTime = prayer => Math.max(40, (prayer.text || '').split('\n').filter(line => line.trim()).length * 6)

export default function PrayerMusicButton({ t }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className="prayer-music-button" onClick={() => setOpen(true)} title={t('pm_button')} aria-label={t('pm_button')}>
      <Music size={16} aria-hidden="true" /><span className="pm-word">{t('pm_button')}</span>
    </button>
    {open && <PrayerPlayer t={t} onClose={() => setOpen(false)} />}
  </>
}

function PrayerPlayer({ t, onClose }) {
  const audioRef = useRef(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [repeat, setRepeat] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const prayer = PRAYERS[index]
  const recorded = Boolean(prayer.audio)
  const total = recorded ? (audioRef.current?.duration || 0) : readingTime(prayer)

  const next = () => {
    if (index < PRAYERS.length - 1) setIndex(index + 1)
    else if (repeat) setIndex(0)
    else { setPlaying(false); setIndex(0) }
  }
  const previous = () => setIndex(index > 0 ? index - 1 : PRAYERS.length - 1)

  // a new prayer: start its sound from the beginning
  useEffect(() => {
    setElapsed(0)
    const audio = audioRef.current
    if (!audio) return
    const src = recorded ? `${BASE}${prayer.audio}` : TANPURA
    if (!audio.src.endsWith(src)) { audio.src = src; audio.load() } else if (recorded) audio.currentTime = 0
    audio.loop = !recorded
    if (playing) audio.play().catch(() => setPlaying(false))
  }, [index])

  // play / pause; other music on the page (welcome music, a prayer's own player) stops first
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      document.querySelectorAll('audio').forEach(other => { if (other !== audio) other.pause() })
      audio.play().catch(() => setPlaying(false))
    } else audio.pause()
  }, [playing])

  // a prayer with no recording moves on after its reading time
  useEffect(() => {
    if (!playing || recorded) return
    const timer = setInterval(() => setElapsed(seconds => seconds + 1), 1000)
    return () => clearInterval(timer)
  }, [playing, recorded, index])
  useEffect(() => { if (!recorded && elapsed >= readingTime(prayer)) next() }, [elapsed])

  // stop when the player is closed
  useEffect(() => () => audioRef.current?.pause(), [])

  const shown = Math.min(elapsed, total || 0)
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

  return <Modal title={t('pm_title')} onClose={onClose} closeLabel={t('close')}>
    <div className="prayer-player">
      <audio ref={audioRef} preload="none" onEnded={() => recorded && next()}
        onTimeUpdate={event => recorded && setElapsed(event.currentTarget.currentTime)} />
      <p className="pp-now">{t('pm_now')} · {index + 1} / {PRAYERS.length}</p>
      <h3 lang="bn">{prayer.title}</h3>
      {prayer.titleEn && <p className="pp-sub">{prayer.titleEn}{prayer.authorEn ? ` — ${prayer.authorEn}` : ''}</p>}
      {!recorded && <p className="pp-note">{t('pm_tanpura_note')}</p>}

      <div className="pp-progress" role="progressbar" aria-label={t('pm_progress')} aria-valuemin={0} aria-valuemax={Math.round(total) || 0} aria-valuenow={Math.round(shown)}>
        <span style={{ width: total ? `${(shown / total) * 100}%` : '0%' }} />
      </div>
      <p className="pp-time">{clock(shown)}{total ? ` / ${clock(total)}` : ''}</p>

      <div className="pp-controls">
        <button type="button" onClick={previous} aria-label={t('pm_prev')}><SkipBack size={22} /></button>
        <button type="button" className="pp-main" onClick={() => setPlaying(!playing)} aria-label={playing ? t('pm_pause') : t('pm_play')}>
          {playing ? <Pause size={28} /> : <Play size={28} />}<span>{playing ? t('pm_pause') : t('pm_play')}</span>
        </button>
        <button type="button" onClick={next} aria-label={t('pm_next')}><SkipForward size={22} /></button>
        <button type="button" className={repeat ? 'pp-repeat on' : 'pp-repeat'} onClick={() => setRepeat(!repeat)} aria-pressed={repeat} aria-label={t('pm_repeat')}><Repeat size={20} /></button>
      </div>

      {!prayer.text && <p className="pp-note">{t('pr_words_soon')}</p>}
      {prayer.listen && <a className="pp-listen" href={prayer.listen} target="_blank" rel="noopener noreferrer">▶ {t('pm_listen_belur')}</a>}
      {prayer.text && <div className="pp-words" lang="bn">
        {prayer.text.split(/\n\s*\n/).map((stanza, i) => <p key={i}>{stanza.split('\n').map((line, j) => <span key={j}>{line}</span>)}</p>)}
      </div>}

      <details className="pp-list">
        <summary><ListMusic size={18} aria-hidden="true" /> {t('pm_all')}</summary>
        <ol>{PRAYERS.map((item, i) => <li key={item.id}>
          <button type="button" aria-current={i === index ? 'true' : undefined} onClick={() => { setIndex(i); setPlaying(true) }}>
            <span lang="bn">{item.title}</span>{item.audio ? '' : <small> · {t('pm_words_only')}</small>}
          </button>
        </li>)}</ol>
      </details>
      <Link className="pp-page" to="/prayers" onClick={onClose}>{t('pm_open_page')} →</Link>
    </div>
  </Modal>
}
