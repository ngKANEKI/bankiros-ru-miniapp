import { useState } from 'react'
import { ArrowUpRight, Bug, Check, ChevronRight, Copy, Headset, Info, Send } from 'lucide-react'
import { botInfo, supportFaq } from '@/data/demo'

interface SupportProps {
  onNotify: (message: string) => void
}

export function Support({ onNotify }: SupportProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [reportSent, setReportSent] = useState(false)

  const copyReport = async () => {
    const report = [
      'Отчёт о проблеме · концепт Bankiros.ru',
      'Версия интерфейса: 4.2 (VERIFIED)',
      `Дата: ${new Date().toLocaleString('ru-RU')}`,
      `Экран: ${window.location.href}`,
      'Опишите проблему: ',
    ].join('\n')
    try {
      await navigator.clipboard.writeText(report)
      setReportSent(true)
      onNotify('Текст отчёта скопирован — вставьте его в сообщение боту')
    } catch {
      onNotify('Не удалось скопировать. Долгое нажатие на текст отчёта — и скопируйте вручную.')
    }
  }

  return (
    <div className="page support-page">
      <div className="page-title-row">
        <div><span className="section-kicker">Связь и помощь</span><h1>Поддержка</h1><p>Контакты концепта и честные ответы на частые вопросы.</p></div>
      </div>

      <section className="support-contact-card" aria-label="Контакты для связи">
        <div className="support-contact-head">
          <span className="support-contact-icon"><Headset size={24} /></span>
          <div><span>Контакты для связи</span><strong>Поддержка концепта</strong></div>
        </div>
        <a className="support-bot-row" href={botInfo.url} target="_blank" rel="noreferrer">
          <Send size={20} aria-hidden="true" />
          <span><strong>Telegram-бот · {botInfo.displayName}</strong><small>{botInfo.username} · открывается в Telegram</small></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <p className="support-bot-note">{botInfo.note}</p>
        <a className="support-site-link" href="https://bankiros.ru/" target="_blank" rel="noreferrer">
          <span><strong>Bankiros.ru</strong><small>Официальный сайт · внешний переход</small></span>
          <ChevronRight size={17} aria-hidden="true" />
        </a>
      </section>

      <section className="news-section" aria-label="Частые вопросы">
        <div className="section-heading"><div><span className="section-kicker">FAQ</span><h2>Частые вопросы</h2></div></div>
        <div className="faq-list">
          {supportFaq.map((item, index) => {
            const open = openIndex === index
            return (
              <div className={`faq-item ${open ? 'is-open' : ''}`} key={item.question}>
                <button type="button" onClick={() => setOpenIndex(open ? null : index)} aria-expanded={open}>
                  <span>{item.question}</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
                {open && <p>{item.answer}</p>}
              </div>
            )
          })}
        </div>
      </section>

      <section className="support-report" aria-label="Сообщить о проблеме">
        <div><Bug size={21} /><span><strong>Нашли ошибку?</strong><small>Сформируем текст отчёта — без скрытой отправки данных</small></span></div>
        <button className="button button-secondary" type="button" onClick={() => void copyReport()}>
          {reportSent ? <Check size={18} /> : <Copy size={18} />} {reportSent ? 'Отчёт скопирован' : 'Скопировать отчёт'}
        </button>
      </section>

      <div className="legal-note"><Info size={18} /><p>Кнопка отчёта копирует текст в буфер обмена — ничего не отправляется без вашего действия. Это не эмуляция службы поддержки, а честный способ передать детали проблемы.</p></div>
    </div>
  )
}
