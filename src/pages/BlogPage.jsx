import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MessagesSquare, Mic } from 'lucide-react'
import SubPageShell, { useSubPage, PageBanner } from '../components/SubPageShell'
import BlogForm, { KINDS, kindLabel } from '../components/BlogForm'
import WelcomeBhajan from '../components/WelcomeBhajan'
import { supabase } from '../lib/supabaseClient'
import { PRAYERS } from '../prayers'
import '../forms.css'
import '../visits.css'
import '../smriti.css'
import '../calendar.css'
import '../prayers.css'

// Public page: /blog — devotees' memories of the Samiti, comments and advice, typed or spoken (form: components/BlogForm).
// New posts show here only after an admin approves them (Admin → Disciples & Blog).
// When the page opens it plays the Abahan Sangeet of Sri Ramakrishna, if the admin has set its link
// (Admin → Temple Info: site settings blog_abahan_url / blog_abahan_title). Until a recording is set, a calm
// tanpura drone with a soft temple bell is played (public/audio/abahan-sangeet-tanpura.mp3 — made for the Samiti, free of rights).
const DEFAULT_ABAHAN = { url: `${import.meta.env.BASE_URL}audio/abahan-sangeet-tanpura.mp3`, en: 'Tanpura and temple bell', bn: 'তানপুরা ও ঘণ্টাধ্বনি' }

export default function BlogPage() {
  const page = useSubPage('bl_title')
  const { t, locale, language } = page
  const [posts, setPosts] = useState(undefined)
  const [show, setShow] = useState('all')
  const [abahan, setAbahan] = useState(null)

  useEffect(() => {
    supabase.from('site_settings').select('key,value_en,value_bn').in('key', ['blog_abahan_url', 'blog_abahan_title'])
      .then(({ data }) => {
        const map = Object.fromEntries((data || []).map(row => [row.key, row]))
        const url = map.blog_abahan_url?.value_en
        if (url) setAbahan({ url, title: (language === 'bn' ? map.blog_abahan_title?.value_bn : null) || map.blog_abahan_title?.value_en || map.blog_abahan_title?.value_bn || '' })
        else setAbahan({ url: DEFAULT_ABAHAN.url, title: language === 'bn' ? DEFAULT_ABAHAN.bn : DEFAULT_ABAHAN.en })
      })
    supabase.from('blog_posts').select('id,author_name,place,kind,prayer_id,language,message,audio_url,created_at').eq('status', 'approved').order('created_at', { ascending: false })
      .then(({ data, error }) => setPosts(error ? [] : data || []))
  }, [])

  const prayerName = id => PRAYERS.find(p => p.id === id)?.title
  const date = value => new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
  const shown = (posts || []).filter(p => show === 'all' || p.kind === show)

  return <SubPageShell page={page} className="bl-page">
    <PageBanner src="images/ramakrishna-mandir.webp" alt={t('brand_name')} framed fill="#f6e3c4" />
    <section className="cal-hero">
      <span className="section-eyebrow">{t('pr_title')}</span>
      <h1><MessagesSquare size={34} /> {t('bl_title')}</h1>
      <p>{t('bl_intro')}</p>
    </section>
    <main className="bl-main">
      <Link className="sub-back" to="/prayers"><ArrowLeft size={17} /> {t('pr_back')}</Link>
      {posts?.length > 0 && <div className="bl-filter" role="group" aria-label={t('bl_show')}>
        {['all', ...KINDS].map(key => <button type="button" key={key} aria-pressed={show === key} className={show === key ? 'active' : ''} onClick={() => setShow(key)}>
          {key === 'all' ? t('bl_all') : kindLabel(t, key)} ({key === 'all' ? posts.length : posts.filter(p => p.kind === key).length})
        </button>)}
      </div>}
      <section className="bl-list" aria-label={t('bl_title')}>
        {posts === undefined && <p className="bl-empty">{t('hv_loading')}</p>}
        {posts?.length === 0 && <p className="bl-empty">{t('bl_empty')}</p>}
        {shown.map(post => <figure key={post.id} className={`bl-post ${post.kind}`}>
          <header>
            <strong>{post.author_name}</strong>
            {post.place && <span>· {post.place}</span>}
            <span className="bl-tag">{kindLabel(t, post.kind)}</span>
            {prayerName(post.prayer_id) && <span lang="bn">· {prayerName(post.prayer_id)}</span>}
            <time dateTime={post.created_at}>· {date(post.created_at)}</time>
          </header>
          {post.audio_url && <div className="bl-audio"><Mic size={16} aria-hidden="true" /><audio controls preload="none" src={post.audio_url} aria-label={`${t('bl_voice')} — ${post.author_name}`} /></div>}
          {post.message && <blockquote lang={post.language || undefined}>{post.message}</blockquote>}
        </figure>)}
      </section>
      <BlogForm t={t} language={language} />
    </main>
    {abahan && <WelcomeBhajan url={abahan.url} title={abahan.title} t={t} label={t('bl_abahan')} storageKey="dvs-abahan-stopped" />}
  </SubPageShell>
}
