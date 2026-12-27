const gauge=document.querySelector('#dial')
function drawDial(a){
 const rad=Math.PI/180
 function at(t,r){return [200+r*Math.cos(t*rad),201-r*Math.sin(t*rad)]}
 let marks=''
 for(let t=0;t<=180;t+=2){
 let big=t%10===0,major=t%30===0
 let [x,y]=at(t,175),[u,v]=at(t,major?151:big?159:169)
 marks+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+(big?'#efcf86':'#a88758')+'" stroke-width="'+(big?2:1)+'"/>'
 if(big){
 let [X,Y]=at(t,136)
 if(t===a)marks+='<circle cx="'+X+'" cy="'+Y+'" r="14" fill="#ffdc86" style="filter:drop-shadow(0 0 6px #ffad30)"/>'
 marks+='<text x="'+X+'" y="'+(Y+5)+'" font-size="'+(major?15:13)+'" font-weight="bold" fill="'+(t===a?'#311d0d':major?'#ffe7ae':'#dcbf85')+'">'+t+'</text>'
 }
 }
 gauge.setAttribute('aria-valuenow',a)
 gauge.setAttribute('aria-valuetext',a+'도')
 gauge.innerHTML=`<defs>
 <linearGradient id="ore" x2="1" y2=".23"><stop stop-color="#704015"/><stop offset=".19" stop-color="#f4cb79"/><stop offset=".4" stop-color="#9d5a27"/><stop offset=".65" stop-color="#fff0b2"/><stop offset="1" stop-color="#945525"/></linearGradient>
 <radialGradient id="enamel" cy="1" r=".95"><stop stop-color="#175153"/><stop offset=".78" stop-color="#0a262d"/><stop offset="1" stop-color="#061317"/></radialGradient></defs>
 <g text-anchor="middle" font-family="Georgia,serif">
 <path d="M9 218V201A191 191 0 0 1 391 201V218Z" fill="url(#enamel)" stroke="url(#ore)" stroke-width="9"/>
 <path d="M18 201A182 182 0 0 1 382 201M84 201A116 116 0 0 1 316 201" stroke="#b88b4c" fill="none"/>
 ${marks}
 <g transform="translate(200 201) rotate(${-a})">
 <path d="M0 -7L112 -3 125 0 112 3 0 7Z" fill="#ffdb84" stroke="#b78136"/>
 <path d="M150 0L164 -5 176 0 164 5Z" fill="#fff3b4" style="filter:drop-shadow(0 0 4px orange)"/></g>
 <circle cx="200" cy="201" r="23" fill="url(#ore)" stroke="#ffe1a4"/><circle cx="200" cy="201" r="15" fill="#073234" stroke="#542e15"/>
 <path d="M200 189l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="#fed38a"/>
 <rect x="149" y="99" width="102" height="70" rx="26" fill="#092930" stroke="#946f3e"/>
 <text x="200" y="122" font-family="system-ui" font-size="14" fill="#ccddce">거울 기울기</text>
 <text x="200" y="161" font-size="39" font-weight="bold" fill="#ffe5a1">${a}°</text>
 </g>`
}
function pointDial(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(gauge.getScreenCTM().inverse())
 const x=p.x-200,y=201-p.y
 if(Math.hypot(x,y)<32 || y< -18)return
 const value=Math.round(Math.atan2(Math.max(0,y),x)*18/Math.PI)*10%180
 if(value!==mirrors[active][2])change(value)
}
gauge.onpointerdown=e=>{gauge.setPointerCapture(e.pointerId);pointDial(e)}
gauge.onpointermove=e=>{if(gauge.hasPointerCapture(e.pointerId))pointDial(e)}
gauge.onkeydown=e=>{
 const delta={ArrowLeft:-10,ArrowRight:10,ArrowUp:10,ArrowDown:-10}[e.key]
 if(delta){e.preventDefault();change(mirrors[active][2]+delta)}
}
