import {icon, drawing} from './icons.mjs'
import {anchor} from './rates.mjs'

const ratesInfo = {
  LC10: [1,'Проверим готовность компании, соберём и подадим документы. Поможем расширить перечень работ или повысить категорию.'],
  LC09: [12,'Определим, какие специалисты нужны для ваших видов работ, и рассчитаем расходы на получение аттестата.'],
  LC11: [5,'Сверим образование и стаж сотрудника с требованиями по специализации. Подготовим и подадим документы на экзамен.']
}
const tasks = [
  ['pervichnaya','Получить первый аттестат',[
    'Какие работы выполняете и кем выступаете по договору, например генподрядчиком или субподрядчиком.',
    'На каких объектах уже работали и какой у них класс сложности, если он известен.',
    'Кто из специалистов есть в штате и какие аттестаты у них уже есть.'
  ]],
  ['rasshirenie','Добавить работы или повысить категорию',[
    'Какая категория и какие виды работ указаны в действующем аттестате.',
    'Какие работы планируете добавить или на какую категорию претендуете.',
    'Какие объекты завершили и кто из специалистов участвовал в этих работах.'
  ]],
  ['prodlenie','Пройти повторную аттестацию',[
    'Когда заканчивается срок действия аттестата.',
    'Какие виды работ хотите сохранить, добавить или исключить.',
    'Что изменилось в составе специалистов и какие проекты вы завершили с прошлой аттестации.'
  ]],
  ['spetsialisty','Аттестовать специалиста',[
    'Должность сотрудника и направление, по которому нужен квалификационный аттестат.',
    'Специальность по диплому и стаж работы по профилю.',
    'Сведения о действующем квалификационном аттестате, если он есть.'
  ]]
]
const steps = [
  ['Уточняем задачу','Разбираем ваши виды работ и требования к организации или специалисту. Согласуем объём услуг, стоимость и сроки в договоре.'],
  ['Проверяем документы','Сверяем опыт, квалификацию и подтверждающие документы. Объясняем, чего не хватает и как это исправить.'],
  ['Готовим и подаём комплект','Заполняем заявление, собираем приложения и передаём документы в РУП «Белстройцентр».'],
  ['Отвечаем на замечания','Если при рассмотрении возникают вопросы, уточняем сведения у вас и готовим ответ. Экзамен специалист сдаёт лично.']
]
const cases = [
  ['39.webp','Два аттестата с первой подачи',
    'Компания дважды обращалась за подготовкой документов для аттестации строительной организации.',
    '«Оба аттестата при содействии ООО „ЛЕКОД“ наша организация получила с первого раза».'],
  ['17.webp','Расширение перечня работ',
    'Компания планировала расширить область действия аттестата и повысить категорию до третьей. Специалисты LE’CODE проконсультировали заказчика и подготовили комплект документов.']
]
const questions = [
  ['Как понять, нужна ли аттестация для наших работ?',
    'Расскажите, что вы делаете на объекте, в какой роли выступаете по договору и какой у объекта класс сложности. Например, для монтажа сетей важно уточнить, какие это сети и где они проходят. Сопоставим ваши работы с действующим перечнем.'],
  ['Чем отличается аттестация организации от аттестации специалиста?',
    'Организация или ИП получает аттестат соответствия на определённые виды деятельности. Специалист получает личный квалификационный аттестат по своей специализации и сам сдаёт экзамен. Для заявки организации могут понадобиться аттестаты её сотрудников.'],
  ['Можно ли получить аттестат за пять дней?',
    'От пяти дней занимает подготовка документов в LE’CODE. Если нужно найти специалистов или собрать подтверждения опыта, потребуется больше времени. Рассмотрение заявления проходит отдельно. Решение о выдаче принимает Минстройархитектуры.'],
  ['Что делать, если срок аттестата заканчивается?',
    'Заранее проверьте дату окончания, перечень работ и состав команды. Поможем подготовиться к получению нового аттестата. Ежегодное подтверждение соответствия не продлевает срок действия текущего.'],
  ['Что делать, если в штате не хватает специалистов?',
    'Сначала проверим, подходят ли уже работающие у вас сотрудники по образованию и стажу. Если нужна дополнительная квалификация, поможем подготовить документы к экзамену или подобрать аттестованного специалиста.']
]
const arrow = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const render = (arr,fn) => arr.map(fn).join('')
export function attestation({title,breadcrumbs,rows,price,priceLink,escape,reviews,letters,letterViewer,more,original,phoneLink,telegram,email}) {
  const base = rows.find(row=>row.key==='LC10')
  return `<div class="att">
  <section class="att-hero" aria-labelledby="att-heading">
    <div class="att-photo"><img src="/assets/engineer.webp" alt="" width="1536" height="1024" fetchpriority="high"></div>
    <div class="wrap">${breadcrumbs}
      <div class="att-copy">
        <h1 id="att-heading">${escape(title).replace(' в ', ' в ')}</h1>
        <p>Проверим квалификацию команды, подготовим и подадим документы в Белстройцентр. Работаем с организациями, ИП и специалистами по всей Беларуси.</p>
        <dl class="att-facts">
          <div><dt>Для организации</dt><dd data-start-price>${escape(base.amount)}</dd></div>
          <div><dt>Подготовка документов</dt><dd>от 5 дней</dd></div>
        </dl>
        <div class="att-actions"><a class="btn primary" href="#zayavka"><span>Получить консультацию</span> ${arrow}</a>
          <a class="btn outline" href="#stoimost">Все цены ${icon('down')}</a></div>
      </div>
    </div>
  </section>
  <section class="wrap att-section" id="stoimost">
    <div class="section-title"><h2>Стоимость услуг</h2><a class="text-link" href="${priceLink}">Прайс-лист ${arrow}</a></div>
    <div class="att-prices">${render(rows,({name,key,amount})=>{
      const [symbol,summary]=ratesInfo[key]
      return `<a class="att-rate" data-rate="${key}" href="${price}#${anchor(key)}">
        ${drawing(symbol)}<h3 data-rate-name>${escape(name)}</h3>
        <p>${summary}</p><div><strong data-rate-price>${escape(amount)}</strong>${arrow}</div></a>`
    })}</div>
  </section>
  <div class="att-band"><div class="wrap att-section att-split">
    <section id="dokumenty">
      <h2>Что подготовить</h2>
      <p>Выберите задачу. Для первой консультации достаточно кратких сведений, без сканов документов.</p>
      ${render(tasks,([id,name,items],i)=>`<details class="att-fold att-task" id="${id}" name="task"${i===0?' open':''}>
        <summary>${name}</summary>
        <ul>${render(items,s=>`<li>${s}</li>`)}</ul>
        <a class="att-choose" href="#zayavka">Обсудить эту задачу ${arrow}</a>
      </details>`)}
    </section>
    <section id="etapy"><h2>Как мы работаем</h2>
      <ol class="att-steps">${render(steps,([heading,text],i)=>`<li><span aria-hidden="true">0${i+1}</span><div><h3>${heading}</h3><p>${text}</p></div></li>`)}</ol>
    </section>
  </div></div>
  <section class="wrap att-section" id="otzyvy">
    <div class="section-title"><h2>Опыт клиентов</h2><a class="text-link" href="${letters}">Все отзывы ${arrow}</a></div>
    <p>С нашей помощью аттестацию прошли более 850 строительных организаций.</p>
    <div class="att-cases">${render(cases,([file,heading,info,quote],i)=>{
      const client=reviews.find(r=>r.file===file).title
      return `<div class="att-case">
        <a class="att-letter" data-letter="${i}" href="/assets/letters/${file}" aria-label="Открыть письмо ${escape(client)}">
          <img src="/assets/letters/${file}" alt="" width="${file==='39.webp'?1163:1131}" height="1600" loading="lazy">${icon('zoom')}<span>${escape(client)}</span></a>
        <div><h3>${heading}</h3><p>${info}</p>${quote?`<blockquote>${quote}</blockquote>`:''}<b>${escape(client)}</b></div>
      </div>`
    })}</div>
    ${letterViewer}
  </section>
  <section class="wrap att-section att-faq" id="voprosy">
    <div><h2>Частые вопросы</h2><a class="text-link" href="#zayavka">Задать свой вопрос ${arrow}</a></div>
    <div>${render(questions,([q,a],i)=>`<details class="att-fold"><summary>${q}</summary><p>${a}</p>${i===3?'<a class="att-choose" href="#prodlenie">Что подготовить '+arrow+'</a>':''}</details>`)}
    </div>
  </section>
  <section class="att-contact cta" aria-labelledby="zayavka">
    <div class="wrap att-split">
      <div><h2 id="zayavka">Обсудим вашу задачу?</h2>
        <p>Уточним, какие документы нужны, сколько времени займёт подготовка и во сколько она обойдётся.</p>
        ${phoneLink}<a class="att-email" href="mailto:${email}">${email}</a>
      </div>
      <form class="att-form" hidden>
        <label for="att-topic">Ваша задача</label>
        <select id="att-topic"><option value="">Уточнить, нужна ли аттестация</option>
          ${render(tasks,([id,name])=>`<option value="${id}">${name}</option>`)}
          <option value="smeta">Рассчитать затраты на аттестацию</option>
        </select>
        <label for="att-text">Подробности <span>по желанию</span></label>
        <textarea id="att-text" rows="3" maxlength="320" placeholder="Например, мы монтируем вентиляцию в Минске. Хотим добавить этот вид работ в аттестат."></textarea>
        <div class="att-actions">
          <a class="btn primary" data-channel="telegram" href="${telegram}" target="_blank" rel="noopener noreferrer">${icon('send')} В Telegram</a>
          <a class="btn outline" data-channel="mail" href="mailto:${email}">${icon('mail')} На почту</a>
          <button type="button" class="att-copy-btn">${icon('copy')} Скопировать</button>
        </div>
        <small>Откроется черновик сообщения. Проверьте текст и отправьте его в выбранном приложении.</small>
        <output aria-live="polite"></output>
      </form>
      <noscript><a class="btn primary" href="${telegram}">Написать в Telegram</a></noscript>
    </div>
  </section>
  <div class="wrap att-more">
    <details class="att-fold" id="opisanie"><summary>Подробное описание и перечень работ</summary>
      <article><p class="notice">Архивный материал. Перечень работ и требования могли измениться. Перед подачей уточните их у специалиста.</p>${original}</article>
    </details>
    <details class="att-fold"><summary>Материалы и связанные услуги</summary>${more}</details>
  </div>
</div>`
}
