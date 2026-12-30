import { useEffect, useRef, useState } from 'react'
import { Music2, Pause, Play } from 'lucide-react'

// The home page's music player (bottom right). It never starts by itself: the music stays paused
// until the visitor presses Play. It fades in softly, plays once, and can be paused any time.
export default function WelcomeBhajan({ url, title, t, label }) {
  const audioRef = useRef(null)
  const fadeRef = useRef(null)
  const [state, setState] = useState('paused') // paused | playing | ended

  function fadeIn(audio) {
    clearInterval(fadeRef.current)
    audio.volume = 0
    fadeRef.current = setInterval(() => {
      audio.volume = Math.min(0.45, audio.volume + 0.03)
      if (audio.volume >= 0.45) clearInterval(fadeRef.current)
    }, 200)
  }

  async function start() {
    const audio = audioRef.current
    if (!audio) return
    try { await audio.play(); fadeIn(audio); setState('playing') } catch { setState('paused') }
  }

  useEffect(() => () => clearInterval(fadeRef.current), [])

  function toggle() {
    const audio = audioRef.current
    if (!audio) return
    if (state === 'playing') { audio.pause(); clearInterval(fadeRef.current); setState('paused') }
    else { if (state === 'ended') audio.currentTime = 0; start() }
  }

  if (!url) return null
  const playing = state === 'playing'
  return <div className={`welcome-bhajan ${state}`}>
    <audio ref={audioRef} src={url} preload="none" onEnded={() => setState('ended')} />
    <button type="button" onClick={toggle} title={playing ? t('bhajan_pause') : t('bhajan_play')}>
      <span className="visually-hidden">{playing ? t('bhajan_pause') : t('bhajan_play')}: </span>
      <span className="welcome-bhajan-icon">{playing ? <Pause size={16} /> : <Play size={16} />}</span>
      <span className="welcome-bhajan-text">
        <small><Music2 size={12} /> {label || t('bhajan_label')}</small>
        <strong>{title || label || t('bhajan_label')}</strong>
      </span>
      {playing && <span className="welcome-bhajan-bars" aria-hidden="true"><i /><i /><i /></span>}
    </button>
  </div>
}
