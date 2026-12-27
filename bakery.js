const $=id=>document.getElementById(id),names=['효모 양','온도','시간'],units=['g','℃','분'],values=[[0,1,3,6,10],[5,15,25,35,60],[15,30,60,120,240]],incident=[6,35,120],
labels=['벽돌 식빵','납작이 빵','황금 식빵','푹신할 뻔한 빵','베이커리 점령 반죽'],
lines=['옆집 건설 현장에서 주문이 들어오겠네요.','책갈피로 쓰면 되겠는데요?','드디어 손님에게 팔 수 있겠어요!','방금까지는 분명히 식빵이었는데…','잠깐만요! 저 아직 안에 있어요!'],
fmt=c=>c.map((v,i)=>v+units[i]).join(' · '),diff=(a,b)=>[0,1,2].filter(i=>a[i]!==b[i]),eq=(a,b)=>!diff(a,b).length
// Dimensionless classroom model. Rate, gas retention and vessel capacity are separate.
function simulate(c){
 const [g,T,m]=c,r=[0,.48,1,1.36,1.7][values[0].indexOf(g)]*[.09,.47,1,1.32,0][values[1].indexOf(T)],z=r*m/60
 const volume=u=>u<1?1+u:u<3?2+.4*(u-1):u<3.7?2.8+.3*(u-3):1.2+1.81*Math.exp(-(u-3.7)*1.35)
 const peak=volume(Math.min(z,3.7)),last=volume(z),spill=z>=3?Math.ceil(180/r):0
 const type=z<.15?0:z<.8?1:z>3.7?3:spill?4:2
 return {c:[...c],peak,last,spill,type,at:t=>volume(t*z)}
}
let c=[],logs=[],base=null,busy=false
const gradients=[['cream','#fff5cc','#e7a455'],['crust','#ffe384','#b84c18'],['toast','#db8142','#612821'],['glass','#b6ecf53a','#6799ae62']].map(([id,a,b])=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>').join('')
function paint(v,over=0,bread=-1){
 const y=190-v*51
 let s='<defs>'+gradients+'</defs><ellipse cx="220" cy="201" rx="169" ry="13" fill="#160e1c77"/>'
 if(bread>=0&&bread<4){
 let h=[36,19,118,69][bread],top=190-h
 s+='<ellipse cx="220" cy="190" rx="156" ry="19" fill="#f6dba1" stroke="#b98650" stroke-width="6"/><path d="M111 181 L108 '+top+' '+(bread===3?'Q137 42 200 117 Q264 167 329 98':bread===2?'C78 7 177 9 218 36 C258 7 349 14 332 72':'H332')+' L328 181 Q220 204 111 181Z" fill="url(#'+(bread===0?'toast':'crust')+')" stroke="#9d471e" stroke-width="5"/>'
 if(bread===2)s+='<path d="M154 37Q189 83 171 124 M224 40Q257 82 238 123 M287 38Q310 79 297 118" fill="none" stroke="#ffecac" stroke-width="12" stroke-linecap="round"/>'
 if(bread===0)s+='<path d="M110 165H330M165 145V165M239 165V190M290 145V165" stroke="#733123" stroke-width="4"/>'
 }else{
 s+='<rect x="106" y="31" width="228" height="165" rx="16" fill="url(#glass)" stroke="#ffedcf" stroke-width="4"/><path d="M110 '+(y+10)+' Q220 '+(y-13)+' 330 '+(y+10)+' V181 Q330 192 318 192H122 Q110 192 110 181Z" fill="url(#cream)"/>'
 for(let j=0;j<32;j++)s+='<circle cx="'+(121+j*73%197)+'" cy="'+(y+15+(j*29%100)/100*(165-y))+'" r="'+Math.min(7,(v-1)*(1+j%5))+'" fill="#a162303a" stroke="#fff7cc80"/>'
 for(let j=1;j<=2;j++)s+='<path d="M106 '+(190-j*51)+'h43" stroke="#532718" stroke-width="3"/><text x="72" y="'+(195-j*51)+'" fill="white">'+j+'배</text>'
 s+='<rect x="96" y="31" width="248" height="12" rx="6" fill="#d8f4f870" stroke="#edffff"/><path d="M124 55V175" stroke="#ffffff60" stroke-width="9" stroke-linecap="round"/>'
 if(over)s+='<path d="M109 57 C67 67 97 112 73 106 Q53 102 68 56 Q76 25 143 27 Q219 3 292 28 Q380 16 379 105 C379 210 345 163 349 109 Q346 52 308 88 Q270 116 264 62 Q260 40 226 60 C180 93 183 36 109 57" fill="url(#cream)" transform="translate(0 32) scale(1 '+over+') translate(0 -32)"/>'
 }
 $('art').innerHTML=s;$('art').setAttribute('aria-label',bread>=0?labels[bread]:'반죽 부피 '+v.toFixed(2)+'배')
}
let phase=0,bonus=false,extra=null,winner=null,pair=null,tab=0,guess=null,shown=[],hits=0
// 기록은 조건과 예상만 저장하고, 결과는 같은 모형으로 다시 계산한다.
const outlook=['거의 안 부푼다','알맞게 부푼다','통에서 넘친다','부풀었다 꺼진다'],outcome=l=>[0,0,1,3,2][l.type]
function keepBake(){Miji.store('bake',{runs:logs.map(l=>[l.c,l.guess]),phase,bonus,winner:winner?.id,extra:extra?.id,pair:pair?.map(l=>l.id)})}
function curve(){
 const X=t=>46+t/240*340,colors=['#2f7d87','#c0562a']
 const top=Math.max(3,...shown.map(l=>l.peak)),y=v=>172-(v-1)*(150/(top-1))
 let s='<rect x="46" y="'+y(2.12)+'" width="340" height="'+(y(1.9)-y(2.12))+'" fill="#e8b04a66"/><text x="382" y="'+(y(2.12)-4)+'" text-anchor="end" font-size="12" fill="#83591c">주문 범위</text>'
 s+='<path d="M46 '+y(2.8)+'H386" stroke="#b33" stroke-dasharray="6 5"/><text x="382" y="'+(y(2.8)-4)+'" text-anchor="end" font-size="12" fill="#a22">통이 넘치는 높이</text><path d="M46 14V172H386" fill="none" stroke="#5a3a2a" stroke-width="2"/>'
 for(const v of [1,2,3])s+='<text x="40" y="'+(y(v)+4)+'" text-anchor="end" font-size="13" fill="#4d2d22">'+v+'배</text>'
 for(const t of [0,60,120,180,240])s+='<text x="'+(t===240?399:X(t))+'" y="190" text-anchor="'+(t===240?'end':'middle')+'" font-size="13" fill="#4d2d22">'+t+(t===240?'분':'')+'</text>'
 shown.forEach((l,k)=>{s+='<polyline fill="none" stroke="'+colors[k]+'" stroke-width="4" '+(k?'':'stroke-dasharray="8 5"')+' points="'+Array.from({length:61},(_,i)=>X(l.c[2]*i/60)+','+y(l.at(i/60)).toFixed(1)).join(' ')+'"/><circle cx="'+X(l.c[2])+'" cy="'+y(l.last)+'" r="6" fill="'+colors[k]+'"/>'})
 const d=shown.length===2?diff(shown[0].c,shown[1].c):[]
 return '<small>시간에 따른 반죽 부피　·　기록을 두 개까지 겹쳐 봐</small><div class=pair>'+logs.map(l=>'<button data-show="'+l.id+'" aria-pressed="'+shown.includes(l)+'">#'+l.id+'</button>').join('')+'</div>'+(logs.length?'<svg id=curve viewBox="0 0 400 198" role=img aria-label="반죽 부피 그래프">'+s+'</svg>'+shown.map((l,k)=>'<span class=key style="color:'+colors[k]+'">'+(k?'━':'┅')+' #'+l.id+'　'+fmt(l.c)+'</span>').join('')+(d.length===1?'<p class=rule>다른 조건은 <b>'+names[d[0]]+'</b> 하나야. 두 선이 어디서부터 달라지는지 살펴봐.</p>':d.length>1?'<p class=rule>다른 조건이 '+d.length+'개라 무엇 때문인지 알기 어려워.</p>':''):'<p>실험을 시작하면 그래프가 그려져.</p>')
}
const target=l=>l.type===2&&l.last>=1.9&&l.last<=2.12
const title=l=>l.type===2&&!target(l)?'기본 식빵':labels[l.type]
const record=l=>'최대 '+l.peak.toFixed(2)+'배 · 마지막 '+l.last.toFixed(2)+'배'+(l.spill?' · '+l.spill+'분에 넘침':'')
const ready=()=>winner&&pair
function controls(){
 $('settings').innerHTML=names.map((n,i)=>'<div class=row><b>'+n+'</b>'+values[i].map(v=>'<button aria-label="'+n+' '+v+units[i]+'" aria-pressed="'+(c[i]===v)+'" data-i="'+i+'" data-v="'+v+'" '+(bonus&&i===0?'disabled':'')+'>'+v+units[i]+'</button>').join('')+'</div>').join('')
 $('settings').inert=busy
 $('trial').textContent='실험 '+(logs.length+1)
 $('run').disabled=busy||c.includes(null)||guess==null
 $('run').textContent=busy?'발효 관찰 중…':c.includes(null)?'세 조건을 선택해 줘':guess==null?'결과를 예상해 줘':'실험 시작'
 $('guesses').innerHTML=outlook.map((t,i)=>'<button data-g="'+i+'" aria-pressed="'+(guess===i)+'">'+t+'</button>').join('')
 $('guess').inert=busy
 if(!phase&&c.includes(null))$('settings').children[c.indexOf(null)].classList.add('lit')
 $('run').classList.toggle('lit',!busy&&!phase&&!c.includes(null)&&guess!=null)
}
function showBook(){
 $('total').textContent='기록 '+logs.length+'건'
 $('evidence').textContent=phase?'축제 주문서':'현장 단서'
 $('evidence').setAttribute('aria-pressed',!tab)
 $('historyTab').setAttribute('aria-pressed',tab===1)
 $('graphTab').setAttribute('aria-pressed',tab===2)
 $('note').innerHTML=tab===2?curve():tab?'<small>기록을 눌러 조건 불러오기</small><div id=log>'+([...logs].reverse().map(l=>'<button data-load="'+l.id+'" class="'+(base===l?'selected':'')+'"><strong>'+title(l)+'</strong>#'+l.id+'　'+fmt(l.c)+'<br><small>'+record(l)+'</small></button>').join('')||'<p>실험을 시작하면 여기에 기록돼.</p>')+'</div>':!phase?
 '<small>축제 전날　·　한 통 기준</small><h3>그날의 작업 기록</h3><p class=rule>저울　효모 12g을 두 통에 반씩</p><p>온도계　30℃에서 5℃ 상승</p><p>시계　오후 6시 시작 → 오후 8시 종료</p>':
 '<small>'+(bonus?'선택 도전　·　효모 1g 고정':'축제용 식빵 틀　·　한 통 기준')+'</small><h3>황금 식빵</h3><div class=goal>1.90 ~ 2.12배</div>굽기 직전의 반죽 부피<br><small>한 번도 넘치거나 꺼지지 않아야 해.</small>'+(base?'<p class=rule>기록 #'+base.id+'　'+base.last.toFixed(2)+'배'+(base.spill?' · 넘침':'')+'</p>':'')
 $('mission').innerHTML=!phase?'':bonus?'<button id=leave>선택 도전 그만하기</button>':(winner?'✓':'○')+' 황금 식빵　'+(pair?'✓':'○')+' 한 조건만 바꾼 실험 한 쌍'+(extra?'<p>✦ 효모 1g 도전 성공</p>':winner?'<p><button id=bonus>선택 도전　·　효모 1g으로 굽기</button></p>':'')
 $('finish').hidden=!ready()||bonus;$('finish').classList.add('gold')
 $('book').inert=busy
 if($('bonus'))$('bonus').onclick=()=>{bonus=true;tab=0;reset(null);$('out').textContent='효모가 1g만 남았어요! 다른 조건으로도 될까요?'}
 if($('leave'))$('leave').onclick=()=>{bonus=false;tab=0;reset(winner)}
}
function guide(){
 const incomplete=c.indexOf(null)
 $('guide').textContent=busy?'반죽의 높이를 관찰해 봐.':!phase?(incomplete>=0?'① 사건 재현　·　단서를 보고 '+names[incomplete]+' 버튼을 골라 봐.':guess==null?'① 사건 재현　·　결과를 예상해 봐.':'① 사건 재현　·　실험을 시작해 봐.'):bonus?'선택 도전　·　효모 1g으로 다른 제조법 찾기':ready()?'증거를 모았어! 사건 보고서를 제출해 봐.':winner?'성공한 기록에서 한 조건만 바꿔 비교해 봐.':'② 제조법 복원　·　반죽을 1.90~2.12배로 부풀려 봐.'
}
function refresh(){controls();showBook();guide();$('help').disabled=busy}
function reset(l){
 base=l;c=l?[...l.c]:[null,null,null];if(bonus)c[0]=1;guess=null
 $('out').textContent=l?'기록 #'+l.id+' · '+fmt(c):'효모 양 · 온도 · 시간'
 $('tip').textContent='';$('clock').textContent='0분';$('hot').hidden=true;$('stage').className='';paint(1);refresh()
 if(innerWidth<811)$('settings').scrollIntoView({block:'center'})
}
$('settings').onclick=e=>{
 const {i,v}=e.target.dataset;if(i==null||busy)return
 c[i]=+v;guess=null;Miji.sfx('dial');$('hot').hidden=true;$('stage').className='';controls();guide();paint(1);$('clock').textContent='0분'
 const d=base?diff(c,base.c):[]
 $('out').textContent=d.length>1?'여러 조건이 바뀌어 원인을 구별하기 어려워.':d.length?'#'+base.id+'과 비교 · '+names[d[0]]+'만 변경':c.map((v,k)=>v==null?'?':v+units[k]).join(' · ')
 $('tip').textContent=''
}
function complete(l,prev,d){
 busy=false;l.id=logs.push(l);base=l;l.guess=guess;shown=prev?[prev,l]:[l]
 const right=guess===outcome(l);guess=null;Miji.sfx(['brick','flat','ding','flop','splat'][l.type]);if(target(l))Miji.sfx('good')
 $('hot').hidden=l.type===4;$('stage').className=l.type===4?'spill':''
 const first=!phase&&eq(l.c,incident)
 if(first)phase=l.id
 if(phase&&l.id>phase){
  const match=logs.find(x=>x.id>=phase&&diff(x.c,l.c).length===1&&Math.abs(x.last-l.last)>.05)
  if(!pair&&match)pair=[match,l]
  if(target(l)){
   if(bonus&&!eq(l.c,winner.c)){extra=l;bonus=false}
   if(!winner)winner=l
  }
 }
 paint(l.last,l.type===4?1:0,l.type)
 $('art').setAttribute('aria-label',title(l))
 $('clock').textContent=l.type===4?'넘침!':'구운 결과'
 let msg=['기포가 거의 없어.','조금 부풀었어.',target(l)?'주문한 크기야!':l.last<1.9?'주문보다 작아.':'주문보다 커.','부풀었다가 꺼졌어.','발효 통에서 넘쳤어.'][l.type]
 if(l.c[1]===60&&l.c[0])msg='고온에서 효모가 활성을 잃었어.'
 if(!phase)msg='현장 기록과 달라. 세 단서를 확인해 봐.'
 if(extra===l)msg='효모 1g 도전 성공!'
 if(bonus&&eq(l.c,winner.c))msg='첫 제조법과 다른 조합으로 도전해 봐.'
 $('out').innerHTML='<b>'+title(l)+'</b>　“'+(l.type===2&&!target(l)?'축제용 틀에 안 맞아요!':lines[l.type])+'”<span>'+record(l)+'</span><span>내 예상　'+outlook[l.guess]+' → '+(right?'예상대로야!':'예상과 달라. 왜 그럴까?')+'</span>'
 $('tip').textContent=msg+(phase&&prev&&d.length===1?'　#'+prev.id+' → #'+l.id+'　'+prev.last.toFixed(2)+'배 → '+l.last.toFixed(2)+'배':'')
 tab=phase&&prev&&!first?2:0;refresh();keepBake()
 if(first)$('reveal').showModal()
 else if(innerWidth<811)$('out').scrollIntoView({block:'start'})
}
$('run').onclick=()=>{
 if(busy||c.includes(null))return
 const l=simulate(c),prev=base,d=prev?diff(prev.c,c):[]
 busy=true;refresh();Miji.sfx('ferment');$('hot').hidden=true;$('stage').className='warm'
 $('out').textContent='반죽의 최고 높이와 마지막 높이를 비교해 봐.'
 let start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?80:2600
 function frame(now){
 const t=Math.min(1,Math.max(0,(now-start)/duration)),v=l.at(t)
 paint(v,v>=2.8?Math.min(1,(v-2.8)*9+.18):0)
 $('clock').textContent=Math.floor(c[2]*t)+'분'
 if(t<1)return requestAnimationFrame(frame)
 setTimeout(()=>{
 complete(l,prev,d)
 },duration===80?10:380)
 }
 requestAnimationFrame(frame)
}
$('guesses').onclick=e=>{const g=e.target.dataset.g;if(g==null||busy)return;guess=+g;Miji.sfx('tap');controls();guide()}
$('graphTab').onclick=()=>{tab=2;Miji.sfx('paper');showBook()}
$('note').onclick=e=>{const n=e.target.dataset.show;if(n){const l=logs[n-1];shown=shown.includes(l)?shown.filter(x=>x!==l):[...shown,l].slice(-2).sort((p,q)=>p.id-q.id);return showBook()}const btn=e.target.closest('[data-load]');if(!busy&&btn)reset(logs[+btn.dataset.load-1])}
$('evidence').onclick=()=>{tab=0;Miji.sfx('paper');showBook()};$('historyTab').onclick=()=>{tab=1;Miji.sfx('paper');showBook()}
$('continue').onclick=()=>$('reveal').close()
$('start').onclick=()=>{$('game').hidden=false;$('story').hidden=true;reset(null);scrollTo(0,0)}
$('help').onclick=()=>{$('how').showModal()}
// 저장된 실험을 되살린다.
function restore(k){
 logs=k.runs.map(([c,g],i)=>({...simulate(c),id:i+1,guess:g}))
 const get=id=>id?logs[id-1]:null
 phase=k.phase;bonus=!!k.bonus;winner=get(k.winner);extra=get(k.extra);pair=k.pair?k.pair.map(get):null
 const last=logs.at(-1);shown=[last]
 $('game').hidden=false;$('story').hidden=true;reset(last);scrollTo(0,0)
}
const kept=Miji.load('bake')
if(kept?.runs?.length){const b=document.createElement('button');b.id='again';b.textContent='하던 실험 이어서 →';$('start').after(' ',b);b.onclick=()=>restore(kept)}
$('finish').onclick=async()=>{
 if(!ready()||bonus)return
 const [a,b]=pair,k=diff(a.c,b.c)[0],scene=logs[phase-1],asked=logs.filter(l=>l.guess!=null),right=asked.filter(l=>l.guess===outcome(l)).length
 Miji.note('bake',{predict:'첫 예상: '+fmt(asked[0].c)+' → '+outlook[asked[0].guess],record:['사건 재현 #'+scene.id+': '+fmt(scene.c)+' → '+scene.spill+'분에 넘침','비교 #'+a.id+' '+fmt(a.c)+' → '+a.last.toFixed(2)+'배, #'+b.id+' '+fmt(b.c)+' → '+b.last.toFixed(2)+'배','황금 식빵 #'+winner.id+': '+fmt(winner.c)+' → '+winner.last.toFixed(2)+'배','실험 '+logs.length+'회 중 예상이 맞은 실험 '+right+'회'],rule:'#'+a.id+'과 #'+b.id+'은 '+names[k]+'만 다르다. 나머지 조건을 같게 해야 그 영향을 알 수 있다.'})
 const ok=await Miji.explain('bake',{who:'제빵사',open:'반죽이 살아서 저를 쫓아낸 게 분명하다니까요!',
 claims:[
 {t:'효모 6g, 35℃, 120분이라는 조건이 겹쳐 반죽이 지나치게 부풀었고, 여러 통에서 한꺼번에 넘쳤어요.',ok:1},
 {t:'반죽이 스스로 걸어서 문 앞까지 나왔어요.',no:'정말요? 효모가 살아 있는 건 맞지만, 반죽에 다리는 없었는데요.'},
 {t:'누군가 밤새 밀가루를 더 넣었어요.',no:'통마다 밀가루는 500g 그대로였어요. 그런데 왜 부피가 커졌을까요?'}],
 cards:[
 {t:'사건 재현 실험 #'+scene.id+' · 같은 조건에서 '+scene.spill+'분에 통이 넘쳤다.',ok:1},
 {t:'비교 실험 #'+a.id+'과 #'+b.id+' · '+names[k]+'만 바꾸자 부피가 '+a.last.toFixed(2)+'배에서 '+b.last.toFixed(2)+'배로 달라졌다.',ok:1},
 {t:'옆집은 건설 현장이다.',no:'벽돌 식빵 주문은 고맙지만, 반죽이 왜 넘쳤는지는 모르겠는데요.'},
 {t:'발효 통을 수십 개나 준비했다.',no:'그래서 넘친 양이 많았죠. 그런데 한 통이 왜 넘쳤는지도 알 수 있나요?'},
 {t:'제조법 공책이 반죽에 젖었다.',no:'그건 넘친 다음에 생긴 일이에요. 넘친 까닭이 될 수 있을까요?'}],
 reasons:[
 {t:'효모가 당을 발효하면서 이산화탄소를 만들고, 반죽이 그 기체를 붙잡아 부풀어요.',ok:1},
 {t:'효모가 반죽 전체를 새 효모로 바꾸어서 커져요.',no:'그럼 구운 식빵 속 구멍은 뭐예요? 무언가가 들어 있던 자리 같은데요.'},
 {t:'35℃에서 반죽 속 물이 모두 끓어 수증기가 돼요.',no:'35℃면 따뜻한 물 정도인데, 물이 끓을 수 있나요?'}],
 thanks:'그럼 정말 살아 있긴 했네요, 효모가요! 이제 제가 반죽을 내보낼 차례예요.',button:'축제 문 열기!'})
 if(!ok)return
 Miji.solve('bake');Miji.del('bake');await Miji.ending('bake');Miji.warm(true);Miji.sfx('ding')
 $('game').hidden=$('help').hidden=true;$('story').hidden=false;$('story').classList.add('win')
 $('copy').innerHTML='<small>CASE 04　✦　사건 해결</small><h1>축제의 첫 식빵</h1><div id=loaf></div><p>효모의 양과 반죽 온도, 발효 시간이 겹쳤어.<br>여러 통에서 반죽이 한꺼번에 넘쳐 문 앞까지 흘러간 거야.</p><p>“감사합니다, 과학자님! 덕분에 오늘은 제가 반죽을 내보낼 수 있겠어요.”</p><p>실험 '+logs.length+'회　·　사건 재현과 비교 실험 완료</p><p>나의 황금 식빵　'+fmt(winner.c)+(extra?'<br>효모 1g 도전　'+fmt(extra.c):'')+'</p><button onclick="location.reload()">다시 실험하기</button> <button onclick="Miji.ending(\'bake\')">엔딩 다시 보기</button> <a class=gold href="index.html">연구소로 돌아가기</a>'
 $('loaf').append($('stage'));paint(2,0,2);$('clock').textContent='✦ 황금 식빵';$('hot').hidden=false
 scrollTo(0,0);Miji.scrap('bake')
}
Miji.place('bake');Miji.tools(document.querySelector('header'),()=>Miji.hint(!phase?['현장 단서의 세 줄을 하나씩 읽어 봐.','12g을 두 통에 나누면 한 통에는? 30℃에서 5℃ 오르면? 6시부터 8시까지는 몇 분?','한 통의 효모 양, 오른 뒤의 온도, 걸린 시간을 각각 골라.']
:!winner?['그래프에서 선이 주문 범위에 닿는 때를 봐.','넘치기 전에 멈추려면 무엇을 줄여야 할까? 줄이는 방법은 하나가 아니야.','사건 조건에서 시간이나 온도, 효모 양 가운데 하나를 줄이고 마지막 부피를 비교해 봐.']
:!pair?['기록장에서 성공한 실험을 다시 불러와 봐.','원인을 알아내려면 몇 가지 조건만 달라야 할까?','성공한 기록에서 한 조건만 바꿔 실험해.']
:['그래프에서 두 기록을 겹쳐 봐.','한 조건만 다른 두 선은 어디서부터 벌어질까?','증거가 모두 모였어. 사건 보고서를 제출해 제빵사에게 설명해 봐.']))