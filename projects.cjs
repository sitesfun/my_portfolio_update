/* Add an object to projects.json, then run node projects.cjs. */
const fs=require('node:fs')
const path=require('node:path')
const source=path.join(__dirname,'projects.json')
const folder=fs.existsSync(path.join(__dirname,'index.html'))?__dirname:path.join(__dirname,'dist')
const file=path.join(folder,'index.html')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function cover(p){
 if(p.cover==='memory')return '<div class="cover" aria-hidden="true"><div class="tiles"><i>✦</i><i></i><i>●</i><i></i><i>✦</i><i></i><i>●</i><i></i></div></div>'
 if(p.cover==='portfolio')return '<div class="cover personal" aria-hidden="true"><b>Rezm1t</b><img src="k.webp" alt="" width="1162" height="1200" loading="lazy"></div>'
 return '<div class="cover custom"><img loading="lazy" src="'+esc(p.cover)+'" alt="'+esc(p.alt||'')+'"></div>'
}
function card(p){
 for(const field of ['title','type','summary','goal','solution','role','cover'])if(!p[field])throw Error('Missing '+field)
 let action=''
 if(p.demo)action='<button id="play" class="btn solid">Зіграти в демо</button><small>Окрема мінігра для портфоліо</small>'
 else if(p.service)action='<a class="btn solid project-link" href="#contact" data-kind="'+esc(p.service)+'">Хочу схожий сайт</a>'
 else if(p.url&&(/^\.\/[a-z0-9-]+\/$/.test(p.url)||new URL(p.url).protocol==='https:'))action='<a class="btn solid project-link" href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">Переглянути сайт</a>'
 const row=(name,value)=>'<dt>'+name+'</dt><dd>'+esc(value)+'</dd>'
 return '<article class="cards">'+cover(p)+'<div><span class="private">'+esc(p.type)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p>'+
 '<details class="case"><summary>Детальніше<span class="sr"> про '+esc(p.title)+'</span></summary><dl>'+row('Завдання',p.goal)+row('Рішення',p.solution)+row('Участь у проєкті',p.role)+(p.tags?.length?row('Технології',p.tags.join(' · ')):'')+'</dl></details>'+action+'</div></article>'
}
const projects=JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,''))
const html=fs.readFileSync(file,'utf8')
const start='<!-- projects:start -->',end='<!-- projects:end -->'
if(!html.includes(start)||!html.includes(end)||projects.filter(p=>p.demo).length>1)throw Error('Check markers and demo count')
fs.writeFileSync(file,html.split(start)[0]+start+'\n'+projects.map(card).join('\n')+'\n'+end+html.split(end)[1])
