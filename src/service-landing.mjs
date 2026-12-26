import {readFileSync} from 'node:fs'
import {icon,drawing} from './icons.mjs'
import {anchor} from './rates.mjs'
import {attestation} from './attestation.mjs'

const copy = {attestatsiya:attestation}
for(const file of ['construction','industry','standards']){
  const entries = JSON.parse(readFileSync(new URL('../data/landing-'+file+'.json',import.meta.url),'utf8'))
  for(const [slug,entry] of Object.entries(entries)){
    if(copy[slug] || entry.tasks.length<2 || entry.steps.length<3 || entry.faq.length<3 || !entry.example)
      throw Error('Check service copy: '+slug)
    copy[slug]=entry
  }
}

// IDs refer to the original service, independent of its position in the menu.
// Feature labels identify the scope of the first linked rate, not the cheapest item.
const features = {
  364: ['plans','Получение свидетельства','Работы и продукция для оценки'],
  798: ['engineer','Для организации','Направления аттестации',['от 5 дней','Подготовка документов']],
  103: ['concrete','Материалы и изделия','Строительно-монтажные работы'],
  1230:['welding','Сопровождение оценки','Что проверим на производстве'],
  47:  ['contract','Лицензия МВД','Направления лицензирования'],
  1884:['team','Подбор персонала','Кого подбираем'],
  577: ['motor','Сертификаты и декларации','Как готовим серийный выпуск'],
  422: ['safety','Документы по охране труда','Документы и процедуры'],
  1265:['architecture','Вступление в СРО','Какие проекты сопровождаем',['3–10 дней','Подготовка документов']],
  1176:['laboratory','Аккредитация лаборатории','Примеры испытаний и измерений'],
  416: ['quality','Внедрение системы','Как внедряем систему качества'],
  1738:['factory','Сертификаты БелТПП','Как проходит экспертиза'],
  1782:['panels','Стоимость сопровождения','Когда стоит проверить материал'],
  1537:['facade','Стоимость сопровождения','С какой продукцией работаем'],
  49:  ['cargo','Консультация по импорту','Подготовка к отгрузке'],
  937: ['recycling','Стоимость сопровождения','Какие документы подготовим'],
  58:  ['office','Стоимость обслуживания','Какие задачи можно передать'],
  2261:['meter','Аренда комплекта','Для каких систем подберём приборы'],
  789: ['team','Для организации','Направления аттестации'],
  221: ['plans','Стоимость сопровождения','Документы для оценки работ'],
  1051:['fire','Подготовка документов','Работы и услуги в области пожарной безопасности'],
  1064:['contract','Подготовка документов','Направления охранной деятельности'],
  553: ['switchboard','Оценка соответствия','Примеры оборудования'],
  576: ['factory','Оценка соответствия','Какие машины рассматриваем'],
  2221:['switchboard','Оценка соответствия','Сведения об оборудовании'],
  1618:['content/053','Оценка соответствия','Дорожные материалы и изделия'],
  2228:['content/104','Оценка соответствия','Транспорт и комплектующие'],
  561: ['meter','Оценка соответствия','Примеры техники'],
  1772:['switchboard','Стоимость сопровождения','Группы продукции'],
  1768:['content/068','Стоимость сопровождения','Виды питьевой воды']
}
export function pagePhoto(id) {
  const value=features[id][0]
  return ['architecture','cargo','engineer','office'].includes(value)||value.includes('/') ? value : 'services/'+value
}

