// 소리: 효과음과 장소별 배경음. 소리 파일 없이 그때그때 만든다. app.js 다음, kit.js 앞에서 부른다.
// 저장값: mute=1이면 효과음과 엔딩 소리 끔, nobgm=1이면 배경음 끔
Object.assign(Miji,(()=>{
 const off=k=>Miji.get(k)==='1',any=(a,b)=>a+Math.random()*(b-a),one=list=>list[Math.floor(Math.random()*list.length)]
 if(Miji.get('nobgm')==null)Miji.set('nobgm',off('mute')?'1':'0')

 // 소리 한 조각. f:[시작, 끝 주파수] at:시작 시각 len:길이 vol:크기 rise:커지는 시간 hold:유지하는 시각 wet:극장 울림
 // t는 음색. noise는 바람·마찰 소리, claps는 박수. band:[주파수, 날카로움]은 걸러 낼 음역
 const tone=(t,a,b,at,len,vol,more)=>({t,f:[a,b],at,len,vol,...more})
 const noise=(a,b,at,len,vol,more)=>({t:'noise',f:[a,b],at,len,vol,...more})

 const bell=(f,at,vol,len=1.6)=>[tone('sine',f,f,at,len,vol,{wet:.7}),tone('sine',f*2.76,f*2.76,at,len*.35,vol*.35,{wet:.5})]
 const step=(at,vol)=>[tone('sine',120,70,at,.1,vol,{wet:1}),noise(420,240,at,.07,vol*.8,{wet:1})]
 const wood=(f,at,vol)=>[tone('sine',f,f,at,.42,vol,{wet:.35}),tone('sine',f*3.9,f*3.9,at,.09,vol*.4)]
 const pluck=(f,at,vol)=>[tone('triangle',f,f,at,.5,vol,{wet:.35}),tone('sine',f*2,f*2,at,.22,vol*.5)]
 const blop=(f,at,vol)=>tone('sine',f,f*2.1,at,.09,vol,{wet:.15})
 const peep=(at,vol,k=1)=>[tone('sine',1500*k,2350*k,at,.12,vol,{rise:.02,wet:.3}),tone('sine',2450*k,1650*k,at+.15,.2,vol,{rise:.02,shake:[24,60],wet:.3})]
 const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat()

 // 모든 장소의 기본 효과음
 const base={
  tap:[tone('sine',420,300,0,.07,.26,{wet:.2}),noise(1800,900,0,.03,.16)],
  paper:()=>[noise(3600,2200,0,.08,.3,{q:.8}),noise(any(2400,3200),4600,.07,.15,.26,{q:.8,rise:.05})],
  open:[tone('triangle',392,392,0,.18,.11,{wet:.4}),tone('triangle',587,587,.12,.32,.11,{wet:.4})],
  no:[tone('triangle',233,196,0,.2,.14,{wet:.3}),tone('triangle',196,165,.16,.28,.12,{wet:.3})],
  good:[...bell(523,0,.09,.8),...bell(659,.11,.09,.8),...bell(784,.22,.1)],
  // 눈금이 한 칸씩 드르륵
  dial:()=>{const p=any(.92,1.08);return [noise(2900*p,2200*p,0,.03,1.1,{q:2.5}),tone('triangle',880*p,640*p,0,.04,.24)]},
  clack:[noise(1900,700,0,.05,.6),tone('sine',190,90,0,.1,.3,{wet:.3}),noise(2600,1500,.09,.03,.35,{q:2})]
 }

 // 장소마다 다른 효과음. 여기 없는 이름은 기본 효과음을 쓴다. 함수로 쓰면 매번 조금씩 다르게 들린다.
 const packs={
  theatre:{
   // 거울: 쇠 톱니가 딸깍 걸리고 경첩이 끼익
   turn:()=>{const p=any(.88,1.14);return [noise(3200*p,2300*p,0,.035,.8,{q:2}),tone('sawtooth',310*p,390*p,.015,.14,.5,{band:[1300*p,7],shake:[34,22],rise:.03,wet:.35})]},
   // 표적: 나무판 위를 미끄러진다
   slide:()=>[tone('triangle',any(180,215),120,0,.08,.3,{wet:.2}),noise(900,600,0,.07,.35)],
   // 빛 쏘기: 스위치 딸깍, 빛이 뻗어 나감
   light:[noise(2600,1800,0,.025,.22,{q:2}),tone('sine',240,960,.03,.32,.1,{rise:.08,wet:.6}),noise(700,4200,.03,.34,.09,{q:1.4,rise:.12,wet:.5})],
   hit:[...bell(1047,.3,.09),...bell(1568,.4,.07)],
   miss:[tone('sine',170,95,.32,.22,.18,{wet:.6}),noise(500,220,.32,.12,.1,{wet:.6})],
   // 무대 조명: 큰 스위치가 텅, 전구가 달아오르며 웅
   lamp:[tone('sine',130,48,0,.4,.34,{wet:.8}),noise(1500,420,0,.09,.7,{wet:.8}),tone('sawtooth',120,120,.12,1.5,.05,{band:[480,2],rise:.35}),...bell(784,.5,.05,2)],
   ghost:[tone('sine',430,660,0,.9,.055,{rise:.3,shake:[5.5,14],wet:1}),tone('sine',660,370,.75,1.3,.055,{rise:.2,shake:[5.5,16],wet:1})],
   reveal:[...bell(659,0,.08),...bell(784,.14,.08),...bell(988,.28,.08),...bell(1319,.46,.08,2.2)],
   applause:[{t:'claps',f:[1200,1000],at:.2,len:6.2,vol:.13,rise:1.2,hold:1.9,q:.4,wet:.6}]
  },
  moon:{
   tap:[tone('sine',520,380,0,.06,.22,{wet:.25}),noise(2200,1400,0,.02,.12)],
   turn:()=>[tone('sine',any(620,700),540,0,.09,.17,{wet:.5}),noise(2400,1800,0,.02,.4,{q:2})],
   // 서랍: 자물쇠가 철컥, 나무 서랍이 드르륵
   open:[noise(2300,900,0,.05,.7),tone('sine',210,100,0,.09,.3),noise(380,720,.18,.42,.42,{q:1.2,rise:.12,wet:.3}),tone('sine',150,80,.58,.12,.3,{wet:.4}),...bell(988,.72,.06)],
   // 괘종시계
   chime:[...bell(392,0,.08,2.6),...bell(523,.55,.075,2.6),...bell(392,1.1,.08,3)],
   // 투명 별자리판이 유리 위를 미끄러진다
   slide:()=>[tone('sine',any(1700,1950),1500,0,.07,.1,{wet:.4}),noise(5200,3800,0,.06,.4,{q:1.5})],
   star:[...bell(1319,0,.07),...bell(1760,.12,.07),...bell(2093,.24,.06,2.4)],
   // 망원경 손잡이
   crank:()=>{const p=any(.9,1.1);return [noise(1500*p,1100*p,0,.045,1,{q:1.6}),tone('sawtooth',170*p,215*p,0,.1,.7,{band:[900,5],rise:.02,wet:.2})]},
   // 달이 떠오른다
   rise:[262,330,392,523,659].flatMap((f,i)=>[tone('triangle',f,f,i*.22,2.6-i*.2,.05,{rise:.5,wet:.7})]).concat(bell(1319,1.3,.06,2.6))
  },
  zoo:{
   tap:()=>wood(one([392,440,523,587]),0,.13),
   turn:()=>times(6,i=>wood(one([262,330,392,440,523,659]),i*.055,.1)),
   // 상자 안에서 쿵, 토독, 삐유
   box:[tone('sine',120,58,0,.16,.3,{wet:.3}),noise(420,200,0,.09,.35),tone('sine',135,65,.24,.14,.25,{wet:.3}),noise(900,500,.5,.03,.4),noise(1000,600,.58,.03,.4),...peep(.85,.06)],
   chirp:peep(0,.075),
   // 잠금장치가 덜컹
   lock:[...times(4,i=>[noise(3300-i*250,2100,i*.085,.045,.5,{q:4})]),tone('sine',160,90,0,.12,.3),tone('triangle',208,175,.36,.26,.13,{wet:.3})],
   open:[noise(2700,1300,0,.04,.35,{q:2}),noise(2200,900,.16,.05,.38,{q:2}),tone('sine',170,80,.16,.16,.24,{wet:.4}),...wood(523,.34,.13),...wood(659,.44,.13),...wood(784,.54,.14),...peep(.8,.05)],
   birth:()=>[...times(5,i=>[blop(any(300,460),i*.09,.16)]),...times(3,i=>peep(.48+i*any(.14,.2),.028,any(.95,1.25)))]
  },
  bake:{
   tap:[tone('sine',300,215,0,.08,.32,{wet:.15}),noise(1000,600,0,.03,.22)],
   // 발효: 타이머가 째깍이고 기포가 점점 자주 터진다
   ferment:()=>[...times(13,i=>[noise(i%2?2500:3200,2000,i*.2,.018,.32,{q:3})]),...times(15,i=>[blop(any(190,420),.15+2.4*Math.sqrt(i/15)+any(0,.05),.05+i*.006)])],
   ding:[...bell(1568,0,.13,2),...bell(2093,.02,.05,1.4)],
   splat:[tone('sine',210,48,0,.42,.45),noise(620,150,0,.36,.6,{q:.7}),blop(180,.42,.2),blop(140,.6,.17),blop(210,.86,.13)],
   // 부풀었다 푸시시 꺼진다
   flop:[tone('triangle',520,125,0,.85,.14,{shake:[9,16]}),noise(1700,320,.05,.8,.2,{q:.7,rise:.08}),tone('sine',120,70,.85,.12,.3)],
   brick:[tone('sine',150,72,0,.16,.5),noise(900,420,0,.05,.6),tone('sine',165,85,.2,.1,.28),noise(1000,500,.2,.03,.3)],
   flat:[blop(230,0,.18),tone('triangle',290,220,.16,.26,.14)]
  },
  lab:{
   tap:[tone('sine',470,340,0,.06,.22,{wet:.12}),noise(2000,1100,0,.025,.14)],
   // 옛날 전화기: 따르릉, 따르릉
   ring:times(2,k=>times(18,i=>[tone('sine',i%2?1865:1480,i%2?1865:1480,k*1.25+i*.045,.1,.085,{wet:.2}),tone('triangle',i%2?3100:2600,2600,k*1.25+i*.045,.04,.024)])),
   pickup:[noise(1500,800,0,.05,.5),tone('sine',240,130,0,.08,.25),noise(2400,1500,.13,.03,.3)],
   hang:[noise(1500,700,0,.05,.5),...times(3,i=>[tone('sine',480,480,.25+i*.42,.24,.05,{rise:.01})])],
   // 수화기 너머에서 웅얼웅얼
   talk:()=>{const k=any(.85,1.25);return times(7,i=>[tone('triangle',k*any(280,430),k*any(260,400),i*.075,.065,.28,{band:[1100,1.2],rise:.012})])},
   stamp:[tone('sine',150,62,0,.14,.5),noise(700,300,0,.06,.5),...bell(1047,.16,.05,1)],
   gift:[...pluck(523,0,.12),...pluck(659,.09,.12),...pluck(1047,.18,.12)],
   find:[tone('triangle',330,349,0,.5,.09,{rise:.05,wet:.8}),tone('triangle',415,440,.18,.8,.09,{rise:.05,wet:.8})],
   leave:[noise(500,1500,0,.7,.22,{q:.8,rise:.3,wet:.4}),...step(.12,.3),...step(.5,.24)]
  }
 }

 // 장소별 배경음. room은 계속 깔리는 울림, bar는 every초마다 이어 붙이는 한 마디, vol은 전체 크기
 const pad=(chord,vol=1)=>chord.flatMap(f=>[tone('triangle',f,f,0,15,.02*vol,{rise:4,band:[600,.5],wet:.6}),tone('sine',f*1.004,f*1.004,0,15,.013*vol,{rise:5,wet:.6})])
 const ticks=vol=>times(12,i=>[noise(i%2?2100:2700,1700,i,.02,vol,{q:3,wet:.3})])
 const bird=(at,vol)=>{const f=any(2300,3300);return times(one([2,3,4]),i=>[tone('sine',f,f*one([1.25,.8,1.4]),at+i*.13,.09,vol,{rise:.02,wet:.5})])}
 const beds={
  theatre:{vol:.42,every:12,room:[420,.05],bar(n,warm){
   const chord=(warm?[[262,330,392],[220,262,349],[247,294,392]]:[[220,262,330],[175,262,349],[165,247,330]])[n%3]
   const parts=pad(chord)
   // 멀리서 들리는 오르골
   const count=warm?6:3
   for(let i=0;i<count;i++)if(Math.random()<.85)parts.push(...bell(one(chord)*(warm?2:one([2,2,4])),2+i*(warm?1.5:2.9)+any(0,.25),warm?.022:.017,2.4))
   // 빈 극장의 기척: 삐걱이는 마루, 먼 발소리, 흔들리는 막
   if(!warm&&n%2)parts.push(...one([
    ()=>[tone('sawtooth',96,148,6,.7,.05,{band:[720,6],shake:[17,18],rise:.2,wet:1})],
    ()=>[0,1,2,3,4].flatMap(i=>step(5+i*.62,.05-.008*i)),
    ()=>[noise(500,1300,6,1.8,.035,{q:.7,rise:.8,wet:.8})]
   ])())
   return parts
  }},
  // 밤바람, 풀벌레, 괘종시계. 달이 뜬 뒤에는 새가 우는 한낮
  moon:{vol:.42,every:12,room:[300,.045],bar(n,warm){
   const chord=(warm?[[262,330,392],[294,370,440],[247,294,392]]:[[247,330,370],[262,330,392],[220,294,330]])[n%3]
   const parts=[...pad(chord,.9),...ticks(.05),noise(320,620,any(0,2),8,.09,{q:1.2,rise:4,wet:.4})]
   for(let i=0;i<4;i++)if(Math.random()<.8)parts.push(...bell(one(chord)*4,1.5+i*2.5+any(0,.5),.014,3))
   if(warm)parts.push(...bird(any(1,4),.02),...bird(any(6,10),.016))
   else for(let at=any(.5,2);at<10.5;at+=any(.9,1.5))parts.push(...times(3,i=>[tone('sine',4150,4250,at+i*.055,.04,.011,{rise:.01})]))
   return parts
  }},
  // 밤의 동물원: 나뭇잎, 부엉이, 통통 튀는 나무 건반
  zoo:{vol:.42,every:12,room:[380,.045],bar(n,warm){
   const chord=(warm?[[262,330,392],[220,262,349],[196,294,392]]:[[220,262,330],[196,247,294],[175,220,262]])[n%3]
   const parts=[...pad(chord,.85),noise(900,1500,any(1,4),4,.045,{q:.6,rise:2,wet:.3})]
   for(let i=0;i<(warm?14:9);i++)if(Math.random()<.7)parts.push(...wood(one(chord)*one([1,2,2]),1+i*(warm?.75:1.125),warm?.05:.04))
   if(warm)parts.push(...bird(any(2,8),.018))
   else parts.push(...one([
    ()=>[tone('sine',395,350,5,.3,.045,{rise:.08,wet:1}),tone('sine',390,335,5.5,.7,.045,{rise:.12,wet:1})],
    ()=>times(3,i=>[noise(1600,2600,4+i*.35,.16,.05,{q:.9,rise:.05,wet:.4})]),
    ()=>bird(any(3,8),.012)])())
   return parts
  }},
  // 베이커리: 오븐의 온기, 타닥이는 장작, 느긋한 현 소리
  bake:{vol:.42,every:12,room:[210,.09],bar(n,warm){
   const chord=[[262,330,392],[220,277,330],[294,349,440],[196,294,349]][n%4],walk=[0,1,2,1,0,2,1,2]
   const parts=[...pad(chord,.8),...ticks(.04)]
   for(let i=0;i<8;i++)if(warm||Math.random()<.75)parts.push(...pluck(chord[walk[i]]*(i%4===3?2:1),i*1.5,warm?.05:.04))
   if(warm)for(let i=0;i<5;i++)parts.push(...bell(one(chord)*4,.75+i*2.25,.012,1.4))
   for(let i=0;i<9;i++)parts.push(noise(any(1500,3800),1200,any(0,11.5),.02,any(.03,.1),{q:2}))
   return parts
  }},
  // 연구소: 보글거리는 플라스크와 시계
  lab:{vol:.4,every:12,room:[340,.035],bar(n,warm){
   const chord=[[262,330,392],[220,330,392],[175,262,349],[196,294,392]][n%4]
   const parts=[...pad(chord),...ticks(.035)]
   for(let i=0;i<(warm?8:5);i++)if(Math.random()<.8)parts.push(...pluck(one(chord)*2,1+i*(warm?1.3:2.1)+any(0,.1),.03))
   const at=any(2,8);parts.push(...times(5,i=>[blop(any(300,560),at+i*any(.13,.2),.03)]))
   return parts
  }}
 }
 let ctx,out,hall,hiss,claps
 const gain=v=>{const g=ctx.createGain();g.gain.value=v;return g}
 function fill(channels,seconds,make){
  const b=ctx.createBuffer(channels,Math.floor(ctx.sampleRate*seconds),ctx.sampleRate)
  for(let c=0;c<channels;c++)make(b.getChannelData(c));return b
 }
 function ready(){
  if(ctx)return ctx
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  // 소리가 겹쳐도 찢어지지 않게 마지막에 눌러 준다
  const limit=ctx.createDynamicsCompressor();limit.threshold.value=-8;limit.knee.value=4;limit.ratio.value=12
  out=gain(.8);out.connect(limit).connect(ctx.destination)
  hiss=fill(1,5,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1})
  hall=ctx.createConvolver();hall.buffer=fill(2,2.4,d=>{for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**4})
  hall.connect(out)
  return ctx
 }
 // 객석 박수: 사람마다 손바닥 울림의 높이, 빠르기, 거리가 다르다. 고음은 깎아서 부드럽게 만든다.
 function clapping(){
  return claps=claps||fill(2,5,d=>{
   const r=ctx.sampleRate,size=Math.floor(r*.045)
   for(let who=0;who<36;who++){
    const pitch=any(750,1700),pace=any(.25,.37),near=any(.35,.8)
    for(let t=any(0,pace);t<4.9;t+=pace*any(.93,1.07)){
     const w=2*Math.PI*pitch*any(.95,1.05)/r,k=.965,c=2*k*Math.cos(w),v=near*any(.7,1)*.05,at=Math.floor(t*r)
     let y1=0,y2=0,soft=0
     for(let i=0;i<size&&at+i<d.length;i++){
      const y=(Math.random()*2-1)*Math.min(1,i/(r*.002))*Math.exp(-i/(r*.009))+c*y1-k*k*y2
      y2=y1;y1=y;soft+=(y-soft)*.3;d[at+i]+=soft*v
     }
    }
   }
  })
 }
 function play(v,when,to,echo){
  const t=when+v.at,end=t+v.len,g=gain(0);let src,freq
  if(v.t==='noise'||v.t==='claps'){
   src=ctx.createBufferSource();src.buffer=v.t==='noise'?hiss:clapping();src.loop=true
   const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=v.q||1;freq=f.frequency;src.connect(f).connect(g)
  }else{
   src=ctx.createOscillator();src.type=v.t;freq=src.frequency
   if(v.band){const f=ctx.createBiquadFilter();f.type=v.band[1]<1?'lowpass':'bandpass';f.frequency.value=v.band[0];f.Q.value=v.band[1];src.connect(f).connect(g)}
   else src.connect(g)
  }
  freq.setValueAtTime(v.f[0],t);freq.exponentialRampToValueAtTime(v.f[1],end)
  if(v.shake){const l=ctx.createOscillator(),d=gain(v.shake[1]);l.frequency.value=v.shake[0];l.connect(d).connect(freq);l.start(t);l.stop(end)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v.vol,t+(v.rise||.004));if(v.hold)g.gain.setValueAtTime(v.vol,t+v.hold);g.gain.exponentialRampToValueAtTime(.0001,end)
  g.connect(to);if(v.wet){const w=gain(v.wet);g.connect(w).connect(echo)}
  src.start(t,v.t==='noise'?any(0,4):0);src.stop(end+.03)
 }

 let place=null,warm=false,hush=false,bed=null
 const last={};let lately=0
 function sfx(name){
  if(off('mute'))return
  const now=Date.now();if(now-(last[name]||0)<45)return;last[name]=lately=now
  try{
   ready();if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   const own=packs[place]?.[name]||base[name]
   for(const v of typeof own==='function'?own():own)play(v,ctx.currentTime,out,hall)
  }catch{}
 }

 function startBed(){
  if(bed||!beds[place]||off('nobgm')||hush||document.hidden||ctx?.state!=='running')return
  const kind=beds[place],me=bed={dry:gain(0),wet:gain(0),n:0}
  me.dry.connect(out);me.wet.connect(hall)
  for(const g of [me.dry,me.wet]){g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(kind.vol,ctx.currentTime+2)}
  me.room=ctx.createBufferSource();me.room.buffer=hiss;me.room.loop=true
  const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=kind.room[0]
  me.room.connect(f).connect(gain(kind.room[1])).connect(me.dry);me.room.start()
  const bar=()=>{for(const v of kind.bar(me.n++,warm))play(v,ctx.currentTime,me.dry,me.wet)}
  bar();me.timer=setInterval(bar,kind.every*1000)
 }
 function stopBed(fade=.6){
  if(!bed)return
  const me=bed;bed=null;clearInterval(me.timer)
  for(const g of [me.dry,me.wet]){g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,fade/4)}
  setTimeout(()=>{me.room.stop();me.dry.disconnect();me.wet.disconnect()},fade*1000)
 }
 // 브라우저는 첫 터치 뒤에만 소리를 허락한다
 function wake(){
  if(!beds[place]||off('nobgm')||bed)return
  try{ready();ctx.state==='running'?startBed():ctx.resume().then(startBed,()=>{})}catch{}
 }
 for(const e of ['click','keydown'])addEventListener(e,wake,true)
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return
  if(document.hidden){stopBed(0);ctx.suspend().catch(()=>{})}
  else ctx.resume().then(startBed,()=>{})
 })

 // 따로 정한 소리가 없는 버튼은 가볍게 톡
 addEventListener('click',e=>{if(Date.now()-lately>30&&e.target.closest?.('button,a,summary'))sfx('tap')})

 // 엔딩 영상에는 영상의 소리만 나오게 한다
 const film=Miji.ending
 const ending=k=>{hush=true;stopBed();return film(k).finally(()=>{hush=false;startBed()})}

 return {sfx,ending,
  // 장소를 정하면 그곳의 효과음과 배경음을 쓴다
  place(name){place=name},
  // 분위기 바꾸기. true면 사건을 해결한 뒤의 밝은 배경음
  warm(on){if(warm===on)return;warm=on;if(bed){stopBed(2);startBed()}},
  bgm(on){Miji.set('nobgm',on?'0':'1');on?wake():stopBed()}
 }
})())
