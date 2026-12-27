const $=id=>document.getElementById(id),parts=['귀','눈','몸','체표','발','꼬리'],key='102102',
options=[['길고 뾰족한 귀','접고 펼 수 있는 꽃잎 모양의 귀','둥글고 축 처진 귀'],['크고 둥근 눈','작고 가느다란 눈','양옆으로 돌출된 눈'],['가늘고 길쭉한 몸','납작한 몸','동글동글한 몸'],['풍성한 긴 털','벨벳 같은 짧은 털','반짝이는 비늘'],['말랑한 발바닥','물갈퀴가 달린 발','벽을 타는 접착 패드가 있는 발가락'],['짧은 솜방울 꼬리','털이 풍성한 꼬리','길고 유연한 꼬리']],
files=[
['행동','행동 관찰 기록','잠들자 머리 양쪽의 기관이 접혀 머리 윤곽이 매끈해졌다. 현관문이 열리자 두 기관이 여러 갈래로 활짝 펼쳐졌다.','착지 영상을 느리게 보니 바닥에 닿은 발의 도톰한 부분이 눌렸다가 금세 돌아왔다. 수직 유리벽은 오르지 못했다.'],
['측정','신체 측정 보고서','얼굴 너비 16 cm. 두 눈은 앞을 향한다. 한쪽 눈의 가로는 2.8 cm, 세로는 3 cm다.','머리와 꼬리를 뺀 몸통의 길이는 24 cm, 폭은 21 cm, 높이는 20 cm다. 어느 두 값의 차이도 4 cm를 넘지 않는다.'],
['표본','표본 분석 보고서','피부 표면에는 길이 3 mm의 가는 털이 촘촘하다. 단단한 판은 보이지 않는다. 일주일간 방바닥에 떨어진 털도 적었다.','발가락 사이를 잇는 막이나 접착 구조는 없다. 꼬리 끝까지 털 길이는 일정하며 끝부분도 가늘다.'],
['일기','보호자의 일기　·　2126. 5. 17.','혼자 있을 땐 창가에서 잘 놀더니 오늘도 내가 퇴근하자 쪼르르 달려왔다. 잠시 뒤 녀석은 내 옆에서 잠들었다.','잠결에도 내가 곁에 있는지 확인하고 싶은 걸까? 내 새끼손가락에 무언가를 한 바퀴 감아 놓고는 놓아주지 않았다.'],
['환경','미래 환경 보고서　·　가상 시나리오','더워진 도시, 좁은 집, 늘어난 1인 가구. 반려 로봇이 흔해진 시대에도 사람들은 조용히 지내다가 먼저 다가와 교감하는 동물을 좋아했다.','여러 세대 동안 사람들은 털이 적게 빠지고 사람과 잘 어울리는 개체가 자손을 남기도록 도왔다. 어떤 특징이 유전된다면 다음 세대에는 어떤 변화가 생길까?']]
// 부위마다 근거로 인정하는 자료 번호: 귀-행동, 눈-측정, 몸-측정, 체표-표본, 발-행동·표본, 꼬리-표본·일기
const support=[[0],[1],[1],[2],[0,2],[2,3]]
let a=[],proof=[],part=0,file=-1,step=0,read=new Set(),tries=0
function keepZoo(more){Miji.store('zoo',{...Miji.load('zoo'),a,proof,part,file,read:[...read],tries,...more})}
function draw(){
const [e,i,b,f,p,t]=a
// One closed silhouette per build. All attachments share its landmarks.
const [shape,fy,x,arm,w]=[
 ['M0 48 C85 48 91 139 53 165 C38 188 81 276 0 276 C-81 276 -38 188 -53 165 C-91 139 -85 48 0 48Z',112,27,184,48],
 ['M0 112 C65 112 82 148 97 179 C171 202 184 276 0 276 C-184 276 -171 202 -97 179 C-82 148 -65 112 0 112Z',174,63,219,137],
 ['M0 54 C69 54 101 119 105 196 C108 258 73 276 0 276 C-73 276 -108 258 -105 196 C-101 119 -69 54 0 54Z',127,39,191,101]
][b]
const oval=(x,y,w,h,c='url(#fur)')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>',
path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',
pair=s=>'<g>'+s+'</g><g transform="scale(-1 1)">'+s+'</g>',
line=(d,c,n)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+n+'" stroke-linecap="round"/>',
tail=[oval(w+13,231,32,33)+oval(w+17,212,18,18)+oval(w+33,233,17,19),path('M22 244 Q132 279 167 220 L165 230 Q218 197 164 89 L155 121 Q118 130 134 181 L119 163 Q117 227 22 244','url(#ear)'),line('M30 225 C168 287 204 204 169 158 C151 135 123 162 149 179','url(#tail)',29)+line('M140 159 Q136 170 149 179','url(#ear)',29)][t],
ear=[path('M32 -28 Q53 -78 107 -103 Q119 -34 57 -8','url(#fur)')+path('M46 -31 L99 -87 Q95 -36 57 -21','#bb8158'),path('M44 -25 C70 -42 87 -79 110 -62 Q120 -55 117 -42 C143 -39 144 -11 125 -5 C127 22 96 28 72 11 Z','url(#ear)')+path('M62 -18 Q95 -49 118 -43 Q98 -39 62 -18 M64 -12 Q110 -21 126 -5 Q110 -11 64 -12','#9c623867'),path('M46 -34 C123 -94 139 63 93 56 Q70 53 46 -34','url(#ear)')][e],
ex=i?[0,0,[69,88,91][b]][i]:39,
eye=i===1?oval(38,0,13,4,'#382419'):(i?oval(ex,0,23,24):oval(ex,0,16,17,'#9b693e50'))+oval(ex,0,14,15,'url(#iris)')+oval(ex-4,-6,3,3,'#ffffff98'),
foot=[oval(0,0,19,20)+oval(0,6,9,7,'#d6a77d')+[-8,0,8].map(q=>oval(q,-7+Math.abs(q)/3,3,4,'#d6a77d')).join(''),path('M-13 -14 L-27 16 L-9 11 L0 22 L10 11 L27 16 L13 -14Z','#f5ab54'),oval(0,0,17,16)+[-19,0,19].map(q=>line('M0 0L'+q+' 17','#87dac3',9)+oval(q,17,8,7,'#b2ffe5')).join('')][p]
const coat=path(shape,'url(#fur)')+(f===2?path(shape,'url(#scales)'):'')
const gradients=[['fur','#fffdf4','#fae8cd','#c29871'],['ear','#f3d7b6','#d6a980','#a16a42'],['iris','#170f0b','#382012','#714626']].map(([id,l,m,n])=>'<radialGradient id="'+id+'" cx="43%" cy="32%" r="70%"><stop stop-color="'+l+'"/><stop offset=".67" stop-color="'+m+'"/><stop offset="1" stop-color="'+n+'"/></radialGradient>').join('')
$('art').innerHTML='<svg viewBox="-182 -4 394 310" role="img" aria-label="'+a.map((v,k)=>options[k][v]).join(', ')+'"><defs>'+gradients+'<linearGradient id="tail" x2="0" y2="1"><stop stop-color="#edcfac"/><stop offset=".75" stop-color="#ffeed2"/><stop offset="1" stop-color="#c09570"/></linearGradient><pattern id="scales" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="20" height="14" fill="#4ab9b7"/><path d="M0 0Q10 24 20 0" fill="#88e5d9" stroke="#edfbc9"/></pattern></defs>'+oval(6,277,151,12,'#06182963')+tail+'<g transform="translate(0 '+fy+')">'+pair(ear)+'</g><g id="hide">'+coat+'</g><g transform="translate(0 '+fy+')">'+'<g class="blink">'+pair(eye)+'</g>'+line('M0 5 v6','#85543675',1.5)+oval(0,2,5,4,'#784226')+oval(-1,1,1.6,1,'#d19a6c')+'</g>'+pair(oval(x*.83,arm+3,16,16,'#8c53212b')+oval(x*.83,arm,16,16)+'<g transform="translate('+x+' 259)">'+foot+'</g>')+'</svg>'
if(f===0){
const base=$('hide').firstChild,L=base.getTotalLength()
let tuft=''
for(let j=0;j<L;j+=10){
 const {x,y}=base.getPointAtLength(j),next=base.getPointAtLength(j+1)
 tuft+='<g transform="translate('+x+' '+y+') rotate('+Math.atan2(next.y-y,next.x-x)*180/Math.PI+')">'+oval(0,0,11,21)+'</g>'
}
$('hide').insertAdjacentHTML('afterbegin',tuft)
}
}
function buttons(id,list,fn,sel){
$(id).replaceChildren(...list.map((label,k)=>{let el=document.createElement('button');el.textContent=label;el.onclick=()=>fn(k);if(sel!=null)el.setAttribute('aria-pressed',sel===k);return el}))
}
function shuffle(){let old=a.join('');do{a=parts.map(()=>Math.floor(Math.random()*3))}while(a.join('')===key||a.join('')===old);Miji.sfx('turn');changed()}
function changed(){$('check').hidden=false;$('feedback').textContent='';render();keepZoo()}
function render(){
draw()
buttons('tabs',files.map((v,k)=>v[0]+(read.has(k)?'·':'')),k=>{file=k;read.add(k);Miji.sfx('paper');if(step===1)step++;render();keepZoo()},file)
$('count').textContent='확인 '+read.size+' / 5'
$('record').innerHTML=file<0?'<small>운송 상자　·　오류 기록</small><h2>생물 정보가 손상되었습니다.</h2>환경 자료와 행동 기록을 바탕으로 생물 정보를 복원해 주십시오.<p>위쪽 수첩에서 자료를 하나 골라 펼쳐 봐.</p>':'<small>FILE　0'+(file+1)+'　／　2126-H</small><h3>'+files[file][1]+'</h3><p>'+files[file][2]+'</p>'+files[file][3]
buttons('parts',parts.map((v,k)=>v+(proof[k]!=null?'✎':'')),k=>{part=k;if(step===2)step++;Miji.sfx('tap');render()},part)
buttons('choices',options[part].map((s,k)=>'ABC'[k]+'　'+s),k=>{if(a[part]===k)return;if(step===3)step++;a[part]=k;Miji.sfx('tap');changed()},a[part])
buttons('proofs',files.map(v=>v[0]),k=>{if(step===4)step++;proof[part]=proof[part]===k&&!step?null:k;Miji.sfx('tap');changed()},proof[part]??-1)
;[...$('proofs').children].forEach((b,k)=>{b.disabled=!read.has(k);if(b.disabled)b.title='아직 읽지 않은 자료'})
const lack=parts.filter((_,k)=>proof[k]==null).length
$('check').disabled=lack>0;$('check').textContent=lack?'근거를 고를 부위 '+lack+'곳 남음':'복원 결과 확인'
let ids=['','tabs','parts','choices','proofs','check'],target=ids[step]
$('guide').hidden=!step
$('guide').innerHTML='<button id=skip>'+(step===5?'직접 시작':'안내 건너뛰기')+'</button>'+['','① 수첩의 자료를 하나 눌러 단서를 찾아 봐.','② 자료는 펼쳐 둘게. 모형 아래에서 살펴볼 부위를 눌러 봐.','③ 금색은 현재 모습이야. 다른 보기를 눌러 모형을 바꿔 봐.','④ 그 모습을 고른 근거 자료도 하나 골라 줘. 읽은 자료만 고를 수 있어.','⑤ 이제 여섯 부위를 모두 복원해 봐. 모습과 근거가 모두 맞아야 일치로 세고, 맞은 개수만 알려 줄게.'][step]
$('skip').onclick=()=>{step=0;render()}
for(let id of [...ids.slice(1),'random']){$(id).classList.toggle('lit',id===target);$(id).inert=!!step&&step<5&&id!==target}
if(target&&step<5)requestAnimationFrame(()=>$(target).scrollIntoView({block:'center'}))
}
function begin(){Miji.del('zoo');proof=[];$('breed').hidden=true;$('intro').hidden=$('end').hidden=true;$('game').hidden=false;step=1;file=-1;part=0;tries=0;read.clear();$('art').style.setProperty('--bond',0);Miji.warm(false);shuffle();Miji.sfx('box')}
$('start').onclick=$('replay').onclick=begin
$('help').onclick=()=>{if(!$('intro').hidden)return begin();step=1;changed()}
$('random').onclick=shuffle
$('check').onclick=()=>{
step=0;render();tries++
let n=a.filter((v,k)=>v===+key[k]&&support[k].includes(proof[k])).length;keepZoo()
const pct=Math.round(n/6*100)
$('art').style.setProperty('--bond',n/6)
if(n<6){
 Miji.sfx('lock')
 $('check').hidden=true
 $('feedback').innerHTML='<div class="result" tabindex="-1"><div class="scoreline"><div class="lock" aria-hidden="true"></div><div class="stats"><div class="row"><strong>'+n+' / 6 일치</strong><b>복원율 '+pct+'%</b></div><div class="meter" aria-hidden="true"><i style="--pct:'+pct+'%"></i></div><div class="row"><b>'+(n===5?'딱 한 부위 남았어!':(6-n)+'개 부위의 모습이나 근거를 다시 살펴봐.')+'</b><span>'+tries+'차</span></div></div></div><div class="row actions"><button id="review">단서 다시 보기</button><button id="adjust">모형 바꾸기 →</button></div></div>'
 const box=$('feedback').firstElementChild
 box.focus({preventScroll:true});box.scrollIntoView({block:'nearest'})
 const point=id=>{
  const el=$(id)
  el.scrollIntoView({block:'center'})
  el.querySelector('[aria-pressed=true],button').focus({preventScroll:true})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{outline:'3px solid transparent'},{outline:'3px solid #97fff2',outlineOffset:'4px'},{outline:'3px solid transparent'}],{duration:950,iterations:2})
 }
 $('review').onclick=()=>point('tabs')
 $('adjust').onclick=()=>point('parts')
 return
}
new Image().src='homming.png'
Miji.sfx('open');herd=[...first];generation=0;lines2=[[ratio(first)],[]];picks=new Set();herdNote='';foresaw=''
keepZoo({breed:true});openBreed()
}

