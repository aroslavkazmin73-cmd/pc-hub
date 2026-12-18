const el=id=>document.getElementById(id),say=s=>el('msg').textContent=s
const endpoint='https://api.github.com/repos/aroslavkazmin73-cmd/pc-hub/contents/catalog.json'
const fields=['title','genre','year','alias','story','play','video','cover','shots','links']
let items,index=0,dirty=false,baseText,media={},busy=0
const cache='pcHubEditorV1'
function pick(i){
 index=i;dirty=false;media={}
 el('editor').reset()
 el('pick').replaceChildren(...items.map((g,j)=>new Option(g.title,j)))
 if(!items[i])el('pick').add(new Option('Новая игра',i))
 el('pick').value=i
 for(const f of fields){
 const v=items[i]?.[f]??''
 el(f).value=Array.isArray(v)?v.join('\n'):f==='video'&&v?'https://youtu.be/'+v:v
 }
 preview()
}
function lines(k){return el(k).value.split('\n').map(x=>x.trim()).filter(Boolean)}
function preview(){
 el('preview').replaceChildren(...[media.poster?.[0]||el('cover').value,...(media.photos||lines('shots'))].filter(Boolean).map(s=>{let img=new Image();img.src=s;img.referrerPolicy='no-referrer';return img}))
}
function change(i){
 if(busy||dirty&&!confirm('Перейти без сохранения правок?')){el('pick').value=index;return}
 pick(i);say('Изменения видны только после сохранения и публикации.')
}
el('pick').onchange=e=>change(+e.target.value)
el('add').onclick=()=>change(items.length)
el('editor').oninput=()=>dirty=true
for(const k of ['cover','shots'])el(k).onchange=()=>{const f=k==='cover'?'poster':'photos';delete media[f];el(f).value='';preview()}
async function compress(file){
 if(file.size>12000000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Нужен JPG, PNG или WebP до 12 МБ.')
 const img=await createImageBitmap(file),c=document.createElement('canvas'),scale=Math.min(1,1440/Math.max(img.width,img.height))
 c.width=img.width*scale;c.height=img.height*scale;c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
 return c.toDataURL('image/webp',.8)
}
for(const f of ['poster','photos'])el(f).onchange=async e=>{
 busy++
 try{const files=[...e.target.files];if(files.length>8)throw Error('Выберите до восьми кадров.')
 if(files.length)media[f]=await Promise.all(files.map(compress));preview();say('Изображения подготовлены. Сохраните карточку.')}
 catch(err){say(err.message);e.target.value=''}finally{busy--}
}
function videoId(s){
 if(!s||/^[\w-]{11}$/.test(s))return s
 const u=new URL(s)
 if(u.hostname==='youtu.be')return u.pathname.slice(1)
 if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)&&u.searchParams.get('v'))return u.searchParams.get('v')
 throw Error('Проверьте ссылку YouTube.')
}
el('editor').onsubmit=e=>{
 e.preventDefault()
 if(busy)return say('Дождитесь обработки изображений.')
 try{
 const g={...items[index]}
 for(const k of fields)g[k]=el(k).value.trim()
 g.video=videoId(g.video);g.links=lines('links');g.shots=media.photos||lines('shots');g.cover=media.poster?.[0]||g.cover
 const next=items.slice();next[index]=validate(g)
 localStorage.setItem(cache,JSON.stringify({baseText,items:next}))
 items=next;pick(index);say('Черновик сохранён на устройстве. Для публикации откройте раздел GitHub ниже.')
 }catch(err){say(err.name==='QuotaExceededError'?'Недостаточно места. Используйте ссылки на изображения.':err.message)}
}
function serialize(){
 if(dirty||busy)throw Error('Сначала сохраните карточку.')
 return JSON.stringify(items,null,2)
}
el('export').onclick=()=>{
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}));a.download='catalog.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}catch(e){say(e.message)}
}
el('reset').onclick=()=>{if(confirm('Удалить локальный черновик и загрузить опубликованные данные?')){localStorage.removeItem(cache);location.reload()}}
el('publish').onclick=async()=>{
 const token=el('key').value.trim();el('key').value=''
 try{
 const text=serialize()
 if(!token)throw Error('Введите ключ GitHub или скачайте файл ниже.')
 if(!confirm('Опубликовать весь каталог в основной ветке pc-hub?'))return
 el('publish').disabled=true;el('editor').inert=true;el('pick').disabled=el('add').disabled=el('reset').disabled=true
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github.raw+json'}
 const meta=await fetch(endpoint+'?ref=main',{headers:{...headers,Accept:'application/vnd.github.object+json'},cache:'no-store'})
 const file=await meta.json()
 if(!file.sha)throw Error('Проверьте права доступа к pc-hub.')
 const r=await fetch(endpoint+'?ref=main',{headers,cache:'no-store',redirect:'error'})
 if(!r.ok)throw Error('Проверьте ключ и доступ к pc-hub.')
 if(JSON.stringify(await r.json())!==baseText)throw Error('На GitHub есть изменения. Скачайте копию черновика перед сбросом.')
 const bytes=new TextEncoder().encode(text);let binary=''
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
 const result=await fetch(endpoint,{method:'PUT',headers:{...headers,Accept:'application/vnd.github+json','Content-Type':'application/json'},redirect:'error',body:JSON.stringify({branch:'main',message:'Update PC HUB catalog',sha:file.sha,content:btoa(binary)})})
 if(!result.ok)throw Error('GitHub отклонил изменение ('+result.status+'). Проверьте права записи и актуальность данных.')
 baseText=JSON.stringify(items);localStorage.removeItem(cache);say('GitHub сохранил каталог. Дождитесь обновления сайта.')
 }catch(e){say(e.message)}finally{el('publish').disabled=false;el('editor').inert=false;el('pick').disabled=el('add').disabled=el('reset').disabled=false}
}
getCatalog().then(data=>{
 const draft=JSON.parse(localStorage.getItem(cache)||'null')
 baseText=draft?.baseText||JSON.stringify(data)
 items=draft?.items||data;pick(0);el('panel').hidden=false
 say(draft?'Открыт локальный черновик.':'Выберите игру или добавьте новую.')
}).catch(e=>say(e.message))
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}

