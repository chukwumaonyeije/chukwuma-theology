const passages = [
 ['Isaiah 9:6','For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.'],
 ['Hebrews 4:15','For we have not an high priest which cannot be touched with the feeling of our infirmities; but was in all points tempted like as we are, yet without sin.'],
 ['Mark 4:39','And he arose, and rebuked the wind, and said unto the sea, Peace, be still. And the wind ceased, and there was a great calm.'],
 ['John 1:3','All things were made by him; and without him was not any thing made that was made.'],
 ['Romans 5:1','Therefore being justified by faith, we have peace with God through our Lord Jesus Christ:'],
 ['Isaiah 9:2','The people that walked in darkness have seen a great light: they that dwell in the land of the shadow of death, upon them hath the light shined.'],
 ['Luke 2:10','And the angel said unto them, Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people.']
]
const lessons = [
 ['users','Wonderful Counselor',
 'Whom would you ask for advice about raising a teenager? Pastor Knott suggests a parent who has already lived through those years. Experience changes the way a person listens.',
 'Think of Jesus asleep in the boat while a storm raged around Him. He knew what it was to be exhausted. He also knew betrayal, grief and temptation. Hebrews invites us to speak honestly to a high priest who has felt the weight of human weakness.',
 'What would you tell Jesus today if you knew you could skip the explanations and He would understand?',383,'He understands us'],
 ['cloud-rain','Mighty God',
 'Go back to that boat. The disciples wake Jesus, and the One who was tired enough to sleep through a storm stands up and speaks to the wind. The sea goes quiet.',
 'Pastor Knott uses both halves of this story to show why the first two names belong together. Jesus shares our frailty and has authority over the very thing that terrifies us. The Gospels show that power at work when He heals the sick and calls the dead back to life.',
 'Where have you reached the limits of your own strength? What specific help will you ask Jesus for?',633,'He has power to help'],
 ['sunrise','Everlasting Father',
 'How can a child born in Bethlehem be called everlasting? John begins his Gospel before the manger, before the shepherds, even before the world. The Word was already there.',
 'Pastor Knott distinguishes the Son from God the Father within the Trinity. He reads Isaiah’s title as a description of Jesus as the eternal Creator and Sustainer. The One who gave us life stays with us when familiar people and places disappear.',
 'Think of a change that left you feeling alone. Where did you notice Christ’s care, or where do you long to see it now?',834,'He stays with us'],
 ['book-open','Prince of Peace',
 'The shepherds were afraid when the sky lit up. Before the angel told them where to find the baby, they heard two words that run through the Christmas story. “Fear not.”',
 'Pastor Knott traces our fear back to Eden, where people hid from God. Paul describes what Jesus has done about that distance. Through faith we have peace with God. We can come out of hiding and bring Him our fears, even while the circumstances that worry us remain.',
 'What fear makes you want to hide? Write a prayer that begins, “Jesus, I want to trust You with…”',994,'He gives us peace']
]
const quiz = [
 ['Why does Pastor Knott connect the Wonderful Counselor with Hebrews 4:15?',['Jesus avoided every hardship','Jesus experienced temptation without sin','Jesus learned from human advisers'],1,'Hebrews says Jesus can sympathize with our weaknesses because He experienced temptation.'],
 ['What did Jesus do in the boat that illustrates the name Mighty God?',['He spoke and the storm stopped','He slept through the storm','He steered the boat to shore'],0,'In Mark 4:39 even the wind and sea obey His voice.'],
 ['How does John 1 help explain the title Everlasting Father?',['Jesus first came into existence at Bethlehem','The Father and the Son are the same person','All things were made through the eternal Word'],2,'Pastor Knott points to Jesus as our eternal Creator and Sustainer.'],
 ['According to Romans 5:1, what peace does Jesus bring us through faith?',['Freedom from difficult decisions','Peace with God','Agreement with everyone around us'],1,'Reconciliation with God gives us a reason to hear the angel’s words, “Fear not.”']
]
const $ = s => document.querySelector(s)
const icon = name => `<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><use href="#i-${name}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const key='ct-isaiah9-2026'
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
 $('#progress').innerHTML='<progress aria-label="Study progress" max="4" value="'+count+'"></progress>'+count+' of 4 completed'
 $('#begin').innerHTML=(count===4?'Review Study':count?'Resume Study':'Begin Study')+icon('arrow-right')
}
function show(page,part=-1,scroll=true){
 tabButtons.forEach((b,i)=>page===i?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"))
 panel.innerHTML='<article><h2>'+tabs[page]+'</h2></article>'
 if(page===0 && part===-1){
  panel.innerHTML=`<div class="center"><h2>Four Names, One Savior</h2>
  <p>Isaiah saw a great light breaking into the darkness. Who was that light?<br>Choose a name to explore what Isaiah’s promise means for you.</p></div>
  <div class="grid">${lessons.map(([symbol,title,,,,,caption],i)=>`<button class="card">${icon(data['done'+i]?'check':symbol)}${title}<small>${caption}</small></button>`).join('')}</div>
  <article><h3>From Christmas traditions to a promise</h3>
  Pastor Knott opens with the search for the perfect tree and the taste of a favorite Christmas treat. Then he takes us back to a promise older than any Christmas tradition. In Genesis 3:15, God promises that the woman’s offspring will crush the serpent’s head. Isaiah gives that hope a human face.
  ${reading(0)}
  <p>“You don’t have to choose which name you need.”</p><small>Pastor Evan Knott · <a href="https://app.fireflies.ai/view/01MA7N2C3VSZ7B1S01YEZETAXD?t=1257">Closing invitation ↗</a></small></article>`
  panel.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>show(0,i))
 }
 if(page===0 && part>=0){
  const [,title,first,second,prompt,time]=lessons[part]
  panel.innerHTML=`<article><div class="label">Name 0${part+1} of 04</div><h2>${title}</h2>
  <small><a href="https://app.fireflies.ai/view/01MA7N2C3VSZ7B1S01YEZETAXD?t=${time}">Listen from ${Math.floor(time/60)}:${String(time%60).padStart(2,'0')} on Fireflies ↗</a></small>
  <p>${first}</p>${reading(part+1)}<p>${second}</p>
  <label>${prompt}<textarea placeholder="Write your reflection…"></textarea></label><div class="status"></div>
  <div class="row"><button id="all">All names</button><button class="primary" id="next">${data['done'+part]?'Next': 'Mark complete'} ${icon('arrow-right')}</button></div></article>`
  const area=panel.querySelector('textarea')
  area.value=data['answer'+part]||''
  area.oninput=()=>{data['answer'+part]=area.value;save()}
  save()
  $('#all').onclick=()=>show(0)
  $('#next').onclick=()=>{
   data['done'+part]=true
   save()
   const next=lessons.findIndex((_,i)=>!data['done'+i])
   if(part<3)show(0,part+1)
   else if(next>=0)show(0,next)
   else show(3)
  }
 }
 if(page===1) passages.forEach((_,i)=>panel.insertAdjacentHTML('beforeend','<article>'+reading(i)+'</article>'))
 if(page===2){
  $('#panel article').insertAdjacentHTML('beforeend','<div class="status"></div>')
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
 progress()
 if(scroll){
  panel.focus({preventScroll:true})
  $('#study').scrollIntoView()
 }
}
$('#begin').onclick=()=>show(0,Math.max(0,lessons.findIndex((_,i)=>!data['done'+i])))
show(0,-1,false)