// 번식 실험: 값은 유전되는 털 길이(mm). 미용한 개체는 겉으로만 짧고 유전되는 길이는 그대로다.
const first=[4,6,8,9,10,11,12,13,14,15,16,17]
let herd=[],generation=0,lines2=[[],[]],picks=new Set(),herdNote='',foresaw='',groomed=9
const ratio=list=>Math.round(list.filter(v=>v<=6).length/list.length*100)
const child=v=>Math.max(2,Math.min(20,v+Math.round(Math.random()*2-1)))
function keepBreed(){keepZoo({breed:true,herd,generation,lines2,foresaw,groomed})}
function fur(mm){
 let s='';const long=mm*1.15
 for(let i=0;i<30;i++){const t=i*12*Math.PI/180;s+='<path d="M'+(50+22*Math.cos(t))+' '+(42+20*Math.sin(t))+'L'+(50+(22+long)*Math.cos(t+.12))+' '+(42+(20+long)*Math.sin(t+.12))+'" stroke="#d9b083" stroke-width="3" stroke-linecap="round"/>'}
 return '<svg viewBox="0 0 100 84" aria-hidden="true">'+s+'<ellipse cx="50" cy="42" rx="24" ry="22" fill="#fae8cd"/><circle cx="42" cy="38" r="3.5" fill="#382012"/><circle cx="58" cy="38" r="3.5" fill="#382012"/><ellipse cx="50" cy="45" rx="3" ry="2" fill="#784226"/></svg>'
}
function openBreed(){
 $('game').hidden=$('intro').hidden=$('end').hidden=$('help').hidden=true;$('breed').hidden=false;scrollTo(0,0);drawBreed()
}
function drawBreed(){
 $('foresee').hidden=!!foresaw;$('lab2').hidden=!foresaw
 buttons('guesses',['거의 그대로','점점 높아진다','점점 낮아진다'],k=>{foresaw=['거의 그대로일 것이다','점점 높아질 것이다','점점 낮아질 것이다'][k];Miji.sfx('tap');keepBreed();drawBreed()})
 $('gen').textContent=generation?generation+'세대 뒤':'처음 무리';$('ratio').textContent='짧은 털 '+ratio(herd)+'%'
 $('herd').replaceChildren(...herd.map((v,i)=>{
 const b=document.createElement('button'),cut=i===groomed&&generation<5
 b.innerHTML=fur(cut?4:v)+(cut?4:v)+' mm<small>'+(cut?'✂ 원래 '+v:'')+'</small>';b.setAttribute('aria-pressed',picks.has(i));b.disabled=generation>=5
 b.onclick=()=>{picks.has(i)?picks.delete(i):picks.size<3&&picks.add(i);Miji.sfx('tap');drawBreed()};return b}))
 $('mate').hidden=generation>=5;$('mate').disabled=picks.size<3
 $('mate').textContent=picks.size<3?'부모로 삼을 개체를 '+(3-picks.size)+'마리 더 골라 봐':'다음 세대 보기 →'
 $('nopick').hidden=!!lines2[1].length
 $('herdmsg').textContent=herdNote||'털이 짧은 가족을 만들고 싶어. 어떤 세 마리를 부모로 삼을까?'
 // 세대별 비율 그래프
 const X=k=>48+k*70,Y=v=>158-v*1.3,draw=(l,c,dash)=>l.length?'<polyline fill="none" stroke="'+c+'" stroke-width="4" '+dash+' points="'+l.map((v,k)=>X(k)+','+Y(v)).join(' ')+'"/>'+l.map((v,k)=>'<circle cx="'+X(k)+'" cy="'+Y(v)+'" r="5" fill="'+c+'"/>').join(''):''
 let s=[0,50,100].map(v=>'<path d="M48 '+Y(v)+'H400" stroke="#ffffff22"/><text x="42" y="'+(Y(v)+5)+'" text-anchor="end" font-size="13" fill="#d8e6e2">'+v+'%</text>').join('')+[0,1,2,3,4,5].map(k=>'<text x="'+X(k)+'" y="180" text-anchor="middle" font-size="13" fill="#d8e6e2">'+(k?k+'세대':'처음')+'</text>').join('')
 s+=draw(lines2[1],'#8fb7d8','stroke-dasharray="7 5"')+draw(lines2[0],'#ffcf74','')
 s+='<text x="60" y="18" font-size="13" font-weight="bold" fill="#ffcf74">━ 부모를 고름</text><text x="170" y="18" font-size="13" font-weight="bold" fill="#8fb7d8">┅ 고르지 않음</text>'
 $('curve').innerHTML=s
 const grown=generation>=5&&lines2[0].at(-1)>=60,ready=grown&&lines2[1].length,box=$('breedrule')
 if(generation>=5&&!grown)$('herdmsg').textContent='짧은 털이 별로 늘지 않았어. 부모로 어떤 개체를 골랐는지 떠올리고 처음 무리로 다시 해 봐.'
 else if(grown&&!ready)$('herdmsg').textContent='짧은 털이 흔해졌어! 그런데 부모를 고른 덕분일까? 고르지 않은 무리와 비교해 봐.'
 else if(ready)$('herdmsg').textContent='두 무리의 그래프를 비교해서 규칙을 정리해 봐.'
 if(ready&&box.hidden){box.hidden=false
 Miji.rule(box,['여러 세대에 걸쳐 짧은 털이 흔해진 까닭은 ',{o:['털을 자주 깎았기','사람이 짧은 털 부모를 골라 번식시켰기','시간이 흘렀기'],a:1,no:'시간은 두 무리에 똑같이 흘렀어. 두 무리에서 다른 점은 무엇이었지? 미용한 개체의 새끼도 떠올려 봐.'},' 때문이다.<br>자손에게 전해지는 것은 ',{o:['살면서 얻은 변화','유전되는 특징'],a:1,no:'털을 깎은 개체의 털은 원래 길었어. 새끼의 털은 어느 쪽을 닮을까?'},'이다.'],'상자를 열 준비 끝! 사육사에게 해명하기 →',text=>{
 Miji.note('zoo',{predict:'짧은 털 부모만 고르면 짧은 털의 비율은 '+foresaw+'.',record:['부모를 고른 무리: 짧은 털 '+lines2[0].join('% → ')+'%','고르지 않은 무리: 짧은 털 '+lines2[1].join('% → ')+'%','복원 결과 확인 '+tries+'번 만에 6 / 6 일치'],rule:text})
 keepZoo({breed:true,ruled:true});defend()
 })}
 if(!ready)box.hidden=true
}
$('mate').onclick=()=>{
 const parents=[...picks],useCut=parents.includes(groomed)
 const next=herd.map((_,i)=>child(herd[parents[i%3]]))
 herdNote=useCut?'미용한 개체의 새끼는 털이 '+next.filter((_,i)=>parents[i%3]===groomed).join(', ')+' mm로 자랐어. 깎은 털은 새끼에게 전해지지 않았네!':'부모의 털 길이와 새끼의 털 길이를 비교해 봐. 다음 부모는 누구로 할까?'
 herd=Miji.mix(next);groomed=herd.indexOf(Math.max(...herd));generation++;lines2[0].push(ratio(herd));picks.clear();Miji.sfx('birth');keepBreed();drawBreed()
}
$('nopick').onclick=()=>{
 let g=[...first];lines2[1]=[ratio(g)]
 for(let k=0;k<5;k++){g=g.map(child);lines2[1].push(ratio(g))}
 herdNote='모든 개체가 새끼를 한 마리씩 남기게 했어. 파란 점선을 봐.';Miji.sfx('birth');keepBreed();drawBreed()
}
$('herdagain').onclick=()=>{herd=[...first];groomed=9;generation=0;lines2[0]=[ratio(first)];picks.clear();herdNote='';Miji.sfx('turn');keepBreed();drawBreed()}
async function defend(){
 const ok=await Miji.explain('zoo',{who:'사육사',open:'100년 만에 이렇게 달라졌다고요? 스스로 변신이라도 한 건가요?',
 claims:[
 {t:'사람들이 여러 세대 동안 원하는 특징을 가진 개체를 골라 번식시켜서, 그 특징이 흔해졌어요.',ok:1},
 {t:'좁은 집에서 살다 보니 필요한 몸으로 스스로 바꾸었어요.',no:'필요하다고 몸이 바뀌면 저도 벌써 날개가 있겠네요. 정말 스스로 바꿀 수 있나요?'},
 {t:'사람들이 털을 계속 깎아 주어서 짧은 털로 태어나게 되었어요.',no:'미용한 개체의 새끼도 털이 짧았나요? 실험 결과가 궁금한데요.'}],
 cards:[
 {t:'번식 실험 · 부모를 고른 무리는 짧은 털이 '+lines2[0][0]+'%에서 '+lines2[0].at(-1)+'%가 되었다. 고르지 않은 무리는 '+lines2[1].at(-1)+'%였다.',ok:1},
 {t:'미래 환경 보고서 · 사람들은 여러 세대 동안 털이 적게 빠지고 잘 어울리는 개체가 자손을 남기도록 도왔다.',ok:1},
 {t:'상자 안에서 “삐유” 하는 소리가 났다.',no:'귀여운 소리였죠. 그런데 그 소리로 100년의 변화를 알 수 있나요?'},
 {t:'보호자가 퇴근하자 쪼르르 달려왔다.',no:'하루 동안의 행동이잖아요. 여러 세대의 변화는 어떻게 알죠?'},
 {t:'미용한 개체는 털이 4 mm로 짧아 보였다.',no:'겉모습은 짧아 보였죠. 그런데 그게 새끼에게도 전해졌나요?'}],
 reasons:[
 {t:'부모의 유전되는 특징이 자손에게 전해져서, 골라 번식시킨 특징의 비율이 세대를 거치며 높아져요. 이것을 인위 선택이라고 해요.',ok:1},
 {t:'살면서 얻은 변화는 모두 자손에게 전해져요.',no:'그럼 제가 염색하면 아이도 그 머리색으로 태어나나요?'},
 {t:'시간이 오래 지나면 모든 동물은 털이 저절로 짧아져요.',no:'고르지 않은 무리도 시간은 똑같이 흘렀는데, 결과가 달랐잖아요?'}],
 thanks:'골라서 이어 온 결과였군요! 물론 이건 여러 미래 중 하나겠죠? 이제 상자를 열어 볼까요?',button:'상자 열기　✦'})
 if(ok)unlock()
}
async function unlock(){
Miji.solve('zoo');Miji.del('zoo');await Miji.ending('zoo');Miji.warm(true);Miji.sfx('chirp')
$('breed').hidden=$('game').hidden=$('help').hidden=true;$('end').hidden=false
$('pic').innerHTML='<img src="homming.png" alt="상자에서 고개를 내밀고 사람의 새끼손가락에 꼬리를 감은 홈밍">'+Array.from({length:20},()=>'<i style="top:'+Math.random()*95+'%;left:'+Math.random()*98+'%;animation-delay:'+Math.random()*2+'s">✦</i>').join('')
scrollTo(0,0);Miji.scrap('zoo')}
$('film').onclick=()=>Miji.ending('zoo')
$('replay').onclick=()=>{$('help').hidden=false;begin()}
const kept=Miji.load('zoo')
if(kept?.a?.length===6){
 const b=document.createElement('button');b.id='again';b.textContent='하던 조사 이어서 →';$('start').after(' ',b)
 b.onclick=()=>{
 ({a,proof=[],part=0,file=-1,tries=0}=kept);read=new Set(kept.read);proof=proof.map(x=>x??undefined)
 if(kept.breed){herd=kept.herd||[...first];generation=kept.generation||0;lines2=kept.lines2||[[ratio(first)],[]];foresaw=kept.foresaw||'';groomed=kept.groomed??9;return openBreed()}
 $('intro').hidden=true;$('game').hidden=false;step=0;render()
 }
}
Miji.place('zoo');Miji.tools(document.querySelector('header'),()=>Miji.hint(!$('breed').hidden?['그래프의 노란 선과 파란 점선을 비교해 봐.','어떤 부모의 특징이 새끼에게 전해졌을까? 미용한 개체는 어땠지?','원래 털이 짧은 개체를 세 마리씩 골라 다섯 세대를 이어 가고, 비교 실험도 눌러 봐.']
:['지금 고른 부위에 대해 말하는 문장을 수첩에서 찾아봐.','한 자료에 두 부위의 단서가 들어 있기도 해. 보기의 말과 자료의 설명이 서로 어긋나지는 않아?','다섯 자료를 모두 펼친 뒤 부위마다 모습을 말해 주는 자료를 짝지어. 크기와 수치는 측정, 털과 발가락은 표본을 봐.']))