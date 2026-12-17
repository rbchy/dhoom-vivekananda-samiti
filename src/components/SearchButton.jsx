import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'

// "Search" button beside the Help button on every page. It shows the word as well as the magnifier,
// so people who do not know the icon still find it. On the home page it opens the search box at once;
// on other pages it goes to the home page and opens the search box there (/?search=1).
export default function SearchButton({ t, onOpen }) {
  const inner = <><Search size={16} aria-hidden="true" /><span>{t('search_label')}</span></>
  const title = `${t('search_label')} ( / )`
  if (onOpen) return <button type="button" className="search-button" onClick={onOpen} title={title}>{inner}</button>
  return <Link to="/?search=1" className="search-button" title={title}>{inner}</Link>
}
