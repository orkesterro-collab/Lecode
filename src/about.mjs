import {icon, drawing} from './icons.mjs'
import {byId, originalBlock} from './wordpress.mjs'

// Years refer to the event or client letter, not the date of upload.
const history = [
  {
    year: 2013, title: 'Начало работы LE’CODE',
    text: 'С 2013 года помогаем строительным и производственным компаниям разобраться в требованиях к работам, материалам и квалификации специалистов.',
    photo: 'services/plans', link: '#company-info', label: 'Чем занимаемся сегодня'
  },
  {
    year: 2014, title: 'Новый офис в Минске',
    text: 'В июне команда переехала в бизнес-центр «Виктория Олимп» на проспекте Победителей, 103. В этом здании мы встречаемся с клиентами и сегодня.',
    photo: 'office', link: byId.get(764).path, label: 'Заметка о переезде'
  },
  {
    year: 2015, title: 'Сотрудничество с Ekobana',
    text: 'Начали оказывать юридические услуги литовской компании Ekobana. Через три года клиент прислал письмо с оценкой нашей совместной работы.',
    photo: 'services/contract', link: '/assets/letters/22.webp', label: 'Письмо Ekobana'
  },
  {
    year: 2016, title: 'Семинар МЧС',
    text: '31 марта по приглашению МЧС Беларуси наш представитель принял участие в семинаре. Обсуждали изменения в лицензировании работ по пожарной безопасности.',
    photo: 'content/035', link: byId.get(1219).path, label: 'Из архива новостей'
  },
  {
    year: 2017, title: 'Витебский мясокомбинат',
    text: 'Помогли предприятию подготовить документы для получения свидетельства о технической компетентности и аттестата соответствия в строительстве.',
    photo: 'services/quality', link: '/assets/letters/29.webp', label: 'Отзыв главного инженера'
  },
  {
    year: 2020, title: 'Письма клиентов',
    text: 'В декабре получили отзывы от «Энергопромавтоматики», «Стрэтакс», «Плутон Групп» и «СиманоГрупп». Клиенты отметили скорость работы и подробные консультации.',
    photos: ['letters/02','letters/01','letters/03','letters/04'], link: '/otzyivyi/', label: 'Посмотреть отзывы'
  },
  {
    year: 2025, title: 'Приборы для пожарной автоматики',
    text: 'Предложили подрядчикам взять в аренду комплект поверенных приборов для монтажа, наладки и обслуживания систем пожарной автоматики.',
    photo: 'services/meter', link: byId.get(2261).path, label: 'Состав комплекта'
  }
]

function milestone({year, title, text, photo, photos, link, label}) {
  const imagery = photos
    ? photos.map(path => `<img src="/assets/${path}.webp" loading="lazy" alt="">`).join('')
    : `<img src="/assets/${photo}.webp" loading="lazy" alt="">`
  return `<div class="milestone" id="story-${year}">
    <div class="story-visual${photos ? ' story-letters' : ''}">${imagery}</div>
    <div class="story-copy">
      <time datetime="${year}">${year}</time>
      <h3>${title}</h3><p>${text}</p>
      <a href="${link}">${label}${icon('next')}</a>
    </div>
  </div>`
}

const timeline = `<section id="history" aria-labelledby="history-title">
  <div class="history-heading">
    <h2 id="history-title">История LE’CODE</h2>
    <div class="history-controls" hidden>
      <button type="button" data-history-prev aria-label="Предыдущее событие">${icon('prev')}</button>
      <button type="button" data-history-next aria-label="Следующее событие">${icon('next')}</button>
    </div>
  </div>
  <div class="history-years" role="tablist" aria-label="Годы в истории компании" hidden>
    ${history.map(({year}) => `<button type="button" role="tab" id="year-${year}" aria-controls="story-${year}">${year}</button>`).join('')}
  </div>
  <div class="history-stories">${history.map(milestone).join('')}</div>
</section>`

export function companyStory(record, services, catalog, contact, consult) {
  const practices = [
    [1, 'Строительство', 'Помогаем подрядчикам и проектировщикам пройти аттестацию, проверяем документы и квалификацию специалистов.'],
    [2, 'Сертификация', 'Подбираем схему подтверждения соответствия для строительных работ и материалов, готовим документы к испытаниям.'],
    [16, 'Юридическое сопровождение', 'Проверяем договоры подряда и поставки, помогаем урегулировать споры и берём на себя текущие правовые вопросы.']
  ]
  return timeline + `<section id="company-info" aria-labelledby="company-title">
    <div class="company-summary">
      <div><h2 id="company-title">LE’CODE сегодня</h2>
        <p>Мы работаем с подрядчиками, проектировщиками, производителями и импортёрами. Можно обратиться с одной задачей или передать нам постоянное сопровождение компании.</p>
      </div>
      <p class="company-count"><strong>1 500<span>+</span></strong>компаний из Беларуси и других стран обращались к нам</p>
    </div>
    <div class="company-practices">
      ${practices.map(([i, title, text]) => `<a href="${services[i].path}">${drawing(i)}
        <h3>${title}${icon('next')}</h3><p>${text}</p></a>`).join('')}
    </div>
    <details class="company-details">
      <summary>Все направления и квалификация специалистов${icon('down')}</summary>
      <article>${originalBlock(record)}</article>
    </details>
    <div class="company-actions">
      ${consult()}<a class="text-link" href="${catalog}">Все услуги${icon('next')}</a>
      <a class="text-link" href="${contact}">Контакты${icon('next')}</a>
    </div>
  </section>`
}
