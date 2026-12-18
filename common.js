const sources={'store.steampowered.com':'Steam','www.gog.com':'GOG','gog.com':'GOG','store.epicgames.com':'Epic Games','www.ubisoft.com':'Ubisoft','www.ea.com':'EA','store.rockstargames.com':'Rockstar','flathub.org':'Flathub','github.com':'GitHub Releases','www.microsoft.com':'Microsoft Store','www.xbox.com':'Xbox'}
function sourceLabel(s){
 const u=new URL(s),h=u.hostname
 if(u.protocol!=='https:'||u.username||u.password||u.port||!Object.hasOwn(sources,h)||h==='github.com'&&!/^\/[^/]+\/[^/]+\/releases(\/|$)/.test(u.pathname))throw Error('Добавьте HTTPS-ссылку на поддерживаемый магазин или GitHub Releases.')
 return sources[h]
}
function validate(g){
 if(!g.title.trim()||!g.genre.trim()||!g.story.trim()||!g.play.trim()||!/^\d{4}$/.test(g.year))throw Error('Заполните название, жанр, год и оба описания.')
 if(g.video&&!/^[a-zA-Z0-9_-]{11}$/.test(g.video))throw Error('Проверьте ссылку YouTube.')
 if(!g.shots.length)throw Error('Нужен хотя бы один скриншот.')
 for(const s of [g.cover,...g.shots])if(!/^(https:\/\/[^\s"'<>\\()]+|games\/[\w.%()-]+|data:image\/(webp|jpeg|png);base64,[a-zA-Z0-9+/=]+)$/.test(s))throw Error('Выберите изображение или укажите прямой HTTPS-адрес без пробелов и скобок.')
 g.links.forEach(sourceLabel)
 if(!g.files?.length&&!g.links.length&&![220240,43110,2027330].includes(g.id))throw Error('Укажите хотя бы один источник.')
 return g
}
async function getCatalog(){
 const r=await fetch('catalog.json',{cache:'no-store'})
 if(!r.ok)throw Error('Не удалось открыть каталог.')
 return r.json()
}

function gameFolder(i){
 return 'game-files/'+(["far-cry-3","metro-2033","gorebox","black-flag","crysis-3","max-payne-3","skyrim"][i]||'game-'+(i+1))
}
