const $=s=>document.querySelector(s),main=$('main'),input=$('input')
$('.brand').innerHTML='PC<span>HUB</span>'
let saved=new Set(),slide=3,filter='',pos=0
try{saved=new Set(JSON.parse(localStorage.pcFavorites||'[]'))}catch{}
const detail=location.pathname.endsWith('game.html'),idx=Number(new URLSearchParams(location.search).get('id'))
const heart=i=>`<button class="heart" data-save="${i}" aria-label="Избранное — ${catalog[i].title}" aria-pressed="${saved.has(i)}">${saved.has(i)?'♥':'♡'}</button>`
const link=i=>'game.html?id='+i
const video=g=>!g.video?"":`<a class="review" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${g.video}">▶　Обзор на YouTube ↗</a>`
const dialog=document.body.appendChild(document.createElement('dialog'))
dialog.innerHTML='<button aria-label="Закрыть" data-close>×</button><img alt=""><footer><button data-move="-1" aria-label="Назад">‹</button><span></span><button data-move="1" aria-label="Вперёд">›</button></footer>'
function show(n){
 const g=catalog[idx];pos=(n+g.shots.length)%g.shots.length
 dialog.querySelector('img').src=g.shots[pos]
 dialog.querySelector('span').textContent=g.title+' · '+(pos+1)+' / '+g.shots.length
 if(!dialog.open)dialog.showModal()
}
dialog.onclick=e=>e.target.dataset.move?show(pos+Number(e.target.dataset.move)):e.target.closest('button')||e.target===dialog?dialog.close():null
dialog.onkeydown=e=>{if(e.key.startsWith('Arrow'))show(pos+(e.key==='ArrowLeft'?-1:1))}
function render(){
 const fav=location.hash==='#favorites',q=input.value.trim().toLowerCase(),single=detail&&catalog[idx]&&!q
 const i=single?idx:slide,g=catalog[i]
 document.title=(single?g.title:fav?'Избранное':'Каталог')+' — PC HUB'
 $('#all').className=fav?'':'active';$('#fav').className=fav?'active':''
 let list=[...catalog.keys()].slice(7).reverse().concat([3,4,5,6,0,1,2]).filter(j=>{const a=catalog[j];return single?i!==j:(!fav||saved.has(j))&&(!filter||filter===a.genre)&&[a.title,a.alias,a.genre].join(' ').toLowerCase().includes(q)})
 main.innerHTML=(single?'<a class="back" href="index.html">← В каталог</a>':'')+
 (single||(!q&&!fav&&!filter)?`<section style="--bg:url('${g.shots[0]}')"><div><b>PC　 /　 ${g.genre}　 /　 ${g.year}</b><h1>${g.title}</h1><p>${g.story}</p>
 ${single?`<footer class="game-actions">${buttons(g,i)}<a class="jump-files" href="#game-files"><span aria-hidden="true">↓</span> Файлы игры</a>${heart(i)}</footer>`:`<a class="cta" href="${link(i)}">Об игре　→</a><aside><button data-step="-1" aria-label="Назад">‹</button> ${i+1} / ${catalog.length} <button data-step="1" aria-label="Далее">›</button></aside>`}</div></section>`:'')+
 (single?`<div class="about"><div><h2>Как играется</h2><p>${g.play}</p></div>${video(g)}</div><h2 id="game-files" tabindex="-1">Файлы игры</h2>${fileLinks(g)}<div id="folderFiles" aria-live="polite">Проверяем папку…</div><h2>Скриншоты</h2><div class="shots">${g.shots.map((src,n)=>`<button data-shot="${n}"><img src="${src}" alt="${g.title} — кадр ${n+1}"></button>`).join('')}</div>`:'')+
 `<h2>${single?'Другие игры':fav?'Избранное':q?'Поиск':'Каталог игр'} <small>${list.length}</small></h2>`+
 (single?'':`<div class="filters">${['',...new Set(catalog.map(a=>a.genre))].map(v=>`<button data-filter="${v}" aria-pressed="${v===filter}">${v||'Все'}</button>`).join('')}</div>`)+
 '<div class="grid">'+(list.map(j=>{const a=catalog[j];return `<article><a href="${link(j)}"><img loading="lazy" src="${a.cover}" alt=""><strong>${a.title}</strong><small>${a.genre}　·　${a.year}</small></a>${heart(j)}</article>`}).join('')||'<p>Здесь пока пусто. Попробуй другой фильтр или открой каталог.</p>')+'</div>'
 if(single)loadFolder(idx,g)
}
main.onclick=e=>{
 if(e.target.closest('.jump-files')){
  e.preventDefault()
  const heading=document.getElementById('game-files')
  heading.focus({preventScroll:true})
  heading.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  return
 }
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if('shot'in d)return show(+d.shot)
 if('filter'in d)filter=d.filter
 if(d.step)slide=(slide+Number(d.step)+catalog.length)%catalog.length
 if(d.save){const j=+d.save;saved.has(j)?saved.delete(j):saved.add(j);try{localStorage.pcFavorites=JSON.stringify([...saved])}catch{}}
 render()
}
input.oninput=()=>{filter='';render()}
onhashchange=()=>{filter=input.value='';render()}

