// 코드: 네트워크 우선(수정본이 바로 반영됨), 끊기면 저장본. 그림과 영상: 저장본 우선.
// 그림이나 영상을 교체하면 아래 이름의 숫자를 올린다.
const CACHE='miji404-v23-opening-1'
const CODE=['index.html','show.html','show.js','brass.js','moon.html','moon.js','guide.css','zoo.html','zoo.js','bakery.html','bakery.js','app.js','sound.js','kit.js','app.css','manifest.webmanifest','icon-192.png','icon-512.png']
const ART=['village.webp','door.webp','laboratory.png','stage.png','reveal.png','dome.png','day.png','parcel.png','homming.png','bakery.png','gift_theatre.png','gift_moon.png','gift_zoo.png','gift_bake.png','trace_cups.png','trace_pen.png','trace_photo.png']
const base=self.registration.scope
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CODE)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('miji404-')&&k!==CACHE)await caches.delete(k)
 await self.clients.claim()
})()))
const busy=new Map()
function keep(file){
 if(!busy.has(file))busy.set(file,(async()=>{
  const c=await caches.open(CACHE)
  if(!await c.match(base+file))await c.add(base+file)
 })().catch(()=>{}).finally(()=>busy.delete(file)))
 return busy.get(file)
}
self.addEventListener('message',e=>e.waitUntil((async()=>{
 for(const f of ART)await keep(f)
 if(e.data?.film)await keep('endings/'+e.data.film)
})()))
// 영상 재생기는 파일의 일부만 요청하므로 저장본을 잘라서 준다.
async function film(request,key){
 const saved=await (await caches.open(CACHE)).match(key)
 if(!saved)return fetch(request)
 const blob=await saved.blob(),range=/^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range')||'')
 const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes'}
 if(!range)return new Response(blob,{headers:{...headers,'Content-Length':blob.size}})
 const from=+range[1],to=Math.min(range[2]?+range[2]:blob.size-1,blob.size-1)
 if(from>to)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
 return new Response(blob.slice(from,to+1),{status:206,headers:{...headers,'Content-Length':to-from+1,'Content-Range':'bytes '+from+'-'+to+'/'+blob.size}})
}
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(base))return
 const file=url.pathname.slice(new URL(base).pathname.length)||'index.html',key=base+file
 if(file.startsWith('endings/')){e.respondWith(film(e.request,key));return}
 e.respondWith((async()=>{
  const c=await caches.open(CACHE)
  if(ART.includes(file)){
   const saved=await c.match(key)
   if(saved)return saved
  }
  try{
   const fresh=await fetch(e.request)
   if(fresh.status===200)e.waitUntil(c.put(key,fresh.clone()))
   return fresh
  }catch(err){
   const saved=await c.match(key)
   if(saved)return saved
   throw err
  }
 })())
})
