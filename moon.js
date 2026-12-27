const $=s=>document.querySelector(s), modal=$('dialog'), body=$('#body'),room=$('#room')
const button=(id,t,cl='')=>'<button class="'+cl+'" data-do="'+id+'">'+t+'</button>', gold=(id,t)=>button(id,t,'gold'), row=(...a)=>'<div class="row">'+a.join('')+'</div>', note=t=>'<div class="note">'+t+'</div>',muted=t=>'<p class="muted">'+t+'</p>',answer='<p id="tell" role="status"></p>',pad=x=>('0'+x).slice(-2)
const blank=()=>({help:{},tutorial:0,ring:60,cal:false,aim:120,photos:[],drawer:false,key:false,archive:false,table:'',time:false,plate:false,aligned:false,north:false,handle:false,mounted:false,bearing:0,done:false,read:false,guide:false,model:{day:3,time:360,logs:[],guess:'',rule:false}})
let s=blank(),labels=matchMedia('(pointer:coarse)').matches,first=true,code=[0,0,0,0],when=[23,1,30],knob=1,order=[],page=0,starState={x:465,y:208,r:60},ruler=0,version=1
try{let data=Miji.get('moon');if(data){s={...blank(),...JSON.parse(data)};if(s.time)s.plate=true;first=!s.met&&!s.read&&!s.photos.length;if(s.aligned)starState={x:165,y:215,r:0}}}catch{}
function save(){Miji.set('moon',JSON.stringify(s));if(s.done)Miji.solve('moon')}
function pop(name,html,wide=false){
 $('h2').textContent=name;body.innerHTML=html;modal.className=wide?'wide':''
 if(!modal.open)modal.showModal()
 addHelp(name);modal.scrollTop=0
}
function tell(t,bad=true){if(t&&bad)Miji.sfx('no');$('#tell').textContent=t;$('#tell').scrollIntoView({block:'nearest'})}
const places=[['shelf','책장',0,9,17,56],['frame','달 액자',19,19,16,31],['desk','책상',17,57,36,38],['box','자료함',86,69,14,24],['clock','천문시계',62,16,12,60],['scope','망원경',74,19,25,47],['window','관측창',36,9,25,48]]
const names=['책장','액자','책상','망원경'],ids=['shelf','frame','desk','scope'],figs=[4,6,1,7],nums=[8,2,3,7],abc=['가','나','다']
function goal(){
 if(s.tracking&&!s.done)return '04 / 04　'+(s.model.rule?'대체 근무자에게 달의 행방을 해명하자.':'달 모형으로 달이 낮에 뜬 까닭을 찾자.')
 if(s.tutorial)return '연습 중　·　빛나는 곳을 따라가 봐.';if(s.done)return '✦ 사건 해결　·　달의 행방을 밝혔어!'
 if(!s.drawer)return '01 / 04　사진 '+s.photos.length+'/4　·　'+(s.photos.length===4?'책상 서랍의 암호를 풀자.':'흩어진 달 사진 네 장을 찾아보자.')
 if(!s.table)return '02 / 04　지난 관측 기록과 일치하는 천문력을 찾자.'
 if(!s.time)return '02 / 04　천문시계에 다음 월출을 예약하자.'
 return '03 / 04　'+(!s.north?'관측창에서 북극성을 찾아보자.':!s.cal?'망원경의 북쪽 기준을 복구하자.':'망원경을 월출 방향으로 돌리자.')
}
function refresh(){
 save();room.className=labels?'labels':'';Miji.warm(!!(s.tracking||s.done));$('header small').textContent='사건 02　·　서울　2026. 5. 23.　'+(s.tracking||s.done?'11:49':'01:30')
 room.innerHTML=alive()+places.map(([k,n,x,y,w,h])=>'<button class="hot" aria-label="'+n+'" data-do="'+k+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"><span>'+n+'</span></button>').join('')
 $('#task').textContent=goal()
 let items=[s.photos.length?button('album','달 사진 '+s.photos.length+'/4'):'',s.drawer?button('records','관측 일지'):'',s.table?button('chart','천문력 '+s.table):'',s.plate?button('plate','별자리판'):'',s.north?button('window','북쪽 지형'):'',s.done?gold('end','결말 보기'):s.tracking?gold('model','달 모형'):''].join('')
 document.querySelector('[data-do="labels"]').textContent=labels?'장소 숨기기':'장소 표시'
 $('#bag').innerHTML='<small>소지품</small>'+(items||muted('조사한 물건이 여기에 모여.'));notebook()
}
// 살아 있는 관측실: 별이 반짝이고 불빛이 흔들린다. 장치가 풀리면 그곳이 빛나고, 달이 뜰 무렵에는 창밖이 낮이 된다. 북쪽 창이라 달은 그리지 않는다.
const lampAt=(x,y,w,c,t)=>'<i class="glow" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;--c:'+c+';--t:'+t+'s"></i>'
function alive(){
 const day=s.tracking||s.done
 return '<div id="pane" class="'+(day?'day':'')+'">'+(day?'':Array.from({length:18},(_,i)=>'<i style="left:'+(6+i*47%89)+'%;top:'+(8+i*31%52)+'%;animation-delay:-'+(i*.73%4).toFixed(2)+'s"></i>').join('')+'<b></b>')+'</div>'
  +lampAt(23.8,53,17,'#ffdc8f',3.7)+lampAt(97.2,21.5,9,'#ffd27a',2.9)+(s.time?lampAt(68.5,32.3,12,'#9ff3e4',2.6):'')+(s.drawer&&!s.table?lampAt(91.3,78.3,11,'#9ff3e4',1.9):'')
}
function closePop(){modal.close();refresh()}
let actions={close:closePop,labels(){labels=!labels;refresh()},rules(){pop('관측실 사용법','<p>마우스를 올리거나 <b>장소 표시</b>를 켜서 일곱 곳을 찾아봐. 물건을 누르면 확대되고, 아래 소지품을 누르면 다시 살펴볼 수 있어.</p><p>장치의 눈금은 누르거나 끌어서 조절해. 막혔다면 힌트를 눌러 봐.</p>'+muted('진행은 이 기기에 저장돼. 닫기 또는 Esc로 관측실에 돌아와.')+row(button('restart','처음부터'),gold('close','탐색하기')+button('tour','첫 조작 다시 배우기')))},
 restart(){pop('처음부터 시작할까?','천문대에서 모은 물건과 단서만 지워져. 사건 해결 표시는 남아.'+row(button('close','취소'),gold('clear','다시 시작')))},
 clear(){s=blank();Miji.del('moon');code=[0,0,0,0];when=[23,1,30];knob=1;starState={x:465,y:208,r:60};ruler=0;order=[];refresh();actions.intro()},
 intro(){pop('새벽 1시 30분, 긴급 신고','<small>2026년 5월 23일　✦　미지로404번길 천문대</small>'+note('<b>대체 근무자</b><p>“관리인님은 휴가 중이고 전 오늘이 첫날이에요. 두 시간 전까지 있던 달이 사라졌어요! 구름도 없는데요?”</p>')+'<p>달의 행방을 밝히고 다음 관측을 준비해 줘. 잠긴 장비를 여는 단서가 관측실 곳곳에 있어.</p>'+gold('tutorial','대체 근무자와 함께 시작하기 →'))},
 tutorial(){beginTour()},tour(){beginTour()},
 log(){pop('관측 수첩',journal()+note('<b>인수인계 메모</b><p>두 시간마다 달의 모양과 위치, 별자리 변화를 기록할 것. 월출과 월몰을 목격하면 시각과 방향도 적어 둘 것. 이상 현상은 연구소로 신고할 것.</p>')+row(button('desk','책상 보기'),button('atlas','달 도감'))+(s.drawer?button('records','지난 관측 일지'):'')+(s.table?button('chart','선택한 천문력'):'')+muted('자료 기준 · 2026년 서울, 한국 표준시. 천문력은 Time and Date의 서울·부산·인천 자료를 사용했어.'))}
}
function journal(){return note('<b>야간 관측 일지 · 서울</b><table><tr><td>5/22　19:30</td><td>해가 지기 전인데 달이 보임.</td></tr><tr><td>21:30</td><td>오른쪽이 밝고 반달보다 조금 가늘다.</td></tr><tr><td>23:30</td><td>서쪽 하늘에 낮게 보임.</td></tr><tr><td>5/23　01:30</td><td>별은 보이는데 달은 안 보임. 신고!</td></tr></table>')}
function moon(n,w=80){
 let path='M50 3 A47 47 0 0 '+(n<4?1:0)+' 50 97 A'+(n===2||n===6?0.01:33)+' 47 0 0 '+([1,5].includes(n)?0:1)+' 50 3'
 return '<svg width="'+w+'" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#111f37"/><path fill="#fff2ce" d="'+(n===0?'':n===4?'M50 3A47 47 0 1 1 49.99 3Z':path)+'"/><g fill="#26334d" opacity=".14">'+[[27,30,10],[40,26,7],[62,42,14],[30,70,8],[71,63,7],[56,78,4],[39,52,6],[64,19,5]].map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>').join('')+'</g></svg>'
}
function photoBtn(k){return button('pic'+k,moon(figs[k])+'<span>사진 '+(k+1)+'</span>','photo')}
function photo(k,back=false){
 let content=back?'<div class="num">'+nums[k]+'</div>':moon(figs[k],160)
 pop('관측 사진 '+(k+1),'<div class=items>'+button((back?'front':'flip')+k,content+(back?'앞면 보기':'뒤집기 ↻'),'photo flip')+'</div>'+muted(back?'뒷면에 숫자가 적혀 있어. 사진을 수집하면 언제든 다시 볼 수 있어.':'사진을 누르면 뒤집을 수 있어.')+(s.photos.includes(k)?button('album','사진첩으로'):gold('get'+k,'사진 수집하기')))
}
for(let k=0;k<4;k++){
 actions['pic'+k]=actions['front'+k]=()=>photo(k)
 actions['flip'+k]=()=>photo(k,true)
 actions['get'+k]=()=>{if(!s.photos.includes(k))s.photos.push(k);refresh();pop('사진 수집　'+s.photos.length+' / 4','<p>'+goal()+'</p>'+muted('마우스를 올리거나 장소 표시를 켜서 조사해 봐. 소지품에서 사진을 다시 볼 수 있어.')+row(button(ids[k],'주변 조사'),gold('close','관측실로')))}
}
function layoutPhotos(){
 const pick=s.photos.filter(k=>!order.includes(k)).map(k=>button('add'+k,moon(figs[k],56)+'사진 '+(k+1),'photo')).join('')
 const strip=Array.from({length:4},(_,j)=>j>=order.length?'<div class="slot">'+(j+1)+'</div>':button('remove'+j,moon(figs[order[j]],55)+'사진 '+(order[j]+1),'photo')).join('')
 return '<div class="grid">'+strip+'</div>'+ (pick?'<div class="items">'+pick+'</div>'+muted('아래 사진을 촬영 순서대로 눌러 올려 봐. 위 사진을 다시 누르면 빠져.'):row(button('reverse','네 장 뒤집기 ↻'),button('empty','배열 비우기')))
}
for(let k=0;k<4;k++){
 actions['add'+k]=()=>{order.push(k);actions.lock()}
 actions['remove'+k]=()=>{order.splice(k,1);actions.lock()}
}
actions.empty=()=>{order=[];actions.lock()}
actions.reverse=()=>{
 let el=$('#strip .grid')
 if(!el)return
 el.innerHTML=order.map(k=>button('lock',String(nums[k]),'photo flip back')).join('')
 $('#strip .row').innerHTML=button('lock','앞면 보기')+button('empty','배열 비우기')
}
function found(k){return s.photos.includes(k)?muted('사진을 챙긴 자리야.'):photoBtn(k)}
function album(){
 return '<div class=items>'+s.photos.map(photoBtn).join('')+'</div>'+muted('사진을 눌러 뒷면을 확인해. 사진 번호와 뒷면 숫자는 달라.')
}
function memo(){return note('“<b>보름달</b>에 촬영을 시작해 다음 보름달 전에 마쳤다. 사진은 네 장만 남겼다. 촬영 순서대로 뒷면 숫자를 읽을 것.”')}
Object.assign(actions,{
 album(){pop('사진첩 · '+s.photos.length+' / 4',album()+row(button('atlas','달 도감'),button('desk','책상으로')))},
 shelf(){pop('호두나무 책장','<div class=book>'+button('atlas','달의 관측')+button('stars','별을 읽는 법')+button('timebook','천문력 읽기')+button('aside','휴가 안내서')+'</div>'+muted('책등을 눌러 꺼내 봐.'))},
 aside(){pop('휴가 안내서',note('“연구소 전화는 꼭 받을 것. 단, 내가 휴가 중일 때는 제외.”')+button('shelf','책장으로'))},
 atlas(){pop('달의 관측','<div class=grid>'+['삭','초승달','상현달','차는 달','보름달','기우는 달','하현달','그믐달'].map((x,i)=>'<div class=photo>'+moon(i,63)+x+'</div>').join('')+'</div>'+muted('왼쪽 위부터 오른쪽으로 읽어. 그믐달 다음은 다시 삭이야. 북쪽을 위로 맞춘 모식도라 실제 하늘에서는 기울어 보일 수 있어.')+'<div class=items>'+found(0)+'</div>'+row(button('shelf','책장'),button('desk','책상으로')))},
 stars(){s.guide=true;refresh();pop('별을 읽는 법',note('<b>북두칠성에서 북극성까지</b><p>국자 끝 두 별, 메라크에서 두베를 향해 선을 그어. 두베에서 같은 방향으로 두 별 간격의 약 다섯 배를 연장한 부근에 북극성이 있어.</p><p>북극성 바로 아래 지평선은 대략 북쪽이야.</p>')+row(button('shelf','책장'),button('window','관측창으로')))},
 timebook(){pop('천문력 읽기',note('천문력은 천체의 움직임을 미리 계산한 표야. 월출은 달이 뜨는 순간, 월몰은 지는 순간이야. 날짜별로 두 사건 중 어느 쪽이 먼저일지 살펴봐.<p>방위각은 북쪽 0°에서 시계 방향으로 재. 동쪽은 90°, 남쪽은 180°, 서쪽은 270°야.</p>')+button('shelf','책장으로'))},
 frame(){pop('벽에 걸린 달','<div class=items><div class=drawer>'+moon(4,152)+'</div></div>'+gold('behind','액자 뒤 살펴보기 ↻'))},
 behind(){pop('액자 뒷면','<div class="drawer items">'+found(1)+'</div>'+button('close','액자 걸어 두기'))},
 desk(){s.read=true;refresh();pop('관리인의 책상',memo()+'<div class=items>'+found(2)+button('log','근무 일지')+button('atlas','달 도감')+'</div>'+gold('lock',s.drawer?'열린 서랍 살펴보기':'서랍의 자물쇠 조사'))}
})
function wheel(arr,i,caption,min,max,update){
 const el=document.createElement('div');el.className='wheel'
 el.innerHTML='<small>'+caption+'</small><button aria-label="'+caption+' 올리기">▲</button><input inputmode="numeric" maxlength="2" aria-label="'+caption+'"><button aria-label="'+caption+' 내리기">▼</button>'
 let input=el.querySelector('input'),show=()=>input.value=max<10?arr[i]:pad(arr[i])
 function set(n){arr[i]=n;show();Miji.sfx('dial');if(update)update()}
 show();input.onfocus=()=>input.select()
 input.oninput=()=>{if(/^\d+$/.test(input.value)&&Number(input.value)>=min&&Number(input.value)<=max){arr[i]=+input.value;if(update)update()}}
 input.onblur=show
 if(update)input.onfocus=()=>{knob=i;input.select();update()}
 el.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{if(update)knob=i;set(min+(arr[i]-min+max-min+1+(k?-1:1))%(max-min+1))})
 $('#wheels').append(el)
}
const oldlog=()=>note('<b>이전 근무자 기록　·　서울</b><p>5월 21일　09:26 월출<br>5월 22일　00:23 월몰 · 10:39 월출</p>')
const data=[['09:24','00:08','10:36','00:43','11:44'],['09:26','00:23','10:39','00:56','11:49'],['09:28','00:24','10:41','00:57','11:51']]
function sheet(i){
 let [a,b,c,d,e]=data[i]
 return note('<b>2026년 5월 · 천문력 '+abc[i]+'</b><table><tr><th>날짜</th><th>월출</th><th>월몰</th><th>월출 방위각</th></tr><tr><td>21일</td><td>'+a+'</td><td>—</td><td>'+[61,60,60][i]+'°</td></tr><tr><td>22일</td><td>'+c+'</td><td>'+b+'</td><td>'+[67,66,66][i]+'°</td></tr><tr><td>23일</td><td>'+e+'</td><td>'+d+'</td><td>74°</td></tr></table>')
}
function selectChart(i){
 page=i
 pop('자료함 · 지명이 지워진 천문력',oldlog()+'<div class=items>'+abc.map((k,j)=>button('table'+j,'자료 '+k,i===j?'chosen':'')).join('')+'</div>'+sheet(i)+muted('기록과 일치하는 천문력을 찾아. 하루 안에 월몰이 월출보다 먼저 올 수도 있어.')+answer+gold('choose','자료 '+abc[i]+' 선택'))
}
abc.forEach((a,i)=>actions['table'+i]=()=>selectChart(i))
Object.assign(actions,{
 lock(){
 if(s.drawer)return actions.drawer()
 pop('네 자리 자물쇠',memo()+(s.photos.length===4?'<div class=column id=strip>'+layoutPhotos()+'</div>':muted('아직 모으지 않은 사진이 있어.'))+'<div class=items id=wheels></div>'+answer+row(button('atlas','달 도감'),gold('unlock','서랍 열기')))
 code.forEach((n,i)=>wheel(code,i,(i+1)+'번째',0,9))
 },
 unlock(){if(s.photos.length<4)return tell('네 장의 사진을 모두 모으자.');if(order.join('')!=='0132')return tell('사진 네 장을 촬영 순서에 맞춰 올려 봐. 보름달이 출발점이야.');if(code.join('')!=='8273')return tell('잠겨 있어. 첫 사진은 보름달이야. 삭을 지나면 다시 어떤 달이 될까?');s.drawer=true;Miji.sfx('open');refresh();missionIntro(1)},
 drawer(){pop('철컥!　책상 서랍',oldlog()+'<p>서랍이 열리자 방 건너편 자료함의 잠금장치도 함께 풀렸어. 지역별 천문력이 들어 있는 곳이야.</p>'+gold('box','자료함 조사하기'))},
 records(){pop('지난 관측 일지',oldlog()+button('box','자료함 조사'))},
 box(){if(s.drawer)return selectChart(page);pop('잠긴 자료함',note('지역별 천문력 보관함 · 책상 서랍을 열면 함께 열림')+button('desk','책상 살펴보기'))},
 choose(){if(page!==1)return tell('지난 관측 기록과 분 단위까지 대조해 봐.');s.table='나';Miji.sfx('good');refresh();actions.chart()},
 chart(){pop('서울 천문력 · 예측 자료',sheet(1)+note('5월 23일　일출 05:17 · 일몰 19:40')+'<p>현재는 5월 23일 새벽 01:30이야. 가장 가까운 <b>다음 월출</b>은 언제일까?</p>'+row(button('close','관측실로'),gold(s.time?'scope':'clock',s.time?'망원경으로':'천문시계로')))},
 clock(){
 if(s.time)return actions.tools()
 if(!s.table)return pop('천문시계','시계판에 작은 글씨가 새겨져 있어.'+note('다음 월출 예약용 · 천문력을 먼저 등록하세요.')+button('box','자료함 확인'))
 pop('02　다음 월출 예약', '<div class=split><div class=column><div id=clockface></div>'+row(button('hour','시침'),button('minute','분침'))+'</div><div class=column>'+sheet(1)+muted('현재 5월 23일 01:30 · 24시간제<br>다음 월출 시각을 아래 칸에 맞춰 봐.')+'<div id=wheels class=items></div>'+answer+gold('reserve','관측 예약')+'</div></div>',true)
 when.forEach((n,i)=>wheel(when,i,['5월 날짜','시','분'][i],i===0?1:0,[31,23,59][i],clockface));clockface()
 },
 hour(){knob=1;clockface()},minute(){knob=2;clockface()},
 reserve(){
 if(when.join()!=='23,11,49')return tell('월몰과 월출을 구분해. 지금부터 처음으로 달이 뜨는 시각을 찾아봐.')
 s.time=s.plate=true;refresh();Miji.sfx('chime');missionIntro(2)
 },
 tools(){pop('천문시계의 숨은 서랍',note('예약 완료　5월 23일 11:49<br>해는 05:17에 떠. 달이 뜰 때는 이미 아침이 지났겠네!')+'<p>서랍에는 북두칠성이 새겨진 <b>투명 별자리판</b>이 들어 있어. 관측창 틀에 꼭 맞아.</p>'+gold('window','관측창으로'))},
 plate(){pop('투명 별자리판','북두칠성의 일곱 별이 새겨진 투명판이야. 관측창에 겹쳐 보자.'+row(button('stars','별 도감'),gold('window','관측창으로')))}
})
const D=Math.PI/180
function coord(cx,cy,r,a){return [cx+r*Math.sin(a*D),cy-r*Math.cos(a*D)]}
function line(p,q,c,w=2,extra=''){return '<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+extra+'/>'}
function dot([x,y],r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
function textAt([x,y],t,size=15,color='#ffe5ae'){return '<text x="'+x+'" y="'+(y+size*.34)+'" fill="'+color+'" text-anchor="middle" font-weight="600" font-size="'+size+'">'+t+'</text>'}
function pointer(e,el){let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());return [p.x,p.y]}
function instrument(id,clock,render){
 let wrap=$(id),el=wrap.querySelector('svg')
 if(!el){
 wrap.innerHTML='<svg class=dial viewBox="0 0 300 300" aria-label="'+(clock?'천문시계':'망원경 방위각')+'"></svg>';el=wrap.firstChild
 let move=e=>{
 const [x,y]=pointer(e,el);if(Math.hypot(x-150,y-150)<25)return
 let v=(Math.atan2(x-150,150-y)/D+360)%360
 const was=clock?when.join():s.bearing
 if(clock){
 if(knob===0)knob=1
 when[knob]=knob===1?Math.round(v/30)%12+(when[1]>=12?12:0):Math.round(v/6)%60
 document.querySelectorAll('#wheels input')[knob].value=pad(when[knob])
 }else s.bearing=Math.round(v)%360
 if(was!==(clock?when.join():s.bearing))Miji.sfx('dial')
 render()
 }
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);move(e)};el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)}
 }
 let parts=dot([150,150],149,'#85542b')+dot([150,150],146,'#f1c683')+dot([150,150],140,'#0c2332')+dot([150,150],90,'#103441')
 const pt=(r,a)=>coord(150,150,r,a)
 for(let j=0;j<60;j++)parts+=line(pt(137,j*6),pt(j%5?131:122,j*6),'#efc680',j%5?1:3)
 for(let i=0;i<12;i++)parts+=textAt(pt(106,i*30),clock?(i||12):(['북','동','남','서'][i/3]||i*30+'°'),clock?19:15)
 if(clock)parts+=line([150,150],pt(68,when[1]*30+when[2]/2),'#ffcd6f',7)+line([150,150],pt(91,when[2]*6),'#a4f8ec',4)
 else parts+=line([150,150],pt(127,s.bearing),'#ffd477',5)+dot(pt(126,s.bearing),6,'#ffefa6')
 el.innerHTML=parts+dot([150,150],9,'#d69f53')+dot([150,150],4,'#091827')
}
function clockface(){
 instrument('#clockface',true,clockface)
 for(let [j,id] of ['hour','minute'].entries())document.querySelector('[data-do="'+id+'"]').classList.toggle('chosen',j+1===knob)
}
const pts=[[147,305],[186,304],[135,248],[165,234],[173,195],[184,164],[168,117],[383,312],[323,217],[329,196],[353,230],[376,254],[383,285],[593,408],[584,371],[556,406],[546,430],[511,431],[257,180],[433,146],[442,43],[413,45],[438,80],[474,108],[533,46],[415,-74],[531,-27],[549,190],[556,231],[506,258],[457,232],[392,173],[346,112],[278,88],[226,219],[231,356],[280,378],[145,393],[83,106],[124,11]],origin=[165,215], links=[[0,1],[1,3],[3,2],[2,0],[3,4],[4,5],[5,6]]
function sky(){
 let el=$('#sky')
 let html='<defs><radialGradient id="g"><stop stop-color="#173657"/><stop offset="1" stop-color="#040d22"/></radialGradient></defs><rect width="700" height="410" fill="url(#g)"/>'
 for(let i=1;i<=275;i++)html+=dot([Math.abs(Math.sin(i*42.104)*1260)%700,Math.abs(Math.sin(i*14.525)*1910)%410],.4+(i%6)*.14,'#adc6ec99')
 pts.forEach((p,i)=>{
 let r=i<8?4.6:3.5
 html+=dot(p,r*2.3,'#9ecaff20')+dot(p,r,'#ffefd2')+dot(p,2,'white')
 })
 const {x,y,r}=starState
 if(s.plate){
 html+='<g transform="translate('+x+' '+y+') rotate('+r+') translate(-165 -215)">'
 if(!s.aligned)html+='<rect x="105" y="88" width="119" height="250" rx="15" fill="#73ebfd24" stroke="#a3ebed" stroke-width="2"/>'+line([165,88],[165,60],'#ffe895')+dot([165,60],14,'#d99d4a')+textAt([165,60],'↻',22,'#10263a')
 links.forEach(([a,b])=>html+=line(pts[a],pts[b],s.aligned?'#eac26d':'#7ce8fa',2))
 pts.slice(0,7).forEach(([a,b])=>html+='<circle cx="'+a+'" cy="'+b+'" r="8" fill="none" stroke="'+(s.aligned?'#ffdc82':'#80efff')+'" stroke-width="2"/>')
 html+='</g>'
 }
 if(s.aligned){
 html+=textAt([129,331],'메라크',16)+textAt([198,331],'두베',16)
 for(let k=1;k<=ruler;k++){
 let p=[186+39*k,304-k];html+=line([p[0]-38,p[1]+1],p,'#92e8db',2,'stroke-dasharray="4 5"')+line([p[0],p[1]-5],[p[0],p[1]+5],'#a2e9db')+textAt([p[0],p[1]-30],k,14)
 }
 }
 if(s.north)html+=horizon()
 el.innerHTML=html
}
function rotate(d){
 starState.r=(starState.r+d+360)%360;Miji.sfx('slide');sky()
}
function bindSky(){
 let el=$('#sky'),drag
 const touch=(units,px)=>Math.max(units,px/el.getScreenCTM().a)
 el.onpointerdown=e=>{
 const [x,y]=pointer(e,el)
 if(s.north||!s.plate)return
 if(s.aligned){
 // 작은 화면에서도 손가락으로 고를 수 있게 범위를 넓히되, 가장 가까운 별을 고른다
 const away=pts.map(([a,b])=>Math.hypot(a-x,b-y)),near=Math.min(...away)
 let nearest=near<touch(17,20)?away.indexOf(near):-1
 if(nearest===7){s.north=true;Miji.sfx('star');refresh();actions.window()}
 else tell('그 별은 아니야. 두베에서 바깥쪽으로 같은 간격을 다섯 번 옮겨 봐.')
 return
 }
 let dx=x-starState.x,dy=y-starState.y
 let [a,b]=coord(starState.x,starState.y,155,starState.r)
 drag={dx,dy,rot:Math.hypot(a-x,b-y)<touch(27,24)}
 el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
 if(!drag||!el.hasPointerCapture(e.pointerId))return
 const [x,y]=pointer(e,el)
 const was=starState.r
 if(drag.rot)starState.r=(Math.round(Math.atan2(x-starState.x,starState.y-y)/D/5)*5+360)%360
 else {starState.x=Math.min(600,Math.max(98,x-drag.dx));starState.y=Math.min(310,Math.max(100,y-drag.dy))}
 if(was!==starState.r)Miji.sfx('slide')
 sky()
 }
 el.onlostpointercapture=()=>drag=null
}
Object.assign(actions,{
 window(){
 let inst=!s.plate?'관측창 틀에 투명판을 끼울 홈이 있어. 지금은 별만 보여.':!s.aligned?'일곱 개의 원에 북두칠성의 별을 모두 담아 봐.':!s.north?'메라크에서 두베 방향으로 두 별의 간격을 연장해. 북극성이라고 생각하는 별을 눌러 봐.':'북극성 아래의 지형을 기억해. 망원경에서 이 지형과 북쪽 표시를 직접 맞춰야 해.'
 let tools=!s.plate?button('clock','천문시계'):!s.aligned?row(button('left','↶ 15°'),button('right','↷ 15°'),gold('align','겹침 확인')):!s.north?row(button('stars','별 도감'),button('measure','자 한 칸 연장'),button('erase','자 지우기')):gold('scope','지형을 수첩에 기록하고 망원경으로 →')
 pop('북쪽 하늘 · 01:30','<p>'+inst+'</p><svg id=sky viewBox="0 0 700 410" aria-label="북두칠성 관측창"></svg>'+tools+answer+muted('관측용 확대 모식도 · 5월 23일 새벽의 북쪽 하늘. 별 크기와 주변의 희미한 별은 식별을 위해 단순화했어.'),true);sky();bindSky()
 },
 left(){rotate(-15)},right(){rotate(15)},
 align(){
 let e=Math.min(starState.r,360-starState.r),d=Math.hypot(starState.x-165,starState.y-215)
 if(e>8||d>19)return tell(d<35?'위치는 가까워. 판의 기울기를 조절해 봐.':'국자의 네 꼭짓점을 먼저 맞춰 봐. 손잡이가 위를 향하는 국자를 찾아봐.')
 starState={x:165,y:215,r:0};s.aligned=true;Miji.sfx('star');refresh();actions.window()
 },
 measure(){ruler=Math.min(5,ruler+1);Miji.sfx('slide');sky();if(ruler===5)tell('자는 대략적인 길잡이야. 끝부분 가까이에 있는 별을 찾아봐.',false)},erase(){ruler=0;sky();tell('')},
 scope(){
 if(!s.time)return pop('황동 망원경','<p>아직 어느 쪽을 봐야 할지 몰라. 다음 월출 시각부터 알아내자.</p><div class=items>'+found(3)+'</div>'+button('close','관측실로'))
 if(!s.north)return pop('기준 방향 미설정','먼저 관측창에서 북극성을 찾고 북쪽 기준을 맞춰야 해.'+gold('window','관측창으로'))
 scopePanel()
 },
 observe(){
 if(!s.cal||gap(s.ring,300)>3)return tell('북쪽 기준이 어긋났어. 관측창에서 본 지형을 다시 확인해.')
 if(gap(s.aim,14)>3)return tell('망원경이 월출 지점을 벗어났어. 23일 자료를 읽고 북쪽에서 시계 방향으로 작은 눈금을 세어 봐.')
 s.tracking=true;Miji.sfx('rise');refresh()
 pop('시간 진행 · 자동 추적',note('05:17　해가 먼저 떠올랐다.<br>11:49　달이 동쪽보다 북쪽으로 16° 치우친 지평선에서 떠오르기 시작한다.')+'<p>대체 근무자　“지금 달을 찾는 거 맞죠? 밖이 대낮인데요?”</p>'+'<p>달은 사라진 게 아니라 낮에 떴어. 그런데 왜 하필 낮일까? 책상 위 달 모형으로 알아보자.</p>'+gold('model','달 모형 살펴보기 →'))
 },
 async finish(){s.done=true;refresh();await Miji.ending('moon');actions.end();Miji.scrap('moon')},film(){Miji.ending('moon')},
 end(){pop('사건 해결　✦　푸른 하늘의 달','<div id=skyday>'+moon(2,140)+'</div><small>5월 23일 18:42　·　해 지기 58분 전　·　남쪽 하늘</small><p>대체 근무자　“다행이다… 제 월급에서 달값을 빼는 줄 알았어요.”</p>'+note('달은 00:56에 졌다가 해가 뜬 뒤인 11:49에 다시 떠올랐어. 낮에도 조건이 맞으면 달을 볼 수 있어. 지금은 상현에 가까운 달이야.')+muted('달의 크기와 모양은 알아보기 쉽게 확대·단순화했어. 오늘 상현 시각은 20:10이야.')+row(button('restart','다시 도전'),button('film','엔딩 다시 보기'),gold('home','연구소로 →')),true)},
 home(){location.href='index.html'},
})



