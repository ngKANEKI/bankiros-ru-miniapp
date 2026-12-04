import { ArrowUpRight, Info, Newspaper, Rss } from 'lucide-react'
import { newsUpdates, officialFeeds } from '@/data/demo'

export function News() {
  return (
    <div className="page news-page">
      <div className="page-title-row">
        <div><span className="section-kicker">Новостной отдел</span><h1>Новости</h1><p>Честная история изменений концепта и официальные ленты, за которыми стоит следить.</p></div>
      </div>

      <section className="news-section" aria-label="Обновления концепта">
        <div className="section-heading"><div><span className="section-kicker"><Newspaper size={14} /> Обновления концепта</span><h2>Что изменилось в приложении</h2></div></div>
        <div className="news-timeline">
          {newsUpdates.map((item, index) => (
            <article className="news-item" key={`${item.date}-${index}`}>
              <div className="news-item-meta"><time>{item.date}</time><span className={`news-tag tag-${item.tag === 'Механика' ? 'mechanics' : item.tag === 'Данные' ? 'data' : 'ui'}`}>{item.tag}</span></div>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="news-section" aria-label="Официальные ленты">
        <div className="section-heading"><div><span className="section-kicker"><Rss size={14} /> Внешние источники</span><h2>Официальные ленты</h2></div></div>
        <div className="news-feeds">
          {officialFeeds.map((feed) => (
            <a className="news-feed" key={feed.url} href={feed.url} target="_blank" rel="noreferrer">
              <span><strong>{feed.name}</strong><small>{feed.description}</small></span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <div className="legal-note"><Info size={18} /><p>Лента не обновляется автоматически: это снимок изменений концепта на 03.12.2026. Собственных новостных публикаций приложение не выпускает — только ссылки на официальные источники.</p></div>
    </div>
  )
}
