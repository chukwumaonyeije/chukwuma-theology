const passages = [
 ['Joel 2:28–29','And it shall come to pass afterward, that I will pour out my spirit upon all flesh; and your sons and your daughters shall prophesy, your old men shall dream dreams, your young men shall see visions: And also upon the servants and upon the handmaids in those days will I pour out my spirit.'],
 ['Jeremiah 29:5','Build ye houses, and dwell in them; and plant gardens, and eat the fruit of them;'],
 ['Acts 10:34–35','Then Peter opened his mouth, and said, Of a truth I perceive that God is no respecter of persons: But in every nation he that feareth him, and worketh righteousness, is accepted with him.'],
 ['Joel 2:23','Be glad then, ye children of Zion, and rejoice in the LORD your God: for he hath given you the former rain moderately, and he will cause to come down for you the rain, the former rain, and the latter rain in the first month.'],
 ['1 Corinthians 14:3','But he that prophesieth speaketh unto men to edification, and exhortation, and comfort.'],
 ['Acts 2:39','For the promise is unto you, and to your children, and to all that are afar off, even as many as the Lord our God shall call.'],
 ['1 Corinthians 12:7','But the manifestation of the Spirit is given to every man to profit withal.']
]
const lessons = [
 ['sunrise','Living in Readiness for Christ’s Return',
 'What would you plant if you knew you would be away from home for years? Jeremiah told the exiles in Babylon to build houses and tend gardens. They could trust God’s promise of a future homecoming while caring for the people around them.',
 'The class began with a familiar worry. If Jesus is coming soon, should a young person still plan for school, work and family? Think of the time it takes to grow a garden. Preparing for Christ’s return can include making long commitments and serving faithfully in them.',
 'Which plan have you put on hold out of fear? What would a faithful first step look like this week?'],
 ['users','The Holy Spirit for All People',
 'Read Joel’s promise slowly. Who gets named? Sons and daughters speak. Older people dream. Young people see visions. Even those whose days are spent serving someone else receive the Spirit.',
 'When Peter entered the home of Cornelius, a Roman officer, he had to rethink whom God would welcome. The class brought that question into church life. A congregation can call young people the church of today and still leave them out of every decision.',
 'Whose gift might your church be overlooking? Name one responsibility you could share with that person this month.'],
 ['cloud-rain','The Early and Latter Rain',
 'The first rains soften the soil and help seed take root. Later rain helps the grain mature for harvest. Joel moves from the promise of rain for the fields to the promise of the Spirit for people.',
 'At Pentecost, Peter quoted Joel. The Spirit moved both the disciples who spoke and the people who asked how to respond. Peter invited them to repent and be baptized, extending the promise to their children and to those far away (Acts 2:37–41).',
 'The class followed the Adventist reading of Pentecost as the early rain and a further outpouring before Christ returns as the latter rain. What needs nurturing in your life while you wait?'],
 ['wheat','Spiritual Gifts and Prophecy',
 'Read Romans 12:6–8, 1 Corinthians 12:4–11 and Ephesians 4:11–13 together. Teaching, service and prophecy take different forms. Their common purpose is to help the whole church grow.',
 'Paul gives three ways to recognize what prophecy does for listeners. It builds them up, urges them toward faithfulness and brings comfort. The class also asked how to test a claim to speak for God. Compare the message with Scripture and look for the fruit it bears (Matthew 7:15–20).',
 'Think of someone grieving or facing a difficult decision. How could you use a gift you already have to encourage them?']
]
const quiz = [
 ['What did Jeremiah tell the exiles to do while they waited?',['Put off planting until they returned','Build houses and plant gardens','Leave Babylon immediately'],1,'Jeremiah 29:5 describes the ordinary work of making a home in exile.'],
 ['Who receives the promise in Joel 2:28–29?',['People across generations and social positions','Only the elders of Israel','Only people who have already prophesied'],0,'Joel names sons, daughters, old and young people, and servants.'],
 ['Which event did the class associate with the early rain?',['The return from Babylon','The harvest before Christ returns','The outpouring at Pentecost'],2,'In Acts 2, Peter quotes Joel to explain what the crowd has heard.'],
 ['According to Paul, what does prophecy offer the church?',['A timetable for future events','Edification, exhortation and comfort','A way to rank spiritual gifts'],1,'In 1 Corinthians 14:3 Paul points to how the message helps its hearers.']
]
const $ = s => document.querySelector(s)
const icon = name => `<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><use href="#i-${name}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const key='ct-joel-2026'
let data={}, saved=true
try{data=JSON.parse(localStorage.getItem(key))||{}}catch{saved=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 document.querySelectorAll('.status').forEach(el=>el.textContent=saved?'Saved in this browser':'Storage unavailable. Copy your notes before leaving.')
}
const dialog=$('dialog'), panel=$('#panel')
function modal(html){
 $('#content').innerHTML=html
 dialog.showModal()
}
function reading(i){
 return `<small>${i===0?'Memory Verse · ':''}KJV</small><h3>${passages[i][0]}</h3><blockquote>“${passages[i][1]}”</blockquote>`
}
$('#memory').onclick=()=>modal(reading(0))
$('#notes').onclick=()=>{
 modal('<h2>My Notes</h2><textarea id="journal" aria-label="Study notes" placeholder="Write your study notes here…"></textarea><div class="status"></div>')
 const journal=$('#journal')
 journal.value=data.notes||''
 journal.oninput=()=>{data.notes=journal.value;save()}
 journal.focus()
 save()
}
$('#share').onclick=()=>{
 modal('<h2>Share study</h2><p>Only the study link is shared. Notes and progress stay in your browser.</p><input aria-label="Study link" readonly><button class="verse">Copy link</button>')
 const link=$('dialog input')
 link.value=location.href.split('#')[0]
 $('dialog .verse').onclick=async e=>{
  link.select()
  try{await navigator.clipboard.writeText(link.value);e.target.textContent='Link copied'}
  catch{e.target.textContent='Select and copy the link above'}
 }
}
const tabs=['Study Guide','Scripture','Reflection','Quiz']
$('#tabs').innerHTML=tabs.map((t,i)=>`<button>${icon(['book-open','layers','lightbulb','clipboard-check'][i])}${t}</button>`).join('')
const tabButtons=[...document.querySelectorAll('#tabs button')]
tabButtons.forEach((btn,i)=>btn.onclick=()=>show(i))
function progress(){
 const count=lessons.filter((_,i)=>data['done'+i]).length
 $('#progress').style.setProperty('--pct',count*25+'%')
 $('#progress').textContent=count+' of 4 completed'
 $('#begin').innerHTML=['Begin Study','Resume Study','Resume Study','Resume Study','Review Study'][count]+icon('arrow-right')
}
function show(page){
 tabButtons.forEach((b,i)=>{b.classList.toggle('active',page===i);b.setAttribute('aria-pressed',page===i)})
 panel.innerHTML=`<div class="row"><h2>${tabs[page]}</h2></div>`
 if(page===0){
  $('.row').insertAdjacentHTML('beforeend','<button id="expand"></button>')
  lessons.forEach(([symbol,title,first,second,prompt],i)=>{
   panel.insertAdjacentHTML('beforeend',`<details><summary><span class="badge"></span><div><small>Part 0${i+1}</small><h3>${title}</h3></div>${icon('chevron-down')}</summary><div class="body"><button class="verse">${icon('book-open')} Read ${passages[i+1][0]}</button><p>${first}</p><p>${second}</p><p><strong>Consider</strong> · ${prompt}</p><button class="primary"></button></div></details>`)
   const el=panel.lastElementChild, button=el.querySelector('.primary')
   el.querySelector('.verse').onclick=()=>modal(reading(i+1))
   function update(){
    const done=!!data['done'+i]
    el.classList.toggle('done',done)
    el.querySelector('.badge').innerHTML=icon(done?'check':symbol)
    button.textContent=done?'Mark incomplete':'Mark complete'
    progress()
   }
   update()
   button.onclick=()=>{data['done'+i]=!data['done'+i];save();update()}
  })
  const items=[...panel.querySelectorAll('details')]
  const expanded=()=>items.every(el=>el.open)
  function label(){$('#expand').innerHTML=(expanded()?'Collapse all':'Expand all')+icon('chevrons-up-down')}
  items.forEach(el=>el.ontoggle=label)
  $('#expand').onclick=()=>{const open=!expanded();items.forEach(el=>el.open=open)}
  label()
 }
 if(page===1) passages.forEach((_,i)=>panel.insertAdjacentHTML('beforeend','<article>'+reading(i)+'</article>'))
 if(page===2){
  $('.row').insertAdjacentHTML('beforeend','<div class="status"></div>')
  lessons.forEach((lesson,i)=>{
   panel.insertAdjacentHTML('beforeend',`<article><small>Part 0${i+1}</small><label>${lesson[4]}<textarea placeholder="Write your reflection…"></textarea></label></article>`)
   const area=panel.lastElementChild.querySelector('textarea')
   area.value=data['answer'+i]||''
   area.oninput=()=>{data['answer'+i]=area.value;save()}
  })
  save()
 }
 if(page===3){
  const card=document.createElement('article')
  panel.append(card)
  let index=0,score=0
  function ask(){
   if(index===quiz.length){
    card.innerHTML=`<h3>You scored ${score} out of 4</h3><p>Review the passages in Scripture or try the questions again.</p><button class="primary">Try again</button>`
    card.querySelector('button').onclick=()=>show(3)
    return
   }
   const [question,options,correct,reason]=quiz[index]
   card.innerHTML=`<small>Question ${index+1} of 4</small><h3>${question}</h3>`+options.map(option=>`<button class="choice">${option}</button>`).join('')
   const choices=card.querySelectorAll('button')
   choices.forEach((btn,i)=>btn.onclick=()=>{
    choices.forEach(choice=>choice.disabled=true)
    choices[correct].classList.add('correct')
    if(i===correct) score++
    else btn.classList.add('incorrect')
    card.insertAdjacentHTML('beforeend',`<p role="status"><strong>${i===correct?'Correct.':'Review this passage.'}</strong> ${reason}</p><button class="primary">${index===3?'See results':'Next question'}</button>`)
    card.querySelector('.primary').onclick=()=>{index++;ask()}
   })
  }
  ask()
 }
}
$('#begin').onclick=()=>{
 show(0)
 const target=$('details:not(.done)')||$('details')
 target.open=true
 if(target===$('details')) $('#study').scrollIntoView()
 else target.scrollIntoView()
}
show(0)
