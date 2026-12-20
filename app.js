const $=selector=>document.querySelector(selector)
const nav=$('nav'),menu=$('#menu'),theme=$('#theme')
function setTheme(dark){
 document.documentElement.classList.toggle('dark',dark)
 theme.setAttribute('aria-pressed',dark)
}
try{setTheme(localStorage.getItem('dark')==='true')}catch{}
theme.onclick=()=>{
 const dark=!document.documentElement.classList.contains('dark')
 setTheme(dark)
 try{localStorage.setItem('dark',dark)}catch{}
}
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 if(open)nav.firstElementChild.focus()
}
document.addEventListener('click',e=>toggle(menu.contains(e.target)&&!nav.classList.contains('open')))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)})
const blocks=[...nav.querySelectorAll('a')].map(link=>$(link.hash))
function active(){
 let i=blocks.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.35)
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)i=blocks.length-1
 Array.from(nav.children).forEach((link,j)=>j===Math.max(i,0)?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
}
addEventListener('scroll',active,{passive:true})
addEventListener('resize',active)
active()
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('show');observer.unobserve(e.target)}
}))
blocks.slice(1).forEach(el=>observer.observe(el))
$('#year').textContent=new Date().getFullYear()
const form=$('form'),copy=$('#copy'),result=$('#result')
const {client,brief,kind,deadline,budget}=form.elements
const defaults=brief.placeholder
const suggestions={
 'Лендинг':'Що пропонуєте та яку дію має виконати відвідувач?',
 'Портфоліо':'Які роботи хочете показати й хто ваші клієнти?',
 'Оновлення сайту':'Вкажіть посилання на сайт і опишіть потрібні зміни.'
}
function update(){
 $('#backup').hidden=true
 $('#send').removeAttribute('href')
 result.textContent=''
 brief.setCustomValidity('')
 brief.placeholder=suggestions[kind.value]||defaults
 $('#count').textContent=brief.value.length+' / '+brief.maxLength
}
form.oninput=update
document.querySelectorAll('[data-kind]').forEach(link=>link.addEventListener('click',()=>{
 kind.value=link.dataset.kind
 update()
}))
form.onsubmit=e=>{
 e.preventDefault()
 if(!brief.value.trim()){brief.setCustomValidity('Опишіть проєкт');brief.reportValidity();return}
 copy.value=['Привіт, Романе! Мене звати '+client.value.trim()+'.','Запит — '+kind.value,brief.value.trim(),budget.value.trim()&&'Бюджет — '+budget.value.trim(),deadline.value.trim()&&'Бажаний термін — '+deadline.value.trim()].filter(Boolean).join('\n')
 const link='https://t.me/consulta757?text='+encodeURIComponent(copy.value)
 const long=link.length>2000
 $('#send').href=long?'https://t.me/consulta757':link
 $('#hint').textContent=long?'Заявка довга. Скопіюйте текст, відкрийте чат і вставте його вручну.':'У чаті з @consulta757 натисніть «Надіслати». Якщо текст не з’явився, скопіюйте його вручну.'
 $('#backup').hidden=false
 copy.focus({preventScroll:true})
 $('#backup').scrollIntoView({block:'nearest'})
}
$('#manual').onclick=async()=>{
 try{await navigator.clipboard.writeText(copy.value);result.textContent='Текст скопійовано.'}
 catch{copy.select();result.textContent='Скопіюйте виділений текст.'}
}
const dialog=$('dialog'),board=$('#board')
const faces=[['✦','Зірка','#354fff'],['●','Коло','#e75620'],['▲','Трикутник','#00866b'],['◆','Ромб','#933ab7']]
let first,wait,moves,pairs,best
try{best=Number(localStorage.getItem('memory-best'))}catch{}
function score(){
 $('#score').textContent=(pairs===4?'Перемога!':'Пари '+pairs+'/4')+' · Ходів '+moves
 $('#best').textContent=best?'Ваш рекорд на цьому пристрої — '+best+' ходів':''
 $('#best').hidden=!best
}
function start(){
 clearTimeout(wait)
 wait=first=null
 pairs=moves=0
 $('#restart').textContent='Нова гра'
 score()
 const deck=[0,1,2,3,0,1,2,3]
 for(let i=7;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 board.replaceChildren()
 deck.forEach((face,i)=>{
  const b=document.createElement('button')
  const label='Картка '+(i+1)
  function hide(){
   b.textContent='//'
   b.className=''
   b.setAttribute('aria-label',label)
  }
  hide()
  b.style.setProperty('--face',faces[face][2])
  b.onclick=()=>{
   if(wait||b.className)return
   b.className='turned'
   b.textContent=faces[face][0]
   b.setAttribute('aria-label',label+', '+faces[face][1])
   if(!first){first={b,face,hide};return}
   moves++
   if(first.face===face){
    for(const el of [first.b,b]){
     el.classList.add('matched')
     el.setAttribute('aria-disabled','true')
    }
    first=null
    pairs++
    if(pairs===4){
     $('#restart').textContent='Зіграти ще'
     if(!best||moves<best){
      best=moves
      try{localStorage.setItem('memory-best',best)}catch{}
     }
    }
   }else{
    wait=setTimeout(()=>{first.hide();hide();first=wait=null},850)
   }
   score()
  }
  board.append(b)
 })
}
if($('#play'))$('#play').onclick=()=>{start();dialog.showModal()}
$('#closeGame').onclick=()=>dialog.close()
dialog.onclose=()=>clearTimeout(wait)
$('#restart').onclick=()=>{start();board.firstChild.focus()}
