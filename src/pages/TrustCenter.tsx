import { ArrowRight, Calculator, Check, ChevronRight, Database, Eye, FileLock2, Landmark, ShieldCheck } from 'lucide-react'
import { articles, datasetLabel, offers } from '@/data/demo'
import type { ViewId } from '@/types/demo'

const principles = [
  { icon: <Database size={21} />, title: 'Реальные продукты и источники', text: `${offers.length} предложений существующих организаций. В карточке есть официальная страница и дата проверки; неизвестные параметры не заполняются догадками.` },
  { icon: <Calculator size={21} />, title: 'Вычисления вместо картинок', text: 'Платежи, переплата, остаток долга и накопления рассчитываются из введённых параметров.' },
  { icon: <FileLock2 size={21} />, title: 'Минимум данных', text: 'Для сценариев не нужны паспорт, СНИЛС, реквизиты карты или реальные контактные данные.' },
  { icon: <Eye size={21} />, title: 'Видимые ограничения', text: 'Допущения стоят рядом с результатом, а региональные и договорные ограничения не прячутся за рекламным обещанием.' },
]

export function TrustCenter({ onNavigate }: { onNavigate: (view: ViewId) => void }) {
  return (
    <div className="page trust-page">
      <div className="page-title-row"><div><span className="section-kicker">Центр методологии</span><h1>Доверие начинается с проверяемого</h1><p>Показываем, откуда берётся каждый результат, что приложение хранит и какие возможности ещё требуют серверной интеграции.</p></div><ShieldCheck size={36} /></div>
      <section className="trust-status-panel"><div><span className="status-dot" />Текущий контур: неофициальный интерфейсный прототип</div><p>{datasetLabel}. Каталог реальный, но приложение не является официальным продуктом перечисленных организаций.</p></section>
      <section className="trust-principles">{principles.map((principle) => <article key={principle.title}>{principle.icon}<h2>{principle.title}</h2><p>{principle.text}</p></article>)}</section>

      <section className="methodology-layout">
        <div className="methodology-intro"><span className="section-kicker">Методика расчётов</span><h2>Формулы можно проверить</h2><p>Калькуляторы используют открытые математические модели. В интерфейсе нет скрытого скоринга, случайных одобрений или подгонки результата под выбранный продукт.</p><button className="button button-primary" type="button" onClick={() => onNavigate('services')}>Открыть калькуляторы <ArrowRight size={18} /></button></div>
        <div className="methodology-accordion">
          <details open><summary>Аннуитетный кредит<ChevronRight size={18} /></summary><p>Регулярный платёж рассчитывается по месячной ставке и сроку. Каждый месяц проценты вычисляются от остатка долга, а оставшаяся часть платежа уменьшает основной долг.</p></details>
          <details><summary>Дифференцированный кредит<ChevronRight size={18} /></summary><p>Основной долг делится на равные части. Проценты зависят от текущего остатка, поэтому платёж постепенно уменьшается.</p></details>
          <details><summary>Досрочное погашение<ChevronRight size={18} /></summary><p>Регулярный дополнительный взнос направляется на основной долг. Модель сохраняет расчётный аннуитет и сокращает срок. Правила конкретного банка могут отличаться.</p></details>
          <details><summary>Вклад и финансовая цель<ChevronRight size={18} /></summary><p>Используется месячная ставка «годовая ÷ 12». Пополнение происходит в конце месяца. Налоги, инфляция и изменение ставки не учитываются.</p></details>
          <details><summary>Рефинансирование<ChevronRight size={18} /></summary><p>Текущий и новый сценарии считаются от одного остатка долга. Указанные расходы на переход добавляются к новому сценарию. Прошлые выплаты не входят в сравнение будущих.</p></details>
          <details><summary>Курсы валют<ChevronRight size={18} /></summary><p>Конвертер использует зафиксированные официальные курсы ЦБ РФ на 03.12.2026: 1 USD = 83,0426 ₽, 1 EUR = 90,5746 ₽, 1 CNY = 12,4308 ₽. Онлайн-обновление не подключено.</p></details>
        </div>
      </section>

      <section className="trust-boundaries">
        <div><span className="section-kicker">Честные границы</span><h2>Чего приложение не делает</h2></div>
        <ul>
          <li><Check size={18} /><span><strong>Не принимает решение за банк.</strong> Никакого скоринга, вероятности одобрения или персонального лимита.</span></li>
          <li><Check size={18} /><span><strong>Не имитирует заявку.</strong> Оформление открывается на официальном сайте организации, без локального статуса «отправлено».</span></li>
          <li><Check size={18} /><span><strong>Не выдаёт Bankiros.ru за эмитента.</strong> Криптокарта принадлежит указанному провайдеру и зависит от юрисдикции, KYC и правил программы.</span></li>
          <li><Check size={18} /><span><strong>Не подменяет курс продавца.</strong> Курсы ЦБ РФ справочные; финансовые сервисы могут применять собственный курс и комиссии.</span></li>
          <li><Check size={18} /><span><strong>Не синхронизирует данные.</strong> Сохранения существуют только в текущем браузере.</span></li>
        </ul>
      </section>

      <section className="production-roadmap"><Landmark size={26} /><div><span className="section-kicker">Следующий технический контур</span><h2>Что отделяет прототип от production</h2><p>Серверная проверка Telegram initData, официальные партнёрские API, регулярная актуализация условий, защищённая передача заявок, мониторинг, юридическая проверка и права на использование брендов.</p><button className="text-button" type="button" onClick={() => onNavigate('journal')}>Читать методические материалы · {articles.length} <ArrowRight size={17} /></button></div></section>
    </div>
  )
}