// Each summary describes the work explicitly mentioned in the corresponding published letter.
const proof = {
  14:['Аккредитация лаборатории','Клиент обратился за сопровождением аккредитации лаборатории. В отзыве он отдельно отметил подробные консультации и оперативную работу специалистов.'],
  18:['Сертификаты и аттестаты','Строительная компания обратилась за помощью в получении сертификатов и аттестатов соответствия. В письме заказчик отмечает соблюдение сроков.'],
  19:['Инспекционный контроль','Для предприятия обновили систему менеджмента качества по СТБ ISO 9001-2015 и помогли пройти ежегодный инспекционный контроль.'],
  20:['Сопровождение строительной компании','Компания поручила LE’CODE подготовку документов на строительные работы и обновление системы менеджмента качества.'],
  22:['Сотрудничество с зарубежной компанией','В письме компания из Литвы рассказывает о работе с LE’CODE по нескольким договорам с 2015 года.'],
  23:['Работа с производителем','Предприятие отметило, что специалисты LE’CODE оперативно решали вопросы и соблюдали сроки.'],
  25:['Свидетельство и сертификаты','Помогли получить свидетельство технической компетентности и сертификаты соответствия. Во время оформления специалисты разъясняли возникающие вопросы.'],
  26:['Подготовка к проверкам','Команде заказчика помогли внедрить систему менеджмента качества, получить свидетельство технической компетентности и пройти плановые проверки.'],
  29:['Документы для строительных работ','Предприятие обратилось за свидетельством технической компетентности и аттестатом соответствия. В письме заказчик отметил работу со срочными запросами.'],
  31:['Аттестация в строительстве','Специалисты LE’CODE помогли подготовить пакет документов для получения аттестата соответствия.'],
  33:['Внешнеэкономическая деятельность','Компания обращалась за консультациями по международной торговле, выполнению работ и оказанию услуг.'],
  35:['Строительство и проектирование','Заказчик обратился за аттестатами для строительства объектов и разработки отдельных разделов проектной документации.'],
  37:['Испытательное подразделение','Подготовили документы для получения свидетельства технической компетентности испытательного подразделения и сертификатов на работы.'],
  41:['Оценка производственного контроля','Клиент поручил LE’CODE сопровождение оценки технической компетентности системы производственного контроля.'],
  43:['Документы для выполнения работ','Клиенту помогли подготовить документы для испытательного подразделения, получить сертификаты соответствия и внедрить систему менеджмента качества.'],
  45:['Сопровождение предприятия','Помимо подготовки документов для аттестации, специалисты консультировали предприятие по вопросам его хозяйственной деятельности.']
}
const evidence = {
  364:[41,29],103:[25,43],1230:[37,23],47:[25,20],1884:[35,45],577:[33,23],422:[20,26],
  1265:[35,33],1176:[14,37],416:[19,26],1738:[23,33],1782:[25,37],1537:[22,23],
  49:[33,22],937:[23,29],58:[45,22],2261:[37,14],789:[35,31],221:[18,43],1051:[20,37],1064:[45,20]
}
const quotes = id => (evidence[id]||[33,23]).map(n=>[n+'.webp',...proof[n]])
const arrow = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const render = (arr,fn) => arr.map(fn).join('')

