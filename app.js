const $=s=>document.querySelector(s), main=$('main'), input=$('input')
let saved=new Set(),slide=1
try{saved=new Set(JSON.parse(localStorage.pcFavorites||'[]'))}catch{}
const path=f=>'games/'+encodeURIComponent(f)
const heart=i=>`<button class="heart" data-save="${i}" aria-label="Избранное — ${games[i][0]}" aria-pressed="${saved.has(i)}">${saved.has(i)?'♥':'♡'}</button>`
const url=i=>'game.html?id='+i
const id=new URLSearchParams(location.search).get('id')
let detail=location.pathname.endsWith('game.html')&&games[Number(id)]&&id!==null
function render(){
 const favorites=location.hash==='#favorites',q=input.value.trim().toLowerCase()
 const single=detail&&!q
 const i=single?Number(id):slide
 const [name,genre,desc,img,file]=games[i]
 document.title=(single?name:favorites?'Избранное':'Каталог')+' — PC HUB'
 $('#all').className=favorites?'':'active'
 $('#fav').className=favorites?'active':''
 const cards=games.map(([title,g,d,c,f,alias],j)=>single?j!==i:(!favorites||saved.has(j))&&(title+' '+g+' '+alias).toLowerCase().includes(q)).map((ok,j)=>ok?`<article><a href="${url(j)}"><img src="${path(games[j][3])}" alt=""><strong>${games[j][0]}</strong><small>${games[j][1]}</small></a>${heart(j)}</article>`:'').filter(Boolean)
 main.innerHTML=(single?'<a class="back" href="index.html">← В каталог</a>':'')+
 (single||(!q&&!favorites)?`<section class="${single?'single':''}" style="--bg:url('${path(img)}')"><div><b>PC　 /　 ${genre}</b><h1>${name}</h1><p>${desc}</p>
 ${single?`<a class="cta" download href="${path(file)}">↓　Скачать .torrent</a> ${heart(i)}`:`<a class="cta" href="${url(i)}">Об игре　→</a><aside><button data-step="-1" aria-label="Предыдущая">‹</button> ${i+1} / ${games.length} <button data-step="1" aria-label="Следующая">›</button></aside>`}</div>${single?`<img src="${path(img)}" alt="${name}">`:''}</section>`:'')+
 `<h2>${single?'Другие игры':favorites?'Избранное':q?'Результаты поиска':'Все игры'} <small>${cards.length}</small></h2><div class="grid">${cards.join('')||'<p>'+(q?'Ничего не найдено. Попробуй другое название.':'Нажми ♡ на карточке игры, чтобы добавить её сюда.')+'</p>'}</div>`
}
main.onclick=e=>{
 const {save,step}=e.target.dataset
 if(step)slide=(slide+Number(step)+games.length)%games.length
 else if(save){const i=Number(save);saved.has(i)?saved.delete(i):saved.add(i);try{localStorage.pcFavorites=JSON.stringify([...saved])}catch{}}
 else return
 render()
}
input.oninput=render
onhashchange=()=>{input.value='';render()}
render()
