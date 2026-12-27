const $=s=>document.querySelector(s),svg=$('svg'),D=Math.PI/180,dialog=$('dialog')
let level,mirrors,target,active,shots,visible,win,guide=true,drag
const goals=['주인공','오른쪽 바닥','흰 형상']
const sources=[[180],[180,220],[180,240,180]], spans=[[60],[140,100],[120,120,120]]
function start(n){
 level=n
 mirrors=[[[400,340,20]],[[220,340,70],[480,122,130]],[[180,340,80],[318.564,100,30],[560,100,50]]][n]
 target=[[280,132.154],[698,305],[691,326.899]][n]
 active=shots=0;visible=false;win=false
 $('#title').textContent=(n+1)+' / 3　'+['사라진 주인공','바닥에 남은 단서','유령의 정체'][n]
 svg.setAttribute('aria-label','조명 설계도 · '+goals[n])
 render()
}
function trace(){
 let x=80,y=340,a=0,path=[[x,y]],angles=[],hit=false
 for(let i=0;i<15;i++){
 let u=Math.cos(a*D),v=-Math.sin(a*D),t=2000,k=-1
 function edge(X,Y,w,h,id){
 let det=u*h-v*w;if(Math.abs(det)<1e-8)return
 let l=((X-x)*h-(Y-y)*w)/det,b=((X-x)*v-(Y-y)*u)/det
 if(l>.001&&l<t&&b>=0&&b<=1){t=l;k=id}}
 mirrors.forEach(([X,Y,A],j)=>{let w=55*Math.cos(A*D),h=-55*Math.sin(A*D);edge(X-w,Y-h,2*w,2*h,j)})
 if(level){edge(405,250,70,0,-1);edge(405,250,0,210,-1);edge(475,250,0,210,-1)}
 let dx=target[0]-x,dy=target[1]-y,l=dx*u+dy*v,d=dx*v-dy*u
 if(l>0&&l<t&&Math.abs(d)<=29){hit=true;t=l;k=-1}
 x+=t*u;y+=t*v;path.push([x,y]);if(k<0)break
 let A=mirrors[k][2];angles[k]=Math.round(Math.acos(Math.min(1,Math.abs(Math.sin((a-A)*D))))/D);a=2*A-a
 }
 return {path,angles,hit}
}
function render(){
 let {path,angles,hit}=trace();win=visible&&hit
 let s='<defs><filter id="halo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter></defs>'
 function line(x,y,X,Y,c,w,extra=''){s+='<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>'}
 function circle(x,y,r,c,b='none',w=2){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>'}
 function label(x,y,t){s+='<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#fff5d7" font-size="28" font-weight="bold" stroke="#071926" stroke-width="6" paint-order="stroke">'+t+'</text>'}
 if(level)s+='<path d="M405 460V250H475V460" fill="#26182a" stroke="#bc8853" stroke-width="5"/><path d="M440 269l20 33-20 33-20-33Z" fill="#92603a"/>'
 mirrors.forEach(([x,y,A],j)=>{
 circle(x,y,64,'#041d2eae',j===active?'#ffda86':'#96b3bc')
 for(let i=0;i<360;i+=10){let u=Math.cos(i*D),v=Math.sin(i*D),r=i%90?57:50;line(x+r*u,y+r*v,x+63*u,y+63*v,'#f3d399',2)}
 if(guide){let u=87*Math.sin(A*D),v=87*Math.cos(A*D);line(x-u,y-v,x+u,y+v,'#83ffdd',3,'stroke-dasharray="7 5"')}
 })
 if(guide)mirrors.forEach(([x,y,A],j)=>{
 let [tx,ty]=mirrors[j+1]||target
 line(x,y,tx,ty,'#b2beff',3,'stroke-dasharray="4 8"')
 let src=sources[level][j],n=A+90
 while(n-src>90)n-=180
 while(n-src< -90)n+=180
 let arc=[]
 for(let k=0;k<=30;k++){let t=(src+(n-src)*k/30)*D;arc.push((x+39*Math.cos(t))+','+(y-39*Math.sin(t)))}
 s+='<polyline points="'+arc.join(' ')+'" fill="none" stroke="#ffbb51" stroke-width="6"/>'
 })
 let points=visible?path:[path[0],mirrors[0].slice(0,2)]
 for(let i=1;i<points.length;i++){
 let [x,y]=points[i-1],[X,Y]=points[i];line(x,y,X,Y,'#ffa72b',15,'opacity=".45"');line(x,y,X,Y,'#fff5b2',5)}
 s+='<path d="M38 316h34l18-10v68l-18-10H38Z" fill="#8b4d28" stroke="#efc478" stroke-width="5"/>'
 circle(87,340,10,'#fff5ba')
 let [X,Y]=target
 if(win)circle(X,Y,55,'#ffcd5099')
 circle(X,Y,29,win?'#fff2a2':'#112137','#ffd175',3)
 label(X,Y-46,goals[level])
 circle(X,Y,11,win?'#a76221':'#ffd175')
 line(X-21,Y,X+21,Y,'#ffe9a1',2);line(X,Y-21,X,Y+21,'#ffe9a1',2)
 mirrors.forEach(([x,y,A],j)=>{
 s+='<g transform="translate('+x+' '+y+') rotate('+(-A)+')" style="cursor:grab"><circle r="74" fill="transparent"/><rect x="-55" y="-7" width="110" height="14" rx="6" fill="#adfaff" stroke="#1d7787" stroke-width="3"/><path d="M-51 0H51" stroke="white" stroke-width="4"/></g>'
 circle(x,y,level===2&&j===1?35:16,'#102831','#efca7b');label(x,y+10,level===2&&j===1?"고정":level===2&&j===2?2:j+1)})
 svg.innerHTML=s
 let A=mirrors[active][2],i=angles[active]
 $('#controls').innerHTML='<button data-turn="-10">↻ 10°</button>'+mirrors.map((m,j)=>level===2&&j===1?'':'<button data-id="'+j+'" aria-pressed="'+(active===j)+'">'+ (j===2?2:j+1)+'번 '+m[2]+'°</button>').join('')+'<button data-turn="10">↺ 10°</button>'
 let incoming=sources[level][active]
 let incidence=Math.round(Math.acos(Math.min(1,Math.abs(Math.cos((incoming-A-90)*D))))/D)
 let conditional=active>0&&angles[active]==null
 let total=spans[level][active]
 $('#report').innerHTML='<b>'+ (active===2?2:active+1)+'번 '+(conditional?'예상 ':'')+'입사각 '+(incidence===90?'없음 · 평행':incidence+'°')+'</b>'+(visible&&i!=null?'　반사각 '+i+'°':'')+'<br>'+(conditional?'앞 거울에서 이 거울 중심으로 빛이 온다고 가정해.':'입사각은 들어오는 빛과 법선 사이의 각이야.')+'<br>거울 중심에서 본 두 방향 사이의 각 '+total+'°'
 drawDial(A)
 $('#msg').textContent=win?'시험광이 목표에 닿았어. 이제 실제 조명을 켜 봐!':!level&&visible?'빛이 빗나갔어. 빛이 간 곳과 목표를 비교하고 거울을 다시 돌려 봐.':level&&visible?(angles[1]==null?'첫 거울에서 빛이 빗나갔어. 보라색 점선과 빛을 비교해 봐.':'마지막 거울에서 반사된 빛을 살펴봐. ②의 각도를 조절해 봐.'):['시험대에서 찾은 규칙을 써 볼 차례야. 다이얼로 거울 각도를 정하고 빛을 쏴 봐. 주황색 호가 입사각이야.','① → ② → 오른쪽 바닥. 거울 번호를 눌러 각각 조절한 뒤 빛을 쏴 봐. 보라색 점선은 목표 경로야.','① → 고정 거울 → ② → 흰 형상. 가운데 거울은 움직일 수 없어. 두 끝의 거울을 조절해 봐.'][level]
 $('#fire').textContent=win?'무대 조명 켜기':'빛 발사 · '+shots+'회 시도'
}
function change(A){A=((Math.round(A/10)*10)%180+180)%180;if(mirrors[active][2]!==A){mirrors[active][2]=A;visible=false;Miji.sfx('turn')}render();keepShow()}
$('#controls').onclick=e=>{let {id,turn}=e.target.dataset;if(id!=null){active=+id;Miji.sfx('tap');render()}else if(turn)change(mirrors[active][2]+Number(turn))}
function pos(e){let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [p.x,p.y]}
svg.onpointerdown=e=>{let [x,y]=pos(e),j=mirrors.findIndex(([X,Y])=>Math.hypot(X-x,Y-y)<83);if(j<0||level===2&&j===1)return;active=j;svg.setPointerCapture(e.pointerId);drag=[x,y,e.pointerId];let [X,Y]=mirrors[j];if(Math.hypot(x-X,y-Y)>49)change(Math.atan2(Y-y,x-X)/D);else render()}
svg.onpointermove=e=>{if(!drag||drag[2]!==e.pointerId)return;let [x,y]=pos(e),[X,Y]=mirrors[active];if(Math.hypot(x-drag[0],y-drag[1])>4&&Math.hypot(x-X,y-Y)>18)change(Math.atan2(Y-y,x-X)/D)}
svg.onlostpointercapture=()=>drag=null
$('#normal').onclick=e=>{guide=!guide;Miji.sfx('tap');e.target.setAttribute('aria-pressed',guide);render()}
$('#reset').onclick=()=>{let old=shots;Miji.sfx('turn');start(level);shots=old;render()}
function popup(title,q){
 $('h2').textContent=title;$('#question').textContent=q;$('#answers').replaceChildren();$('#result').textContent='';$('#close').textContent=$('main').hidden?'무대로 돌아가기':'설계도로 돌아가기'
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
$('#help').onclick=()=>popup('조명 장치 사용법','번호를 눌러 거울을 고르고 거울 끝을 끌어 봐. ↻는 시계 방향, ↺는 반시계 방향으로 한 칸씩 돌아가. 양면 거울이라 180° 돌면 처음과 같아. 황동 다이얼 눈금을 누르면 한 번에 이동해. 수평에서 반시계 방향으로 읽고, 180°는 0°와 같아. 보조선 버튼으로 거울에 수직인 점선을 켜고 끌 수 있어.')
function say(who,line,actions=[]){
 $('#speaker').textContent=who
 $('#speech').textContent=line
 $('#actions').replaceChildren()
 for(let [label,fn] of actions){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=()=>{Miji.sfx('tap');fn()}
 if(label===actions.at(-1)[0])b.className='gold'
 $('#actions').append(b)
 }
}
function showStage(on){
 $('main').hidden=on;$('#scene').hidden=!on;$('#bench').hidden=true
 window.scrollTo(0,0)
}
function enter(n){
 guide=true;$('#normal').setAttribute('aria-pressed','true');start(n);stage=n;keepShow();showStage(false)
}

// 도중에 나가도 이어서 할 수 있게 저장한다. stage: 'bench', 0~2, 'explain'
let stage=null,tests=[],saved=Miji.load('theatre'),tried=saved?.tried||0
function keepShow(){if(stage!=null)Miji.store('theatre',{stage,tests,tried,shots,angles:mirrors?.map(m=>m[2])})}
function resume(){
 stage=saved.stage;tests=saved.tests||[]
 if(stage==='bench')return openBench()
 enter(stage==='explain'?2:stage)
 if(saved.angles?.length===mirrors.length)mirrors.forEach((m,i)=>m[2]=saved.angles[i])
 shots=saved.shots||0
 if(saved.stage==='explain'){stage='explain';keepShow();level=2;return revealed()}
 render();keepShow()
}
function intro(){
 $('#frame').className=''
 $('#base').alt='어두운 극장 오른쪽에 흰 형상이 떠 있다.'
 saved=Miji.load('theatre')
 Miji.warm(false)
 const begin=['목소리 따라가기 →',()=>{
 Miji.sfx('ghost')
 say('어둠 속 목소리　·　무대 왼쪽','“오, 나의 사랑이여! …감독님, 저 아직도 안 보여요?”',[['조명 제어실로 →',()=>{
 say('조명 기사','“거울 각도가 다 틀어졌어요. 조명 세 대를 복구해야 하는데… 전 늘 감으로 맞췄거든요. 빛이 어디로 튈지 미리 알 방법이 있을까요?”',[['반사 시험대로 →',()=>{tests=[];tried=0;stage='bench';mirrors=null;openBench()}]])
 }]])
 }]
 say('극장 감독　·　개막 직전','“주인공이 사라졌어요! 저 하얀 게 나타나더니… 잠깐, 저 목소리 들리세요?”',saved?[begin,['하던 조사 이어서 →',resume]]:[begin])
}

// 반사 시험대: 표적으로 예상하고 빛을 쏘아 확인한 뒤 규칙을 문장으로 정리한다.
let lamp=30,aim=60,beam=false,grab=null
const bench=$('#benchart')
function openBench(){
 $('main').hidden=$('#scene').hidden=true;$('#bench').hidden=false;beam=false
 $('#benchmsg').textContent='먼저 예상해 봐. 빛은 어디로 튕겨 나갈까?';window.scrollTo(0,0);drawBench();keepShow()
}
function drawBench(){
 const at=(deg,r)=>[300+r*Math.sin(deg*D),310-r*Math.cos(deg*D)]
 const seg=([a,b],[c,d],col,w,more='')=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+col+'" stroke-width="'+w+'" '+more+'/>'
 let s='<path d="M50 310A250 250 0 0 1 550 310" fill="#0a2733" stroke="#8f7445"/>'
 for(let t=-90;t<=90;t+=10){
 s+=seg(at(t,250),at(t,t%30?240:232),'#d9ba7c',2)
 if(t%30===0||t%20===0){const [x,y]=at(t,216);s+='<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="15" fill="#f1d9a4">'+Math.abs(t)+'°</text>'}
 }
 s+=seg([300,310],[300,40],'#83ffdd',2,'stroke-dasharray="7 6"')+'<text x="300" y="30" text-anchor="middle" font-size="16" font-weight="bold" fill="#83ffdd">법선</text>'
 const L=at(-lamp,200),T=at(aim,200)
 s+=seg(L,[300,310],'#ffa72b',14,'opacity=".35"')+seg(L,[300,310],'#fff5b2',4)
 if(beam)s+=seg([300,310],at(lamp,250),'#ffa72b',14,'opacity=".45"')+seg([300,310],at(lamp,250),'#fff5b2',5)
 s+='<rect x="190" y="310" width="220" height="13" rx="5" fill="#adfaff" stroke="#1d7787" stroke-width="3"/><text x="300" y="343" text-anchor="middle" font-size="15" fill="#d8f5f5">거울</text>'
 s+='<g transform="translate('+L[0]+' '+L[1]+') rotate('+(-lamp)+')" style="cursor:grab"><circle r="40" fill="transparent"/><path d="M-19 -26H19L24 12H-24Z" fill="#8b4d28" stroke="#efc478" stroke-width="4"/><ellipse cy="13" rx="22" ry="7" fill="#fff5ba"/></g>'
 const hit=beam&&aim===lamp
 s+='<g style="cursor:grab"><circle cx="'+T[0]+'" cy="'+T[1]+'" r="40" fill="transparent"/><circle cx="'+T[0]+'" cy="'+T[1]+'" r="23" fill="'+(hit?'#ffe08a':'#112137')+'" stroke="#ffd175" stroke-width="4"/><circle cx="'+T[0]+'" cy="'+T[1]+'" r="9" fill="'+(hit?'#a76221':'#ffd175')+'"/></g>'
 bench.innerHTML=s
 $('#lampnum').textContent='입사각 '+lamp+'°';$('#aimnum').textContent='내 예상 '+aim+'°'
 $('#benchlog').innerHTML=tests.map(([a,b])=>'<tr><td>'+a+'°</td><td>'+b+'°</td><td>'+a+'°</td></tr>').join('')||'<tr><td colspan=3>빛을 쏘면 기록돼.</td></tr>'
 const kinds=new Set(tests.map(t=>t[0])).size,ready=kinds>=3&&$('#benchrule').hidden
 if(kinds<3)$('#benchrule').hidden=true
 else if(ready){
 $('#benchrule').hidden=false
 Miji.rule($('#benchrule'),['기록을 보고 규칙을 완성해 봐.<br>빛이 거울에서 반사될 때 반사각은 입사각',{o:['보다 크다.','과 같다.','보다 작다.'],a:1,no:'표에서 입사각과 실제 반사각을 한 줄씩 비교해 봐.'},'<br>두 각은 모두 ',{o:['거울 면','법선','조명'],a:1,no:'시험대에서 0°가 적힌 곳에는 무엇이 있었지?'},'에서부터 잰다.'],'이 규칙으로 조명 고치기 →',text=>{
 Miji.note('theatre',{predict:'처음 예상: 입사각 '+tests[0][0]+'°일 때 반사각 '+tests[0][1]+'°',record:tests.slice(-5).map(([a,b])=>'입사각 '+a+'° → 예상 '+b+'°, 실제 반사각 '+a+'°'),rule:text.replace('기록을 보고 규칙을 완성해 봐. ','')})
 say('조명 기사','“입사각과 반사각이 같다! 그럼 이제 감이 아니라 규칙으로 맞출 수 있겠네요. 첫 번째는 주인공 자리입니다.”',[['첫 조명 조절하기',()=>enter(0)]]);stage=0;start(0);keepShow();showStage(true)
 })
 }
}
function setBench(which,v){
 v=Math.max(10,Math.min(80,Math.round(v/10)*10))
 if(which==='lamp'?v===lamp:v===aim)return
 if(which==='lamp')lamp=v;else aim=v
 beam=false;Miji.sfx(which==='lamp'?'turn':'slide');drawBench()
}
$('#bench').addEventListener('click',e=>{const {b,d}=e.target.dataset;if(b)setBench(b,(b==='lamp'?lamp:aim)+ +d)})
const benchAt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(bench.getScreenCTM().inverse());return Math.atan2(p.x-300,310-p.y)/D}
bench.onpointerdown=e=>{const a=benchAt(e);grab=a<0?'lamp':'aim';bench.setPointerCapture(e.pointerId);setBench(grab,Math.abs(a))}
bench.onpointermove=e=>{if(!grab)return;const a=benchAt(e);setBench(grab,grab==='lamp'?-a:a)}
bench.onlostpointercapture=()=>grab=null
$('#shoot').onclick=()=>{
 beam=true;Miji.sfx('light');Miji.sfx(aim===lamp?'hit':'miss')
 if(!tests.some(([a,b])=>a===lamp&&b===aim))tests.push([lamp,aim])
 const left=3-new Set(tests.map(t=>t[0])).size
 $('#benchmsg').textContent=(aim===lamp?'예상한 곳에 빛이 닿았어! ':'빛은 표적이 아니라 다른 곳으로 갔어. ')+(left>0?'다른 입사각으로도 확인해 봐. ('+left+'번 더)':'기록이 모였어. 아래에서 규칙을 정리해 봐.')
 drawBench();keepShow()
 if(left<=0&&innerWidth<750)$('#benchrule').scrollIntoView({block:'center'})
}

function revealed(){
 $('#frame').className='one two lit';showStage(true);Miji.sfx('reveal')
 say('의상 담당　·　3 / 3','“어머, 제 재봉용 마네킹이에요! 그런데 감독님은 아직 유령이라고 믿으세요. 과학자님이 설명해 주실래요?”',[['감독에게 해명하기 →',report]])
}
function reward(){
 showStage(true)
 tried+=shots
 const frame=$('#frame'),was=level
 frame.className=['one','one two','one two lit'][level]
 $('#base').alt=['주인공이 나타났지만 흰 형상이 남아 있다.','오른쪽 바닥에 실타래와 금속 받침대가 보인다.','흰 드레스를 입힌 재봉용 마네킹과 주인공이 보인다.'][level]
 say('조명 기사　·　'+(level+1)+' / 3',['“왼쪽 조명 들어갑니다!”','“이번엔 오른쪽 바닥입니다!”','“마지막 조명, 켭니다!”'][level])
 Miji.sfx('lamp')
 // 조명을 켠 순간 다음 단계까지 저장해 둔다
 if(was<2){start(was+1);stage=was+1}else stage='explain'
 keepShow()
 setTimeout(()=>{
 if(!was)say('주인공　·　1 / 3','“찾아 주셔서 감사합니다. 그런데… 제 옆에 저분도 오늘 출연하시나요?”',[['바닥 조명 조절하기 →',()=>enter(1)]])
 if(was===1)say('극장 감독　·　2 / 3','“저 발밑에 실타래가 있네요. 잠깐, 유령도 바느질을 하나요?”',[['마지막 조명 조절하기 →',()=>enter(2)]])
 if(was===2)revealed()
 },was===2?1900:1150)
}
async function report(){
 const last=tests.at(-1)||[30,30]
 const ok=await Miji.explain('theatre',{who:'극장 감독',open:'분명히 하얀 유령이 떠 있었다고요! 주인공은 사라졌고요!',
 claims:[
 {t:'거울 각도가 틀어져 빛이 주인공에게 닿지 않고, 마네킹의 흰 드레스만 희미하게 비췄어요.',ok:1},
 {t:'유령이 주인공 앞을 막고 서 있었어요.',no:'조명을 켰을 때 주인공 앞에 누가 있던가요? 전 못 봤는데요.'},
 {t:'조명 세 대가 모두 꺼져 있었어요.',no:'다 꺼졌다면 저 하얀 형상은 어떻게 보인 거죠?'}],
 cards:[
 {t:'시험대 기록 · 입사각 '+last[0]+'°일 때 반사각도 '+last[0]+'°',ok:1},
 {t:'마지막 조명을 켜자 흰 드레스를 입은 재봉용 마네킹이 보였다.',ok:1},
 {t:'어둠 속에서 목소리가 들렸다.',no:'목소리요? 그건 어둠 속에 있던 주인공 목소리였잖아요.'},
 {t:'극장 감독은 유령이라고 확신했다.',no:'제가 확신하긴 했죠. 그런데 확신이 증거가 되나요?'},
 {t:'무대 조명은 모두 세 대다.',no:'세 대인 건 맞는데, 그걸로 무엇을 알 수 있죠?'}],
 reasons:[
 {t:'빛은 입사각과 같은 크기의 반사각으로 반사되기 때문에, 거울의 각도가 바뀌면 빛이 가는 곳도 바뀌어요.',ok:1},
 {t:'거울은 빛을 모든 방향으로 똑같이 흩어지게 해요.',no:'그렇다면 거울을 돌려도 무대 밝기는 그대로였겠네요? 아까는 달랐는데요.'},
 {t:'거울을 돌리면 빛이 더 세져서 먼 곳까지 가요.',no:'빛의 세기가 아니라 빛이 닿는 자리가 바뀌던데요?'}],
 thanks:'마네킹이었군요! 그럼 저분 출연료는 안 드려도 되겠네요.',button:'공연 시작!'})
 if(ok)finish()
}
async function finish(){
 Miji.solve('theatre');Miji.del('theatre');stage=null
 await Miji.ending('theatre')
 Miji.warm(true);Miji.sfx('applause')
 $('#frame').classList.add('encore')
 say('사건 해결　✦　공연 재개','유령은 흰 드레스를 입은 마네킹이었어. 입사각과 반사각이 같다는 규칙을 알면 빛을 원하는 곳으로 보낼 수 있지. 객석에서 박수가 터져 나온다!',[['처음부터',intro],['엔딩 다시 보기',()=>Miji.ending('theatre')],['연구소로 →',()=>location.href='index.html']])
 Miji.scrap('theatre')
}
$('#fire').onclick=()=>{
 if(win)return reward()
 shots++;visible=true;Miji.sfx('light');render();Miji.sfx(win?'hit':'miss');keepShow()
}
$('#return').onclick=e=>{e.preventDefault();showStage(true);say('조명 기사　·　'+(level+1)+' / 3','“이번에 밝힐 곳은 '+goals[level]+' 쪽입니다.”',[['이어서 조절하기',()=>showStage(false)]])}
const clues=()=>!$('#bench').hidden?['표의 입사각과 실제 반사각을 한 줄씩 나란히 봐.','조명을 법선에 가까이 옮기면 반사된 빛은 어느 쪽으로 움직여? 멀리 옮기면?','서로 다른 입사각으로 세 번 쏘고, 두 각의 크기를 비교해서 문장을 완성해.']
 :!$('main').hidden?['거울 중심에서 빛이 오는 쪽과 빛을 보내고 싶은 쪽을 찾아봐.'+(level?' 거울이 여러 개면 앞 거울부터 하나씩.':''),'입사각과 반사각이 같으려면 법선은 두 방향 사이의 어디에 있어야 할까?','두 방향 사이의 각을 반으로 나눠. 민트색 법선이 그 한가운데를 지나게 거울을 돌린 뒤 빛을 쏴.']
 :['무대에서 밝은 곳과 어두운 곳을 비교해 봐.','안 보인다고 해서 정말 없는 걸까? 물체를 보려면 무엇이 눈에 들어와야 하지?','대화를 계속 진행해서 조명을 복구하면 알 수 있어.']
Miji.place('theatre')
document.querySelectorAll('header').forEach(h=>Miji.tools(h,()=>Miji.hint(clues())))
intro()