export function serviceLanding({s,photo,breadcrumbs,rows,price,priceLink,descriptions,escape,reviews,letters,letterViewer,related,children,original,stamp,phoneLink,telegram,email}) {
  const data = copy[s.slug]
  if(!data)throw Error('Missing service landing: '+s.slug)
  const {id,title:sourceTitle}=s.original
  const [,scope,area,timing]=features[id]
  const tasks=data.tasks.map(([name,items],i)=>[data.ids?.[i]||'task-'+(i+1),escape(name),items.map(escape)])
  const cases=data.cases || quotes(id)
  const first=rows[0]
  const cost=first?escape(first.amount):'По запросу'
  if(!deadlines[id] || (!first && !quoteBasis[id]))throw Error('Missing cost or scheduling information for '+s.slug)
  const compact=s.title.length>37 || s.title.split(' ').some(t=>t.length>15)
  const heading=escape(s.title).replace(/ (в|и|по|для|на|к|о) /gu,' $1 ')
  const items=s.sections.find(section=>section.items.length).items
  const label = rows.length>1?'Все цены':rows.length?'Стоимость':'Расчёт цены'
  const archiveNotice = [364,221].includes(id)
    ? 'В тексте сохранены архивные цены. Текущую стоимость уточняйте у специалиста или в прайсе.'
    : 'Справочный материал из архива LE’CODE. Требования и сроки могли измениться. Уточните их перед подачей документов.'
  return `<div class="att" data-service="${escape(s.title)}">
  <section class="att-hero" aria-labelledby="att-heading">
    <div class="att-photo"><img src="/assets/${photo}.webp" alt="" width="1536" height="1024" fetchpriority="high"></div>
    <div class="wrap">${breadcrumbs}
      <div class="att-copy">
        <h1 id="att-heading"${compact?' class="compact"':''}>${heading}</h1>
        <p>${escape(data.lead||s.intro)}</p>
        <dl class="att-facts">
          <div><dt>${scope}</dt><dd${first?' data-start-price':''}>${cost}</dd></div>
          ${timing?`<div><dt>${timing[1]}</dt><dd>${timing[0]}</dd></div>`:''}
        </dl>
        <div class="att-actions"><a class="btn primary" href="#zayavka"><span>Получить консультацию</span> ${arrow}</a>
          <a class="btn outline" href="#stoimost">${label} ${icon('down')}</a></div>
      </div>
    </div>
  </section>
  <section class="wrap att-section" id="stoimost">
    <div class="section-title"><h2>${rows.length?'Стоимость услуг':'Как рассчитываем стоимость'}</h2><a class="text-link" href="${priceLink}">Прайс-лист ${arrow}</a></div>
    ${rows.length?`<div class="att-prices count-${rows.length}">${render(rows,({name,key,amount})=>{
      const [defaultIcon,summary]=data.ratesInfo?.[key]||descriptions.get(key)
      const symbol=symbols[key]??defaultIcon
      return `<a class="att-rate" data-rate="${key}" href="${price}#${anchor(key)}">
        ${drawing(symbol)}<h3 data-rate-name>${escape(name)}</h3>
        <p>${escape(summary)}</p><div><strong data-rate-price>${escape(amount)}</strong>${arrow}</div></a>`
    })}</div>`:`<div class="att-quote">${icon('file')}<p>${quoteBasis[id]} Согласуем объём работы и назовём стоимость до заключения договора.</p>
      <a class="att-choose" href="#zayavka">Уточнить стоимость ${arrow}</a></div>`}
    <p class="att-deadline">${deadlines[id]}</p>
    <div class="att-scope"><h2>${area}</h2>
      <ul>${render(items,x=>`<li>${escape(x)}</li>`)}</ul>
    </div>
    ${children?`<div class="att-children"><h3>${id===577?'Выберите технический регламент':'Подробнее по теме'}</h3>${children}</div>`:''}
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
      <ol class="att-steps">${render(data.steps,([heading,text],i)=>`<li><span aria-hidden="true">0${i+1}</span><div><h3>${escape(heading)}</h3><p>${escape(text)}</p></div></li>`)}</ol>
    </section>
  </div></div>
  <section class="wrap att-section" id="otzyvy">
    <div class="section-title"><h2>${id===798?'Опыт клиентов':'Отзывы о работе LE’CODE'}</h2><a class="text-link" href="${letters}">Все отзывы ${arrow}</a></div>
    ${id===798?'<p>С нашей помощью аттестацию прошли более 850 строительных организаций.</p>':''}
    <div class="att-cases">${render(cases,([file,heading,info,quote],i)=>{
      const client=reviews.find(r=>r.file===file).title
      return `<div class="att-case">
        <a class="att-letter" data-letter="${i}" href="/assets/letters/${file}" aria-label="Открыть письмо ${escape(client)}">
          <img src="/assets/letters/${file}" alt="" width="1131" height="1600" loading="lazy">${icon('zoom')}<span>${escape(client)}</span></a>
        <div><h3>${heading}</h3><p>${info}</p>${quote?`<blockquote>${quote}</blockquote>`:''}<b>${escape(client)}</b></div>
      </div>`
    })}</div>
    ${letterViewer}
  </section>
  <section class="wrap att-section att-faq" id="voprosy">
    <div><h2>Частые вопросы</h2><a class="text-link" href="#zayavka">Задать свой вопрос ${arrow}</a></div>
    <div>${render(data.faq,([q,a],i)=>`<details class="att-fold"><summary>${escape(q)}</summary><p>${escape(a)}</p>${id===798 && i===3?'<a class="att-choose" href="#prodlenie">Что подготовить '+arrow+'</a>':''}</details>`)}
    </div>
  </section>
  <section class="att-contact cta" aria-labelledby="zayavka">
    <div class="wrap att-split">
      <div><h2 id="zayavka">Обсудим вашу задачу?</h2>
        <p>Уточним, что нужно для начала работы, сколько времени займёт подготовка и во сколько она обойдётся.</p>
        ${phoneLink}<a class="att-email" href="mailto:${email}">${email}</a>
      </div>
      <form class="att-form" hidden>
        <label for="att-topic">Ваша задача</label>
        <select id="att-topic"><option value="">${id===798?'Уточнить, нужна ли аттестация':'Уточнить условия и стоимость'}</option>
          ${render(tasks,([id,name])=>`<option value="${id}">${name}</option>`)}
          ${id===798?'<option value="smeta">Рассчитать затраты на аттестацию</option>':''}
        </select>
        <label for="att-text">Подробности <span>по желанию</span></label>
        <textarea id="att-text" rows="3" maxlength="320" placeholder="${escape(data.example)}"></textarea>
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
    <details class="att-fold" id="opisanie" open>
      <summary>${id===798?'Подробное описание и перечень работ':'Подробное описание услуги'}</summary>
      <div class="att-reference">
        <article>
          <h2 data-source-title>${escape(sourceTitle)}</h2>${stamp}
          <p class="notice">${archiveNotice}</p>${original}
        </article>
        <aside class="att-aside">
          <h3>Нужна консультация?</h3>
          <a class="btn primary" href="#zayavka">Обсудить задачу ${arrow}</a>
          ${phoneLink}
          <nav aria-label="На этой странице">
            <a href="#stoimost">Стоимость</a><a href="#dokumenty">Что подготовить</a>
            <a href="#etapy">Этапы работы</a><a href="#otzyvy">Отзывы</a><a href="#voprosy">Частые вопросы</a>
          </nav>
        </aside>
      </div>
    </details>
    ${related?`<section class="att-related"><h2>Связанные услуги</h2>${related}</section>`:''}
  </div>
</div>`
}
const quoteBasis = {
  1782:'Для расчёта уточним состав материала, его назначение и какие протоколы испытаний у вас уже есть.',
  1537:'Для оценки нужны описание продукции, рынок поставки и сведения о заводском контроле.',
  58:'Расскажите, какие задачи хотите передать, сколько сделок проводите и как часто нужна помощь.',
  221:'Приложите перечень работ из сметы и сведения о производственном контроле. Проверим, какие операции нужно включить в заявку.',
  1772:'Для оценки укажите количество моделей, состав изделий и доступные протоколы испытаний.',
  1768:'Уточним вид воды, источник, объём поставки и какие исследования уже проведены.'
}