let catalog=[]
function buttons(g,i){
 if(!g.links.length&&games[i]?.[4])return '<a class="cta" download href="games/'+encodeURIComponent(games[i][4])+'">↓ Скачать .torrent</a>'
 return g.links.map(url=>'<a class="cta" style="margin:4px" target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+sourceLabel(url)+' ↗</a>').join('')
}
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
getCatalog().then(items=>{
 catalog=items.map(item=>{
 const g=validate(item)
 for(const k of ['title','genre','story','play','year'])g[k]=escapeText(g[k])
 return g
 })
 render()
}).catch(()=>{main.textContent='Каталог временно недоступен. Обновите страницу.'})

function fileLinks(g){
 const list=(g.files||[]).filter(f=>/^[a-f0-9]{64}$/.test(f.hash)&&typeof f.name==='string'&&Number.isSafeInteger(f.size))
 return list.length?list.map(f=>'<a class="cta" style="margin:5px;overflow-wrap:anywhere" href="attachments/'+f.hash+'.bin" download="'+escapeText(f.name)+'">↓ '+escapeText(f.name)+' · '+Math.ceil(f.size/1024)+' КБ</a>').join(''):''
}

async function loadFolder(i,g){
 const box=document.getElementById('folderFiles'),dir=gameFolder(i)
 if(!box)return
 const base='https://github.com/aroslavkazmin73-cmd/pc-hub/'
 let files
 try{
 const res=await fetch('folder-index.json',{cache:'no-cache'})
 if(!res.ok)throw Error()
 const paths=await res.json()
 files=paths.filter(x=>x.startsWith('/'+dir+'/')).map(x=>({name:x.slice(dir.length+2)}))
 }catch{}
 try{
 const r=await fetch('https://api.github.com/repos/aroslavkazmin73-cmd/pc-hub/contents/'+dir+'?ref=main',{signal:AbortSignal.timeout(6000)})
 if(!r.ok)throw Error()
 const live=(await r.json()).filter(f=>f.type==='file')
 if(files)files.forEach(f=>{f.size=live.find(a=>a.name===f.name)?.size})
 else files=live
 }catch{}
 box.replaceChildren()
 if(!files){
 const a=document.createElement('a');a.href=base+'tree/main/'+dir;a.textContent='Открыть папку на GitHub ↗';box.append(a);return
 }
 for(const f of files){
 if(!f.name||/^(\.|_|readme\.md$)|[/\\]/i.test(f.name))continue
 const a=document.createElement('a')
 a.href=dir+'/'+encodeURIComponent(f.name);a.download=f.name
 a.style.cssText='display:flex;justify-content:space-between;gap:12px;align-items:center;padding:16px;margin:8px 0;border-radius:14px;background:#162439;overflow-wrap:anywhere'
 const name=document.createElement('span'),size=document.createElement('small')
 name.textContent='↓　'+f.name
 size.style.whiteSpace='nowrap'
 size.textContent=Number.isFinite(f.size)?(f.size<1024?f.size+' Б':f.size<1048576?Math.ceil(f.size/1024)+' КБ':(f.size/1048576).toFixed(1)+' МБ'):'Скачать'
 a.append(name,size);box.append(a)
 }
 if(!box.childElementCount&&!g.files?.length)box.textContent='Дополнительных файлов пока нет.'
}