const missions=['잠긴 서랍을 열어라','다음 월출을 예약하라','달이 나타날 방향을 찾아라','왜 낮에 떴는지 밝혀라']
function tasks(i){
 return [
 [['사진 네 장 수집　'+s.photos.length+'/4',s.photos.length===4],['책상에서 촬영 순서 확인',s.read],['단서로 서랍 열기',s.drawer]],
 [['관측 기록과 천문력 비교',!!s.table],['다음 월출 시각 설정',s.time]],
 [['북두칠성 맞추기',s.aligned],['북극성 찾기',s.north],['방위 눈금판 복구',s.cal],['월출 방향 설정',s.tracking||s.done]],
 [['달 모형으로 월출 시각 비교',s.model.rule||s.done],['대체 근무자에게 해명하기',s.done]]
 ][i]
}
const stageNow=()=>s.tracking||s.done?3:s.time?2:s.drawer?1:0
function missionIntro(i){
 pop('0'+(i+1)+'　'+missions[i],note(['“서랍에 중요한 기록이 있대요. 사진 네 장부터 찾아보죠!”','“서랍이 열렸어요! 예전 근무자가 남긴 기록이 있어요.”','“시계 아래 서랍이 열렸어요! 아직 어두울 때 별을 이용해 북쪽을 찾아요.”','“달이 낮에 뜨다니, 고장 난 거 아니에요?”'][i])+'<ol>'+tasks(i).map(([n])=>'<li>'+n+'</li>').join('')+'</ol>'+gold(['close','drawer','tools','model'][i],['관측실 탐색하기','열린 서랍 확인하기','숨은 서랍 확인하기','달 모형 살펴보기'][i]))
}
const directions=['','① 노란 테두리 안의 책상을 눌러 봐.','② 책상 위 달 사진을 눌러 확대해 봐.','③ 사진을 한 번 더 눌러 뒷면을 확인해 봐.','④ 숫자가 적혀 있네! 사진을 소지품에 넣어 봐.','⑤ 아래 소지품함에서 달 사진을 눌러 봐.']
function notebook(){
 const i=stageNow(),steps=tasks(i),idx=steps.findIndex(t=>!t[1])
 $('#mission').innerHTML='<small>임무 수첩　✦　0'+(i+1)+' / 04</small><h3>'+missions[i]+'</h3><ul>'+steps.map(([t,ok],k)=>'<li class="'+(ok?'yes':idx===k?'next':'')+'"><i>'+(ok?'✓':idx===k?'▷':'□')+'</i>'+t+'</li>').join('')+'</ul>'+(s.north?'<p class="clue">관측 메모　북극성 아래에 소나무가 보였다.</p>':'')+button('terms','과학 용어 보기')+(s.time?button('window','관측창 다시 보기'):'')
 let w=$('#walk'),step=s.tutorial
 w.hidden=!step
 w.innerHTML=step?'<b>'+directions[step]+'</b>'+button('skip','연습 건너뛰기'):''
 room.classList.toggle('guiding',step===1)
 room.classList.toggle('dim',step===5)
 document.querySelectorAll('main button').forEach(b=>{
 const target=(step===1&&b.dataset.do==='desk')||(step===5&&b.dataset.do==='album')
 b.classList.toggle('shine',!!target)
 b.disabled=!!step&&!target&&b.dataset.do!=='skip'
 })
}
function beginTour(){
 s.tutorial=1;modal.close();refresh()
 $('#walk').scrollIntoView({block:'nearest'})
}
function tourDialog(step){
 s.tutorial=step;refresh()
 let card=step===2?moon(1,96):step===3?moon(1,158):'<div class="num">3</div>'
 pop('조작 연습　'+step+' / 5','<p class=tip>'+directions[step]+'</p>'+(step===2?note('대체 근무자　“이 사진이 서랍 위에 놓여 있었어요.”'):'')+'<div class="items '+(step===2?'drawer':'')+'">'+(step<4?button('practice',card+(step===2?'달 사진':'뒤집기 ↻'),'photo learn'):('<div class="photo flip">'+card+'</div>'))+'</div>'+(step===4?button('collect','사진 수집하기','gold learn'):'')+button('skip','연습 건너뛰기'))
}
const desktop=actions.desk,showAlbum=actions.album,oldLog=actions.log
Object.assign(actions,{
 desk(){if(s.tutorial===1)return tourDialog(2);desktop()},
 practice(){tourDialog(s.tutorial+1)},
 collect(){if(!s.photos.includes(2))s.photos.push(2);s.tutorial=5;modal.close();refresh();$('#bag').scrollIntoView({block:'nearest'})},
 album(){
 if(s.tutorial!==5)return showAlbum()
 s.tutorial=0;refresh()
 pop('연습 완료　·　달 사진첩','<div class=items><div class=photo>'+moon(1,84)+'사진 3</div></div><p>이렇게 모은 물건은 소지품함에서 다시 볼 수 있어. 장소가 안 보이면 <b>장소 표시</b>를 눌러 봐.</p>'+gold('nextGoal','현재 임무 확인 →'))
 },
 nextGoal(){missionIntro(stageNow())},
 skip(){s.tutorial=0;closePop()},
 terms(){pop('관측 용어 사전',note('<b>위상</b>　지구에서 본 달의 밝은 부분의 모양.<p><b>월출 · 월몰</b>　달이 지평선 위로 뜨는 순간과 아래로 지는 순간.</p><p><b>천문력</b>　천체의 움직임을 미리 계산한 표. 직접 보고 적은 관측 일지와 비교해 봐.</p><p><b>북극성</b>　북쪽 하늘에서 북쪽을 찾는 기준으로 쓰는 별.</p><p><b>방위각</b>　북쪽을 0°로 두고 시계 방향으로 잰 각도. 동쪽 90°, 남쪽 180°, 서쪽 270°야.</p>')+button('close','관측실로'))},
 log(){oldLog();if(s.north)body.insertAdjacentHTML('afterbegin',note('<b>북쪽 지형 기록</b>　북극성 아래에 소나무가 보였다.'))}
})
const helps={
 '네 자리 자물쇠':[['사진 배열판','아래 사진을 순서대로 누르면 위 칸에 올라가. 잘못 놓은 사진은 다시 눌러 빼. 네 장을 다 놓고 ‘네 장 뒤집기’를 눌러 봐.'],['자물쇠','각 칸의 ▲ ▼를 누르거나 숫자를 입력해. 위 사진의 번호와 뒷면에 적힌 숫자를 구분해 줘.']],
 '자료함 · 지명이 지워진 천문력':[['자료 비교','가·나·다를 번갈아 눌러 봐. 지난 관측 일지와 같은 날짜의 월출(뜨는 시각), 월몰(지는 시각)이 모두 일치하는 자료를 선택해.']],
 '02　다음 월출 예약':[['천문시계','시침을 누르고 시계판에서 시간을 선택한 뒤 분침을 눌러 분을 정해. 아래의 ▲ ▼나 숫자 칸으로도 변경할 수 있어. 24시간제라 오전 1시는 01, 오후 1시는 13이야.']],
 '03　망원경 조정':[['눈금판과 방향 바늘','먼저 황동 테두리의 북쪽 표시를 관측창에서 본 지형에 맞춰 고정해. 그다음 안쪽 바늘을 따로 돌려. 눈금을 누르거나 끌고, 화살표로 한 칸씩 조절할 수 있어.']]
}
function addHelp(title){
 let info=helps[title]
 if(title.startsWith('북쪽 하늘')&&s.plate&&!s.north)info=s.aligned?[['관측용 자','자 한 칸은 메라크와 두베 사이의 거리야. ‘별 도감’에서 필요한 길이를 확인한 뒤 자를 한 칸씩 늘려 봐. 마지막엔 숫자가 아닌 별을 눌러.']]:[['투명 별자리판','푸른 판 안쪽을 끌면 이동해. 금색 ↻ 손잡이를 끌면 회전해. 국자를 이루는 일곱 별에 원이 겹치면 ‘겹침 확인’을 눌러.']]
 if(!info)return
 const extra=info.map(([name,copy])=>{
 let open=!s.help[name];s.help[name]=true
 return '<details class=guide '+(open?'open':'')+'><summary>조작법 · '+name+'</summary><p>'+copy+'</p></details>'
 }).join('')
 body.insertAdjacentHTML('afterbegin',extra);save()
}
const landmarks=[
 ['바위',228,'<path d="M-23 15L-21 -6 -12 -17 -3 -8 1 15ZM2 15L4 -15 12 -21 20 -8 22 15Z" fill="#ad9f8d"/>'],
 ['소나무',300,'<path d="M0 17V-14" stroke="#ba7640" stroke-width="6"/><path d="M0 -26L-13 -7H-7L-18 4H-10L-21 14H21L10 4H18L7 -7H13Z" fill="#54cdac"/>'],
 ['산봉우리',48,'<path d="M-24 14L0 -19 24 14Z" fill="#6c97b7"/><path d="M-10 -6L0 -19 10 -6 0 -9Z" fill="#fff3d7"/>'],
 ['풍차',112,'<path d="M-11 16L-6 -9H6L11 16Z" fill="#b9845c"/><path d="M-16 -20L16 9M16 -20L-16 9" stroke="#ffe5ab" stroke-width="5"/>'+dot([0,-5],4,'#995832')],
 ['종탑',166,'<path d="M-10 16V-8H10V16Z" fill="#d49e79"/><path d="M-14 -8L0 -25 14 -8Z" fill="#ce5145"/>'+dot([0,0],5,'#fff1ac')]
]
function terrain(j,x,y,scale=1,top=false){
 return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+landmarks[j][2]+textAt([0,top?-37:29],landmarks[j][0],16)+'</g>'
}
function horizon(){
 return '<path d="M0 367Q110 328 255 369T480 363T700 362V410H0Z" fill="#0b2d35"/>'+line(pts[7],[383,345],'#ffdc82',2,'stroke-dasharray="4 4"')+textAt([424,309],'북극성',17)+terrain(0,120,371)+terrain(1,383,369)+terrain(2,605,370)
}
const mod=x=>(x%360+360)%360,gap=(a,b)=>Math.abs(mod(a-b+180)-180)
function scopePanel(){
 pop('03　망원경 조정','<div class="split"><div class=column><svg id=telescope viewBox="0 0 500 500" role=img aria-label="지형이 표시된 이중 방위 다이얼"></svg><div class=adjust>'+button('ccTen','↶ 10°')+button('ccOne','↶ 1°')+button('cwOne','↷ 1°')+button('cwTen','↷ 10°')+'</div></div><div class=column id=taskSide></div></div>',true)
 renderCompass();scopeGuide()
 let el=$('#telescope')
 function set(e){
 let [x,y]=pointer(e,el);if(Math.hypot(x-250,y-250)<25)return
 let a=mod(Math.round(Math.atan2(x-250,250-y)/D))
 if((s.cal?s.aim:s.ring)!==a)Miji.sfx('crank')
 if(!s.cal)s.ring=a;else s.aim=a
 renderCompass()
 }
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);set(e)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))set(e)}
 el.onlostpointercapture=save
}
function scopeGuide(){
 $('#taskSide').innerHTML=(s.cal?
 '<h3 class=tip>② 안쪽 바늘로 월출 방향 설정</h3>'+sheet(1)+'<p>5월 23일 월출 방위각을 찾아. 북쪽부터 시계 방향으로 재면 돼.</p>'+muted('황동 눈금 한 칸은 10°, 안쪽 가는 눈금 한 칸은 1°야. 민트색 바늘을 끌거나 원하는 눈금을 눌러 봐. 오차 ±3°까지 허용해.')+answer+row(button('loosen','눈금판 다시 맞추기'),gold('observe','관측 시작')):
 '<h3 class=tip>① 바깥 눈금판 복구</h3>'+note('대체 근무자　“청소하다 눈금판을 돌려 버렸어요. 어느 쪽이 북쪽이었죠?”')+'<p>북극성 아래에 있던 지형을 찾아. 바깥 고리를 돌려 <b>북 N</b> 표시를 그 지형 옆의 금색 점과 맞춰 봐.</p>'+muted('위에서 내려다본 관측대야. 지형은 고정돼 있어. 고리를 끌거나 원하는 위치를 눌러.')+answer+row(button('landnote','관측 메모'),gold('calibrate','눈금판 고정')))
}
function renderCompass(){
 const el=$('#telescope'),pt=(r,a)=>coord(250,250,r,a)
 let html=dot([250,250],182,'#976339')+dot([250,250],177,'#ebbe72')+dot([250,250],172,'#0a1e34')+dot([250,250],116,'#285061')+dot([250,250],111,'#092038')
 landmarks.forEach(([,a],j)=>{let [x,y]=pt(214,a);html+=terrain(j,x,y-4,.96,j===1||j===2)+dot(pt(183,a),5,'#ffdf83')})
 for(let a=0;a<360;a++){
 let b=a+s.ring
 if(a%10===0)html+=line(pt(169,b),pt(a%30===0?149:156,b),'#f5ca7a',a%30?1.8:3)
 html+=line(pt(114,b),pt(a%10===0?97:a%5===0?102:108,b),a%5?'#72999f':'#ffe2a1',a%5?1:2)
 }
 ;['북 N','동 90°','남 180°','서 270°'].forEach((t,j)=>{
 let a=s.ring+j*90
 html+='<g stroke="#0a1e34" stroke-width="6" stroke-linejoin="round" paint-order="stroke">'+textAt(pt(134,a),t,j===0?20:16,j===0?'#ffcb69':'#ffebc6')+'</g>'
 })
 html+=line(pt(153,s.ring),pt(177,s.ring),'#ffbb38',7)
 let ink=s.cal?'#68f9e5':'#648994'
 html+=line(pt(-34,s.aim),pt(163,s.aim),ink,5)+line(pt(145,s.aim-4),pt(163,s.aim),ink,5)+line(pt(145,s.aim+4),pt(163,s.aim),ink,5)+dot([250,250],46,'#bd8545')+dot([250,250],42,'#11273d')+textAt([250,250],s.cal?'바늘':'눈금판',19, s.cal?ink:'#ffcf78')
 el.innerHTML=html
}
function adjust(delta){const key=s.cal?'aim':'ring';s[key]=mod(s[key]+delta);Miji.sfx('crank');renderCompass();save()}
Object.assign(actions,{
 ccTen(){adjust(-10)},cwTen(){adjust(10)},ccOne(){adjust(-1)},cwOne(){adjust(1)},
 landnote(){tell('관측 수첩　·　북극성 바로 아래에는 소나무가 있었어.',false)},
 calibrate(){
 if(gap(s.ring,300)>3)return tell('북쪽 표시가 어긋났어. 관측 메모에서 지형을 다시 확인해 봐.')
 s.ring=300;s.cal=true;Miji.sfx('clack');s.tracking=false;refresh();scopeGuide();renderCompass();modal.scrollTop=0
 },
 loosen(){s.cal=false;s.tracking=false;refresh();scopeGuide();renderCompass()},
})
// 달 모형: 북극 위에서 내려다본 지구와 달. 햇빛은 오른쪽에서 온다.
const MONTH=29.53,riseAt=day=>Math.round(((6+day*24/MONTH)%24)*60),clockText=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60),need=[7,8,15]
const phaseOf=day=>Math.round(day/MONTH*8)%8,phaseName=day=>['삭','초승달','상현 무렵','차는 달','보름 무렵','기우는 달','하현 무렵','그믐달'][phaseOf(day)]
function modelPanel(){
 const m=s.model
 pop('04　달 모형',(m.guess?'':note('<b>먼저 예상해 봐.</b><p>오늘 달은 11:49에 떠. 내일 달은 언제 뜰까?</p>')+row(button('guess0','오늘보다 일찍'),button('guess1','오늘과 같은 때'),button('guess2','오늘보다 늦게')))+(m.guess?'<div class=split><div class=column><svg id=orbit viewBox="0 0 320 300" aria-label="북극 위에서 본 달 모형"></svg><label class=slide>달의 위치 <b id=dayText></b><input id=daySlide type=range min=0 max=29 step=1></label></div><div class=column><svg id=horizon viewBox="0 0 320 190" aria-label="남쪽을 보고 선 서울의 하늘"></svg><label class=slide>서울의 시각 <b id=timeText></b><input id=timeSlide type=range min=0 max=1430 step=10></label>'+gold('logRise','지금이 월출! 기록하기')+answer+'</div></div><div id=modelLog></div><div id=modelRule class=krules></div>'+muted('크기와 거리는 실제 비율이 아니야. 모형은 해가 6시에 뜨고 18시에 지는 날을 가정했어. 실제 월출은 계절과 장소에 따라 더 크게 달라져. 5월 22일 10:39 → 23일 11:49처럼 말이야.'):''),true)
 if(!m.guess)return
 $('#daySlide').oninput=e=>{m.day=+e.target.value;Miji.sfx('turn');drawModel()}
 $('#timeSlide').oninput=e=>{m.time=+e.target.value;Miji.sfx('dial');drawModel()}
 $('#daySlide').onchange=$('#timeSlide').onchange=save
 const el=$('#orbit'),drag=e=>{const [x,y]=pointer(e,el);if(Math.hypot(x-140,y-150)<45)return;const was=m.day;m.day=Math.min(29,Math.round(mod(Math.atan2(150-y,x-140)/D)/360*MONTH));if(was!==m.day)Miji.sfx('turn');drawModel()}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag(e)};el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))drag(e)};el.onlostpointercapture=save
 drawModel()
}
function drawModel(){
 const m=s.model,e=m.day/MONTH*360,q=(m.time/60-12)*15,at=(r,a)=>[140+r*Math.cos(a*D),150-r*Math.sin(a*D)]
 let h='<rect width="320" height="300" rx="10" fill="#071025"/>'
 for(let y=45;y<=255;y+=42)h+=line([316,y],[288,y],'#ffd56b',3)+'<path d="M282 '+y+'l9 -5v10z" fill="#ffd56b"/>'
 h+=textAt([296,18],'햇빛',14)+'<circle cx="140" cy="150" r="108" fill="none" stroke="#4e6687" stroke-dasharray="4 6"/>'
 h+='<circle cx="140" cy="150" r="36" fill="#17304f"/><path d="M140 114A36 36 0 0 1 140 186Z" fill="#59a9d6"/>'
 const [ox,oy]=at(36,q),[tx,ty]=[Math.sin(q*D),Math.cos(q*D)]
 h+=line([ox-tx*60,oy-ty*60],[ox+tx*60,oy+ty*60],'#92e8db',2,'stroke-dasharray="5 4"')+dot([ox,oy],7,'#ff9c6b')+textAt(at(56,q),'서울',13)
 const M=at(108,e)
 h+='<g style="cursor:grab"><circle cx="'+M[0]+'" cy="'+M[1]+'" r="26" fill="transparent"/><circle cx="'+M[0]+'" cy="'+M[1]+'" r="14" fill="#26334d" stroke="#cdb98d"/><path d="M'+M[0]+' '+(M[1]-14)+'a14 14 0 0 1 0 28z" fill="#fff2ce"/></g>'
 $('#orbit').innerHTML=h
 // 남쪽을 보고 섰을 때: 왼쪽이 동쪽
 const place=a=>{const H=mod(q-a+180)-180;return [160+H/90*125,150-Math.cos(H*D)*112,Math.abs(H)<=91]}
 const day=Math.cos(q*D),sun=place(0),mo=place(e),color=day>.1?'#5ba3d6':day>-.1?'#8a6a8f':'#0a1630'
 let k='<rect width="320" height="190" rx="10" fill="'+color+'"/>'
 if(sun[2])k+=dot(sun,13,'#ffdf6b')
 if(mo[2])k+=moon(phaseOf(m.day),34).replace('<svg ','<svg x="'+(mo[0]-17)+'" y="'+(mo[1]-17)+'" height="34" ')
 k+='<path d="M0 152Q90 142 160 151T320 150V190H0Z" fill="#0b2d35"/>'+textAt([26,174],'동',16)+textAt([160,174],'남',16)+textAt([294,174],'서',16)
 $('#horizon').innerHTML=k
 $('#dayText').textContent=m.day+'일째 · '+phaseName(m.day);$('#timeText').textContent=clockText(m.time)
 $('#daySlide').value=m.day;$('#timeSlide').value=m.time
 const has=d=>m.logs.find(l=>l[0]===d),ready=need.every(has)
 $('#modelLog').innerHTML='<table><tr><th>달의 위치</th><th>모양</th><th>모형의 월출</th></tr>'+[...m.logs].sort((a,b)=>a[0]-b[0]).map(([d,t])=>'<tr><td>'+d+'일째</td><td>'+phaseName(d)+'</td><td>'+clockText(t)+'</td></tr>').join('')+need.filter(d=>!has(d)).map(d=>'<tr><td>'+d+'일째'+(d===7?' (오늘과 비슷)':d===8?' (내일)':' (보름 무렵)')+'</td><td colspan=2>월출을 찾아 기록해 봐.</td></tr>').join('')+'</table>'
 const box=$('#modelRule');box.hidden=!ready
 if(ready&&!box.innerHTML)Miji.rule(box,['기록에서 찾은 규칙<br>달이 지구 둘레를 도는 동안, 달이 뜨는 시각은 날마다 ',{o:['빨라진다.','똑같다.','늦어진다.'],a:2,no:'7일째와 8일째 월출 시각을 비교해 봐.'},'<br>상현 무렵의 달은 ',{o:['해 뜰 무렵','한낮','해 질 무렵'],a:1,no:'7일째 달이 뜬 시각에 해는 어디쯤 있었지?'},'에 떠서, 낮 하늘에서도 볼 수 있다.'],'규칙 정리하고 해명하러 가기 →',text=>{
 m.rule=true
 Miji.note('moon',{predict:'오늘 11:49에 뜬 달은 내일 '+m.guess+' 뜰 것이다.',record:need.map(d=>d+'일째('+phaseName(d)+') → 모형의 월출 '+clockText(has(d)[1])),rule:text.replace('기록에서 찾은 규칙 ','')})
 refresh();actions.report()
 })
}
;['일찍','같은 때','늦게'].forEach((t,i)=>actions['guess'+i]=()=>{s.model.guess=t==='같은 때'?'같은 때에':'더 '+t;save();modelPanel()})
Object.assign(actions,{
 model(){modelPanel()},
 logRise(){
 const m=s.model,off=Math.abs((m.time-riseAt(m.day)+2160)%1440-720)
 if(off>12)return tell('달이 동쪽 지평선에 막 걸리는 순간이 월출이야. 시각을 조절하며 하늘을 살펴봐.')
 m.logs=[...m.logs.filter(l=>l[0]!==m.day),[m.day,m.time]];save();Miji.sfx('good');tell(m.day+'일째 월출 '+clockText(m.time)+' 기록!',false);drawModel()
 },
 async report(){
 if(!s.model.rule)return modelPanel()
 modal.close()
 const ok=await Miji.explain('moon',{who:'대체 근무자',open:'구름도 없었는데 달이 정말 사라졌다니까요! 제가 뭘 잘못 누른 걸까요?',
 claims:[
 {t:'달은 00:56에 서쪽 지평선 아래로 졌고, 해가 뜬 뒤인 11:49에 다시 떴어요.',ok:1},
 {t:'두꺼운 구름이 달만 가렸어요.',no:'구름은 없었어요. 별은 멀쩡히 보였거든요.'},
 {t:'달이 지구의 그림자 속에 들어갔어요.',no:'그건 월식이죠? 월식은 보름달일 때만 생긴다던데, 어젯밤 달은 반달에 가까웠어요.'}],
 cards:[
 {t:'서울 천문력 · 5월 23일 월몰 00:56, 월출 11:49',ok:1},
 {t:'야간 관측 일지 · 23:30에 달이 서쪽 하늘에 낮게 보였다.',ok:1},
 {t:'이전 근무자 기록 · 5월 21일 09:26 월출',no:'그건 이틀 전 기록이잖아요. 오늘 새벽에 달이 어디 있었는지는 알 수 없는데요.'},
 {t:'북극성 아래에 소나무가 있다.',no:'덕분에 북쪽은 찾았죠. 그런데 달이 언제 졌는지도 알 수 있나요?'},
 {t:'대체 근무자는 오늘이 첫 출근이다.',no:'제가 신입인 건 맞지만… 달이 그걸 알고 숨진 않았겠죠?'}],
 reasons:[
 {t:'달이 지구 둘레를 돌기 때문에 뜨고 지는 시각이 날마다 늦어져요. 상현 무렵에는 한낮에 떠요.',ok:1},
 {t:'달은 원래 밤에만 뜨는데 오늘만 순서가 뒤바뀌었어요.',no:'어제도 오전 10시 39분에 떴던데요? 오늘만 그런 게 아니에요.'},
 {t:'달이 스스로 빛을 내다가 새벽마다 꺼져요.',no:'그럼 달 모형에서 햇빛을 받은 쪽만 밝았던 건 왜죠?'}],
 thanks:'그럼 달은 잘못이 없고, 제가 하늘을 덜 본 거네요! 이제 낮달을 보러 가요.',button:'18:42, 낮달 보러 가기 →'})
 if(ok)actions.finish();else refresh()
 },
 hint(){
 const left=names.filter((_,j)=>!s.photos.includes(j)).join(', ')
 Miji.hint(!s.drawer?(s.photos.length<4?['방 안에서 달 사진이 끼어 있을 만한 물건을 살펴봐.','아직 조사하지 않은 곳은 어디일까? 책 사이와 액자 뒤도 빠뜨리지 마.','남은 곳은 '+left+'이야.']:['책상의 메모에 촬영을 시작한 날이 적혀 있어.','보름달이 지난 다음에는 달의 어느 쪽이 어두워질까? 달 도감의 순서를 봐.','보름달에서 시작해 달 도감의 순서대로 사진을 놓고, 뒤집어서 숫자를 차례로 읽어.'])
 :!s.table?['서랍에서 나온 이전 근무자 기록을 봐.','세 천문력은 서로 몇 분씩 달라. 기록과 분까지 같은 것은 어느 것일까?','22일의 월몰과 월출 시각이 기록과 모두 같은 자료를 골라.']
 :!s.time?['천문력의 23일 줄을 봐.','지금은 새벽 1시 30분이야. 00:56은 달이 뜬 시각일까, 진 시각일까?','월출 열에서 01:30보다 늦은 가장 빠른 시각을 시계에 맞춰.']
 :!s.aligned?['관측창 왼쪽의 밝은 별들을 봐.','국자 모양이 세로로 서 있다면 투명판은 어느 방향으로 돌려야 할까?','긴 손잡이가 위로 오게 돌리고, 국자의 네 꼭짓점부터 겹쳐.']
 :!s.north?['국자 끝의 두 별, 메라크와 두베를 봐.','별 도감에는 두 별 사이 거리의 몇 배를 가라고 적혀 있지?','메라크에서 두베 방향으로 자를 다섯 칸 늘리고, 그 끝에 가까운 별을 눌러.']
 :!s.cal?['관측창에서 북극성 바로 아래에 있던 지형을 떠올려 봐.','그 지형이 있는 방향이 북쪽이야. 눈금판의 어떤 표시가 그쪽을 향해야 할까?','북 N 표시를 소나무 옆 금색 점에 맞춰.']
 :!s.tracking&&!s.done?['천문력의 월출 방위각 열을 봐.','동쪽은 90°야. 23일 값은 동쪽에서 북쪽으로 얼마나 치우쳤을까?','북 N에서 시계 방향으로 23일의 방위각만큼 바늘을 돌려.']
 :!s.model.rule?['모형의 하늘 그림에서 동쪽 지평선을 봐.','달이 지구 둘레를 조금 더 돌면, 서울은 얼마나 더 돌아야 달을 볼 수 있을까?','달의 위치를 7일째에 두고 시각을 옮겨 달이 동쪽에 막 나타날 때 기록해. 8일째와 15일째도 똑같이 해 봐.']
 :['관측 일지와 천문력을 다시 떠올려 봐.','어젯밤 23:30에 달은 어느 쪽 하늘에 있었지?','월몰 시각과 월출 시각을 함께 이으면 달의 행방을 설명할 수 있어.'])
 }
})
for(const [k,f] of [['flip0','paper'],['flip1','paper'],['flip2','paper'],['flip3','paper'],['practice','paper'],['reverse','paper'],['get0','paper'],['get1','paper'],['get2','paper'],['get3','paper'],['collect','paper']]){const run=actions[k];actions[k]=()=>{Miji.sfx(f);run()}}
Miji.place('moon');Miji.tools(document.querySelector('header'))
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return
 let id=b.dataset.do
 if(id==='close'&&s.tutorial)id='skip'
 actions[id]()
})
modal.addEventListener('cancel',()=>{s.tutorial=0})
modal.addEventListener('close',()=>{s.met=true;refresh()})
refresh()
if(first)Miji.arrived.then(actions.intro)
else if(s.tutorial>=2&&s.tutorial<=4)tourDialog(s.tutorial)