const symbols={LC02:12,LC03:10,LC04:7,LC14:0,LC15:12,LC19:4,LC20:17,LC22:11,LC23:14,LC24:6,LC25:5,LC26:5}
const deadlines={
  364:'Срок подготовки зависит от числа работ или групп продукции, наличия приборов и записей производственного контроля.',
  798:'На подготовку документов закладывайте от пяти дней. Рассмотрение заявления и экзамен специалиста занимают дополнительное время.',
  103:'Сроки для работ и материалов рассчитываем отдельно. Для продукции сначала выясним, можно ли использовать готовые протоколы испытаний.',
  1230:'Чтобы оценить срок подготовки, проверим, есть ли на предприятии аттестованные сварщики, технологические инструкции и протоколы испытаний.',
  47:'Сроки зависят от направления лицензирования, подготовки сотрудников и наличия оборудования. Для продукции отдельно учтём время на испытания.',
  1884:'В течение рабочего дня сообщим, есть ли подходящие кандидаты, или согласуем с вами срок поиска.',
  577:'До отгрузки уточните сроки испытаний и проверки производства. Для оценки назовите модель, назначение изделия и размер партии.',
  422:'Срок внедрения зависит от количества площадок, рабочих мест и уже готовых инструкций. Если нужен сертификат, отдельно согласуем график аудита.',
  1265:'На подготовку документов для подачи в СРО обычно требуется от 3 до 10 дней. Срок рассмотрения заявки уточним в выбранной организации.',
  1176:'Чтобы составить график подготовки, сверим перечень методик, наличие приборов и документы сотрудников лаборатории.',
  416:'Если у вас назначен аудит или тендер, сообщите его дату. Составим график внедрения с учётом готовности документов и времени на проверку.',
  1738:'Сообщите дату закупки или отгрузки. Учтём время на сбор документов о производстве и проведение экспертизы.',
  1782:'Срок оценки зависит от программы испытаний и готовности образцов. Уточним его после проверки технического описания материала.',
  1537:'При расчёте срока учтём испытания продукции, готовность заводского контроля и возможный выезд эксперта.',
  49:'Для планирования укажите дату отгрузки, страну отправления и пункт назначения. Заранее проверим, какие документы нужно получить до отправки груза.',
  937:'Для оценки сроков уточним число площадок, виды отходов и за какой период нужно собрать сведения.',
  58:'Отдельно согласуем срок передачи дел и график регулярных задач, в том числе обмена оригиналами с бухгалтерией.',
  2261:'Назовите дату начала и срок аренды. Проверим, какие приборы доступны на весь этот период.',
  789:'Чтобы определить сроки подготовки, сверим опыт на завершённых объектах и проверим, хватает ли специалистов для выбранной категории.',
  221:'На срок влияет готовность документов по производственному контролю. Если в перечне не хватает работ, учтём время на его дополнение.',
  1051:'Уточним, к какой дате нужны приборы и документы для экспертизы. Если предстоит обучение сотрудников, учтём его в графике.',
  553:'Для оценки сроков проверим, на какие модели уже есть протоколы и для каких приборов потребуется согласовать испытания.',
  576:'Уточните, поставляете ли вы один станок или целую линию. От состава оборудования зависит объём проверки и срок подготовки.',
  2221:'Получив маркировку и паспорт, определим, какие сведения запросить у завода и сколько времени заложить на оценку.',
  1618:'Чтобы оценить сроки, уточним назначение дорожного материала, состав партии и наличие протоколов испытаний.',
  2228:'Для расчёта срока важно знать, ввозите ли вы готовую машину, шасси или детали и какие документы на них оформлены.',
  561:'На график испытаний влияют число моделей и режимы работы техники. Для планирования понадобятся характеристики и комплектность образцов.',
  1772:'Срок подготовки зависит от полноты сведений о материалах и комплектующих. Сначала проверим, какие данные может подтвердить завод.',
  1768:'После проверки этикетки и результатов исследований уточним, сколько времени потребуется на оформление и дополнительные испытания.',
  1064:'Согласуем график после проверки перечня охраняемых объектов, видов работ, квалификации сотрудников и оснащения.'
}
