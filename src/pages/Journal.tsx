import { useMemo, useState } from 'react'
import { ArrowUpRight, BookOpenText, Clock3, Search, ShieldCheck, X } from 'lucide-react'
import { articles } from '@/data/demo'
import type { Article } from '@/types/demo'

export function Journal({ onArticle }: { onArticle: (article: Article) => void }) {
  const [topic, setTopic] = useState('all')
  const [query, setQuery] = useState('')
  const topics = [...new Set(articles.map((article) => article.category))]
  const visible = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('ru-RU')
    return articles.filter((article) => {
      if (topic !== 'all' && article.category !== topic) return false
      if (!normalized) return true
      return [article.category, article.title, article.excerpt, article.intro, ...article.sections.flatMap((section) => [section.heading, section.text])].join(' ').toLocaleLowerCase('ru-RU').includes(normalized)
    })
  }, [topic, query])

  return (
    <div className="page journal-page">
      <div className="page-title-row"><div><span className="section-kicker">Финансовый журнал</span><h1>Сложные условия — ясным языком</h1><p>Методические материалы о расчётах, договорах и планировании. Без новостного шума и выдуманных обзоров рынка.</p></div><BookOpenText size={34} /></div>
      <div className="journal-editorial-note"><ShieldCheck size={19} /><p>Каждый материал объясняет методику и ограничения. Это не индивидуальные рекомендации и не подбор под банковское одобрение.</p></div>
      <label className="catalog-search journal-search"><Search size={19} /><span className="sr-only">Поиск по журналу</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Например, досрочное погашение" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Очистить поиск по журналу"><X size={18} /></button>}</label>
      <div className="category-scroll journal-topics" aria-label="Темы журнала"><button type="button" className={topic === 'all' ? 'is-active' : ''} onClick={() => setTopic('all')}>Все материалы</button>{topics.map((item) => <button type="button" key={item} className={topic === item ? 'is-active' : ''} onClick={() => setTopic(item)}>{item}</button>)}</div>
      {visible.length ? <div className="journal-grid">{visible.map((article, index) => <button className={`journal-card accent-${article.accent ?? ['mint', 'lavender', 'peach', 'sage'][index % 4]}`} type="button" key={article.id} onClick={() => onArticle(article)}><span className="journal-card-meta">{article.category}<ArrowUpRight size={19} /></span><strong>{article.title}</strong><p>{article.excerpt}</p><span className="journal-card-footer"><span><Clock3 size={15} />{article.readTime}</span><span>{article.author ?? 'Редакция проекта'}</span></span></button>)}</div> : <div className="empty-state"><Search size={30} /><h2>Материал не найден</h2><p>Попробуйте более короткий запрос или выберите все темы.</p><button className="button button-primary" type="button" onClick={() => { setTopic('all'); setQuery('') }}>Показать весь журнал</button></div>}
    </div>
  )
}
