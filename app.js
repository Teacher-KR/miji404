// 모든 화면이 함께 쓰는 기능: 진행 저장, 엔딩 영상, 앱 설치와 오프라인 저장
const Miji=(()=>{
 const PREFIX='miji404.',cases=['theatre','moon','zoo','bake']
 const films={theatre:'01_theatre.mp4',moon:'02_observatory.mp4',zoo:'03_zoo.mp4',bake:'04_bakery.mp4',final:'05_hidden.mp4'}
 const get=k=>{try{return localStorage.getItem(PREFIX+k)}catch{return null}}
 const set=(k,v)=>{try{localStorage.setItem(PREFIX+k,v)}catch{}}
 const del=k=>{try{localStorage.removeItem(PREFIX+k)}catch{}}
 const solved=k=>get('solved.'+k)==='1'
 const count=()=>cases.filter(solved).length
 function reset(){try{for(const k of Object.keys(localStorage))if(k.startsWith(PREFIX)&&k!==PREFIX+'mute'&&k!==PREFIX+'nobgm')localStorage.removeItem(k)}catch{}}

 // 엔딩을 재생하고, 끝나거나 건너뛰면 이어서 진행한다. 영상을 못 불러와도 게임은 막히지 않는다.
 // 소리가 나려면 클릭 처리 안에서 바로 불러야 한다.
 function ending(k){
  return new Promise(resolve=>{
   const box=document.createElement('dialog'),film=document.createElement('video')
   box.className='ending';box.setAttribute('aria-label','엔딩 영상')
   box.innerHTML='<p role="status">엔딩을 불러오는 중…</p><div><button type="button" class="sound"></button><button type="button" class="skip">건너뛰기 ›</button></div><button type="button" class="play" hidden>▶ 엔딩 보기</button>'
   const [sound,skip,play]=['.sound','.skip','.play'].map(s=>box.querySelector(s)),status=box.querySelector('p')
   film.playsInline=true;film.preload='auto';film.src='endings/'+films[k];film.muted=get('mute')==='1'
   const label=()=>sound.textContent=film.muted?'소리 켜기':'소리 끄기'
   let closed=false
   const finish=()=>{if(closed)return;closed=true;film.pause();film.removeAttribute('src');film.load();box.close();box.remove();resolve()}
   sound.onclick=()=>{film.muted=!film.muted;set('mute',film.muted?'1':'0');label()}
   skip.onclick=finish
   film.onended=finish
   film.onerror=finish
   film.onplaying=()=>{status.hidden=true;play.hidden=true}
   box.addEventListener('cancel',e=>{e.preventDefault();finish()})
   play.onclick=()=>film.play().catch(finish)
   box.prepend(film);document.body.append(box);label();box.showModal();skip.focus()
   film.play().catch(()=>{
    if(closed)return
    film.muted=true;label()
    film.play().catch(()=>{if(!closed){status.hidden=true;play.hidden=false}})
   })
  })
 }
 return {get,set,del,cases,films,solved,count,reset,ending,solve:k=>set('solved.'+k,'1'),all:()=>count()===cases.length}
})()

// 아래는 웹 주소로 열었을 때만 동작한다.
if(location.protocol.startsWith('http')){
 for(const [rel,href] of [['manifest','manifest.webmanifest'],['icon','icon-192.png'],['apple-touch-icon','icon-192.png']]){
  const link=document.createElement('link');link.rel=rel;link.href=href;document.head.append(link)
 }
 if('serviceWorker' in navigator)addEventListener('load',async()=>{
  try{
   await navigator.serviceWorker.register('sw.js')
   const ready=await navigator.serviceWorker.ready
   if(navigator.connection?.saveData)return
   // 그림은 첫 방문에, 엔딩 영상은 그 사건에 들어왔을 때 받아 둔다.
   const page=location.pathname.split('/').pop()
   const film={'show.html':'theatre','moon.html':'moon','zoo.html':'zoo','bakery.html':'bake'}[page]||(Miji.count()>=2?'final':null)
   ready.active.postMessage({film:film&&Miji.films[film]})
  }catch{}
 })
}
