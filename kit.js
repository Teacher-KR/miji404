// 네 사건이 함께 쓰는 탐구 도구: 소리 설정, 단계별 힌트, 규칙 문장, 해명 장면, 쪽지 조각
Object.assign(Miji,(()=>{
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
 const mix=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const load=k=>{try{return JSON.parse(Miji.get(k))}catch{return null}}
 const store=(k,v)=>Miji.set(k,JSON.stringify(v))
 const note=(k,more)=>store('note.'+k,{...load('note.'+k),...more})

 const sfx=name=>Miji.sfx(name)

 // 머리글에 힌트와 소리 버튼을 단다. 효과음 설정은 엔딩 영상과 함께 쓴다.
 function tools(header,hint){
  const bar=document.createElement('span');bar.className='ktools'
  if(hint){const b=document.createElement('button');b.type='button';b.textContent='힌트';b.onclick=hint;bar.append(b)}
  const s=document.createElement('button');s.type='button';s.textContent='소리';s.onclick=soundBox
  bar.append(s);header.append(bar)
 }
 // 배경음과 효과음을 따로 켜고 끈다
 function soundBox(){
  const d=box('소리','<div class="ksound"><button type="button" data-k="nobgm"></button><button type="button" data-k="mute"></button></div>')
  const names={nobgm:'배경음',mute:'효과음과 엔딩 소리'},list=[...d.querySelectorAll('[data-k]')]
  const draw=()=>list.forEach(b=>{const on=Miji.get(b.dataset.k)!=='1';b.textContent=names[b.dataset.k]+(on?'　켜짐':'　꺼짐');b.setAttribute('aria-pressed',on)})
  list.forEach(b=>b.onclick=()=>{
   const k=b.dataset.k,on=Miji.get(k)==='1'
   if(k==='nobgm')Miji.bgm(on);else Miji.set(k,on?'0':'1')
   draw();sfx('tap')
  })
  draw()
 }
 function box(title,html,cls=''){
  const d=document.createElement('dialog');d.className='kit '+cls
  d.innerHTML='<div class="kbar"><h2>'+title+'</h2><button type="button" class="kx" aria-label="닫기">×</button></div><div class="kbody">'+html+'</div>'
  d.querySelector('.kx').onclick=()=>d.close()
  d.addEventListener('close',()=>d.remove())
  document.body.append(d);d.showModal();return d
 }

 // 힌트는 관찰할 곳 → 생각할 점 → 방법 순서로 하나씩 연다. 연 만큼 기억한다.
 const opened={}
 function hint(levels){
  const names=['어디를 볼까?','무엇을 생각할까?','어떻게 할까?'],key=levels.join()
  opened[key]=opened[key]||1
  const d=box('연구소 힌트','<ol class="khints"></ol><button type="button" class="kgold kmore">다음 힌트 열기</button>')
  const draw=()=>{
   d.querySelector('ol').innerHTML=levels.slice(0,opened[key]).map((t,i)=>'<li><b>'+names[i]+'</b>'+t+'</li>').join('')
   d.querySelector('.kmore').hidden=opened[key]>=levels.length
  }
  d.querySelector('.kmore').onclick=()=>{opened[key]++;sfx('paper');draw()}
  draw();sfx('paper')
 }

 // 관찰한 내용을 빈칸 문장으로 정리한다. parts: 글자 또는 {o:[보기], a:정답 번호, no:되묻는 말}
 function rule(el,parts,button,done){
  el.innerHTML='<p class="krule">'+parts.map((p,i)=>typeof p==='string'?p:'<select data-k="'+i+'" aria-label="빈칸"><option value="">고르기 ▾</option>'+p.o.map((t,j)=>'<option value="'+j+'">'+t+'</option>').join('')+'</select>').join('')+'</p><p class="ktell" role="status"></p><button type="button" class="kgold">'+button+'</button>'
  const tell=el.querySelector('.ktell')
  el.querySelector('.kgold').onclick=()=>{
   const picks=[...el.querySelectorAll('select')]
   if(picks.some(s=>s.value===''))return tell.textContent='빈칸을 모두 골라 줘.'
   const bad=picks.find(s=>+s.value!==parts[s.dataset.k].a)
   if(bad){sfx('no');tell.textContent=parts[bad.dataset.k].no;return}
   sfx('good');done(parts.map(p=>typeof p==='string'?p:p.o[p.a]).join('').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim())
  }
 }

 // 해명: 결론 → 증거 두 장 → 과학적 까닭. 틀리면 답을 알려 주지 않고 의뢰인이 되묻는다.
 function explain(k,{who,open,claims,cards,reasons,thanks,button}){
  return new Promise(resolve=>{
   const steps=[['무슨 일이 있었던 걸까요?',claims,1],['그걸 어떻게 알 수 있죠? 증거를 두 장 보여 주세요.',cards,2],['그런데 왜 그런 일이 생기는 거예요?',reasons,1]]
   const chosen=[];let step=0,ok=false
   const d=box('해명하기　·　'+who,'','explain'),body=d.querySelector('.kbody')
   d.addEventListener('close',()=>resolve(ok))
   function draw(say){
    if(step===3){
     const report={claim:chosen[0][0],ev:chosen[1],reason:chosen[2][0]}
     note(k,report);sfx('good')
     body.innerHTML='<p class="ksay">'+who+'　“'+thanks+'”</p><div class="kpaper"><b>나의 해명</b><p>'+esc(report.claim)+'</p><b>증거</b><ul>'+report.ev.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><b>과학적 까닭</b><p>'+esc(report.reason)+'</p></div><button type="button" class="kgold">'+button+'</button>'
     body.querySelector('button').onclick=()=>{ok=true;d.close()}
     return
    }
    const [q,list,need]=steps[step],picks=new Set(),items=mix(list)
    body.innerHTML='<small>'+(step+1)+' / 3　'+['결론','증거','과학적 까닭'][step]+'</small><p class="ksay" role="status">'+who+'　“'+(say||(step?q:open))+'”</p>'+(say||!step?'<p class="kq">'+q+'</p>':'')+'<div class="kcards">'+items.map((x,i)=>'<button type="button" data-n="'+i+'" aria-pressed="false">'+esc(x.t)+'</button>').join('')+'</div><button type="button" class="kgold" disabled>이렇게 설명하기</button>'
    const go=body.querySelector('.kgold'),cards=[...body.querySelectorAll('.kcards button')]
    cards.forEach((b,i)=>b.onclick=()=>{
     if(picks.has(i))picks.delete(i)
     else{if(picks.size>=need)picks.delete([...picks][0]);picks.add(i)}
     cards.forEach((c,j)=>c.setAttribute('aria-pressed',picks.has(j)))
     go.disabled=picks.size<need;sfx('tap')
    })
    go.onclick=()=>{
     const wrong=[...picks].map(i=>items[i]).find(x=>!x.ok)
     if(wrong){sfx('no');return draw(wrong.no)}
     chosen[step]=[...picks].map(i=>items[i].t);step++;if(step<3)sfx('open');draw()
    }
    d.scrollTop=0
   }
   draw()
  })
 }

 // 사건마다 하나씩 나오는 쪽지 조각. 연구소에서 순서대로 맞춘다.
 const scraps={bake:'구함! 먼저 결과를 예상하고,',theatre:'그다음 직접 실험하고,',moon:'나온 증거를 모아서,',zoo:'그 까닭을 설명해 줄 과학자.'},order=['bake','theatre','moon','zoo']
 const where={bake:'넘친 반죽을 닦아 내자 작업대 밑에서 종이 조각이 나왔어.',theatre:'마네킹의 드레스 주름 사이에 종이 조각이 끼워져 있었어.',moon:'망원경 받침대 틈에서 종이 조각이 떨어졌어.',zoo:'택배 상자 바닥에 종이 조각이 붙어 있었어.'}
 function scrap(k){
  if(Miji.get('scrap.'+k)==='1')return
  Miji.set('scrap.'+k,'1');sfx('paper')
  const n=order.filter(x=>Miji.get('scrap.'+x)==='1').length
  const d=box('찢어진 쪽지　'+n+' / 4','<p>'+where[k]+'</p><div class="kscrap">'+scraps[k]+'</div><p>'+(n<4?(n>1?'지난번 조각과 글씨가 똑같아. 누가 남긴 걸까?':'누가, 왜 여기에 남겼을까? 연구소 책상에 모아 두자.'):'네 조각이 모두 모였어! 연구소에서 맞춰 보자.')+'</p><button type="button" class="kgold">조각 챙기기</button>')
  d.querySelector('.kgold').onclick=()=>d.close()
 }

 // 현장 도착: 연구소에서 넘겨준 장소와 시각을 어두운 화면에 띄우고, 현장이 서서히 드러난다.
 let spot=null;const root=document.documentElement
 try{spot=sessionStorage.getItem('miji404.arrive');sessionStorage.removeItem('miji404.arrive')}catch{}
 const arrived=new Promise(done=>{
  if(!spot||matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
  root.dataset.where=spot;root.classList.add('arriving')
  setTimeout(()=>{root.classList.remove('arriving');done()},2700)
 })
 return {arrived,soundBox,esc,mix,load,store,note,tools,box,hint,rule,explain,scrap,scraps,order}
})())
