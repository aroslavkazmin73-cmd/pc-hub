const el=id=>document.getElementById(id),say=s=>el('msg').textContent=s
const endpoint='https://api.github.com/repos/aroslavkazmin73-cmd/pc-hub/contents/catalog.json'
const fields=['title','genre','year','alias','story','play','video','cover','shots','links']
let attached=[],items,index=0,dirty=false,baseText,media={},busy=0
const cache='pcHubEditorV1'
function pick(i){
 attached=[...(items[i]?.files||[])];drawFiles();index=i;dirty=false;media={}
 el('editor').reset()
 const folder=el('folderLink')
 folder.href='https://github.com/aroslavkazmin73-cmd/pc-hub/upload/main/'+gameFolder(i)
 folder.textContent='Загрузить в '+gameFolder(i)+' ↗'
 folder.hidden=!items[i]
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
 const g={...items[index],files:attached.slice()}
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
 try{if(pending().length)throw Error("Новые вложения требуют публикации через ключ GitHub.");const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}));a.download='catalog.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}catch(e){say(e.message)}
}
el('reset').onclick=()=>{if(confirm('Удалить локальный черновик и загрузить опубликованные данные?')){localStorage.removeItem(cache);location.reload()}}
el('publish').onclick=async()=>{
 const token=el('key').value.trim();el('key').value=''
 try{
 const text=serialize()
 if(!token)throw Error('Введите ключ GitHub или скачайте файл ниже.')
 if(!confirm('Опубликовать каталог и вложения в открытом репозитории pc-hub?'))return
 el('publish').disabled=true;el('editor').inert=true;el('pick').disabled=el('add').disabled=el('reset').disabled=true
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github.raw+json'}
 const meta=await fetch(endpoint+'?ref=main',{headers:{...headers,Accept:'application/vnd.github.object+json'},cache:'no-store'})
 const file=await meta.json()
 if(!file.sha)throw Error('Проверьте права доступа к pc-hub.')
 const r=await fetch(endpoint+'?ref=main',{headers,cache:'no-store',redirect:'error'})
 if(!r.ok)throw Error('Проверьте ключ и доступ к pc-hub.')
 if(JSON.stringify(await r.json())!==baseText)throw Error('На GitHub есть изменения. Скачайте копию черновика перед сбросом.')
 await uploadFiles(headers)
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


function drawFiles(){
 el('attached').replaceChildren(...attached.map((f,i)=>{
 const row=document.createElement('div'),name=document.createElement('span'),remove=document.createElement('button')
 row.className='row';name.style.overflowWrap='anywhere'
 name.textContent=f.name+' · '+Math.ceil(f.size/1024)+' КБ'
 remove.type='button';remove.textContent='Убрать'
 remove.onclick=()=>{attached.splice(i,1);dirty=true;drawFiles()}
 row.append(name,remove);return row
 }))
}
function storeBlob(hash,file){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('pcHubAttachments',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('files')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>{
 const db=req.result,t=db.transaction('files',file?'readwrite':'readonly'),s=t.objectStore('files')
 const op=file?s.put(file,hash):s.get(hash)
 t.oncomplete=()=>{db.close();resolve(op.result)}
 t.onabort=()=>{db.close();reject(t.error)}
 }
 })
}
async function addFiles(files){
 if(busy||el('publish').disabled)return
 busy++
 const errors=[]
 try{
 for(const file of files){
 if(file.size>20*1024*1024){errors.push(file.name+' больше 20 МБ');continue}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('')
 if(attached.some(a=>a.hash===hash)){errors.push(file.name+' уже добавлен');continue}
 await storeBlob(hash,file)
 attached.push({hash,name:file.name,size:file.size});dirty=true;drawFiles()
 }
 say(errors.join(' · ')||'Вложения добавлены. Сохраните черновик.')
 }catch(e){say('Не удалось сохранить файл в браузере. '+e.message)}
 finally{busy--;el('attach').value=''}
}
el('attach').onchange=e=>addFiles([...e.target.files])
el('drop').ondragover=e=>{e.preventDefault();el('drop').style.background='#193758'}
el('drop').ondragleave=()=>el('drop').style.background=''
el('drop').ondrop=e=>{e.preventDefault();el('drop').ondragleave();addFiles([...e.dataTransfer.files])}
function pending(){
 const list=a=>a.flatMap(g=>g.files||[])
 const known=new Set(list(JSON.parse(baseText)).map(f=>f.hash))
 return list(items).filter(f=>!known.has(f.hash)&&known.add(f.hash))
}
async function uploadFiles(headers){
 for(const f of pending()){
 if(!/^[0-9a-f]{64}$/.test(f.hash))throw Error('Неверный идентификатор вложения')
 const url=endpoint.replace('catalog.json','attachments/'+f.hash+'.bin')
 say('Публикуется '+f.name)
 const exists=await fetch(url+'?ref=main',{headers:{...headers,Accept:'application/vnd.github.object+json'},redirect:'error',cache:'no-store'})
 if(exists.ok)continue
 if(exists.status!==404)throw Error('Не удалось проверить вложение на GitHub.')
 const file=await storeBlob(f.hash)
 if(!file)throw Error('Добавьте файл заново на этом устройстве: '+f.name)
 const bytes=new Uint8Array(await file.arrayBuffer())
 let raw=''
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
 const res=await fetch(url,{method:'PUT',headers:{...headers,Accept:'application/vnd.github+json','Content-Type':'application/json'},redirect:'error',body:JSON.stringify({message:'Add catalog attachment',branch:'main',content:btoa(raw)})})
 if(!res.ok)throw Error('Ошибка загрузки '+f.name+' ('+res.status+'). Повторите публикацию.')
 }
}
