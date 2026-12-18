const catalog=[
[220240,2012,'G6PffI5Uoy0','1c4a54582fefd79dbc5fa0bd81d20a5ab66ad4e3 91ca9b48ef5a3095281cd7eceb40d2daeffb0454 d2cc64ad335dd754966a8a41e755be44ecf9d5df','Джейсон Броди бежит из пиратского лагеря на островах Рук. Чтобы вернуть друзей, ему предстоит разобраться, кто контролирует архипелаг и какую цену придётся заплатить за помощь местных жителей.','Разведай аванпост через объектив камеры, отключи сигнализацию или выпусти хищника из клетки. Между вылазками можно охотиться, улучшать снаряжение и искать реликвии в затопленных руинах.'],
[43110,2010,'UksE9Zr0Gm0','8a612a3318d60cfa59391af57213548e5f76b009 aae2c52ddf7e907485577f5b0f55cab2cfb7771e 455305902696bc66e6a193086ca5ce741b1a116e','На станцию ВДНХ нападают загадочные Чёрные. Артём отправляется в Полис за помощью и по пути пересекает границы целых государств, уместившихся на нескольких ветках московского метро.','Под землёй стоит прислушиваться к шагам и гасить фонари, а на поверхности — следить за запасом фильтров противогаза. Патроны военного образца служат валютой, поэтому каждый выстрел может стоить будущей покупки.'],
[2027330,2023,'y49b57363vc','4684f2db4844d155764604b229711fef1dad0a48 878a795d4eaf66774559ad2bba688070bf1ef975','GoreBox даёт тебе карту, набор инструментов и свободу поставить собственный эксперимент. Можно собрать полосу препятствий, устроить погоню или проверить, как выдержит столкновение построенная баррикада.','Инструмент Reality Crusher позволяет создавать, перемещать и удалять объекты прямо во время игры. Меняй расположение машин и персонажей, замедляй время и наблюдай, как меняется результат. В игре есть сцены жестокости.'],
[242050,2013,'J0CvVfptGwc','1731a6467ede27fa624caa1b23332307b2149257 afb6f91bc96b51d0684bb4cbec4389b49dcb96db 82453694854272967e6f7c2147ff86f62a2b1408','Капитан Эдвард Кенуэй ищет богатства в Карибском море и оказывается втянут в войну ассасинов и тамплиеров. Его дом — бриг «Галка», а за горизонтом ждут Гавана, Нассау и десятки небольших островов.','Подзорная труба помогает выбрать цель по грузу и вооружению. Разбей мачты, подойди к борту и возглавь абордаж. Добыча пригодится для усиления корпуса и пушек перед охотой на легендарные корабли.',"Assassin’s Creed IV Black Flag","Приключения","ассасин крид блэк флаг пираты"],
[1282690,2013,'W34ziZmmvYM','7846dcf066ca8dde78682ea1df12c15f0d53e45f 2263f435b96291437afa02594dabb2c336474985','Нью-Йорк скрыт под куполом корпорации CELL. Между небоскрёбами выросли джунгли, а в затопленных кварталах за отрядами солдат охотятся цефы. Пророк возвращается в город вместе с Психом.','Сканируй местность с высоты, отмечай патрули и выбирай маршрут через высокую траву. Лук позволяет стрелять из маскировки, а режим брони помогает выстоять, когда скрытный план рушится.','Crysis 3','Шутер','кризис крайзис'],
[204100,2012,'6ch17uHFFeM','482c837ea8912f750f17abccee94d033d619bb4b 4ae054ce0dd3563aea20d8f76630ea4caff878d2 84fc2ba217ce04ec4b782f9f5ccc09d20980f220','Бывший нью-йоркский полицейский Макс Пейн устраивается телохранителем влиятельной семьи в Сан-Паулу. После похищения он начинает собственное расследование, которое ведёт из дорогих ночных клубов в тесные переулки фавел.','В перестрелках важно видеть, откуда появится следующая угроза. Замедляй время в прыжке, меняй укрытия и следи за оставшимися патронами. Воспоминания о Нью-Джерси постепенно объясняют, как Макс оказался в Бразилии.','Max Payne 3','Шутер','макс пейн'],
[72850,2011,'nwMZ7T3Wwu0','674d80f91cb32c6e0fdd2dd826596823b4d65bfe 4e95fbcf72ce2a9f86075738fa9930ef2bed1ac7 b16a3740e032afe1c4b0477174eae7af8444b85d','Побег из Хелгена открывает дорогу в северную провинцию Тамриэля. Пока имперские легионы воюют с Братьями Бури, в небо возвращаются драконы. Твой герой способен поглощать их души и осваивать древние Крики.','Навыки растут от практики. Куй доспехи в Вайтране, изучай заклинания в Коллегии Винтерхолда или пробирайся мимо драугров с луком. По пути к очередной цели легко найти пещеру с собственной историей.','The Elder Scrolls V: Skyrim','RPG','скайрим']
].map(([id,year,video,hashes,story,play,title,genre,alias],i)=>{
 const root='https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+id+'/'
 const shots=hashes.split(' ').map(h=>root+([0,2].includes(i)?h+'/':'')+'ss_'+h+'.1920x1080.jpg')
 return {id,year,video,story,play,shots,title:title||games[i][0],genre:genre||games[i][1],alias:alias||games[i][5],cover:i<3?'games/'+encodeURIComponent(games[i][3]):root+'header.jpg'}
})
const $=s=>document.querySelector(s),main=$('main'),input=$('input')
$('.brand').innerHTML='PC<span>HUB</span>'
let saved=new Set(),slide=3,filter='',pos=0
try{saved=new Set(JSON.parse(localStorage.pcFavorites||'[]'))}catch{}
const detail=location.pathname.endsWith('game.html'),idx=Number(new URLSearchParams(location.search).get('id'))
const heart=i=>`<button class="heart" data-save="${i}" aria-label="Избранное — ${catalog[i].title}" aria-pressed="${saved.has(i)}">${saved.has(i)?'♥':'♡'}</button>`
const link=i=>'game.html?id='+i
const video=g=>`<a class="review" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${g.video}">▶　Обзор на YouTube ↗</a>`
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
 let list=[3,4,5,6,0,1,2].filter(j=>{const a=catalog[j];return single?i!==j:(!fav||saved.has(j))&&(!filter||filter===a.genre)&&[a.title,a.alias,a.genre].join(' ').toLowerCase().includes(q)})
 main.innerHTML=(single?'<a class="back" href="index.html">← В каталог</a>':'')+
 (single||(!q&&!fav&&!filter)?`<section style="--bg:url('${g.shots[0]}')"><div><b>PC　 /　 ${g.genre}　 /　 ${g.year}</b><h1>${g.title}</h1><p>${g.story}</p>
 ${single?`${games[i]?.[4]?'<a class="cta" download href="games/'+encodeURIComponent(games[i][4])+'">↓ Скачать .torrent</a>':'<a class="cta" href="https://store.steampowered.com/app/'+g.id+'/" target="_blank" rel="noopener">В Steam ↗</a>'} ${heart(i)}`:`<a class="cta" href="${link(i)}">Об игре　→</a><aside><button data-step="-1" aria-label="Назад">‹</button> 0${i+1} / 07 <button data-step="1" aria-label="Далее">›</button></aside>`}</div></section>`:'')+
 (single?`<div class="about"><div><h2>Как играется</h2><p>${g.play}</p></div>${video(g)}</div><h2>Скриншоты</h2><div class="shots">${g.shots.map((src,n)=>`<button data-shot="${n}"><img src="${src}" alt="${g.title} — кадр ${n+1}"></button>`).join('')}</div>`:'')+
 `<h2>${single?'Другие игры':fav?'Избранное':q?'Поиск':'Каталог игр'} <small>${list.length}</small></h2>`+
 (single?'':`<div class="filters">${['',...new Set(catalog.map(a=>a.genre))].map(v=>`<button data-filter="${v}" aria-pressed="${v===filter}">${v||'Все'}</button>`).join('')}</div>`)+
 '<div class="grid">'+(list.map(j=>{const a=catalog[j];return `<article><a href="${link(j)}"><img loading="lazy" src="${a.cover}" alt=""><strong>${a.title}</strong><small>${a.genre}　·　${a.year}</small></a>${heart(j)}</article>`}).join('')||'<p>Здесь пока пусто. Попробуй другой фильтр или открой каталог.</p>')+'</div>'
}
main.onclick=e=>{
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
render()

