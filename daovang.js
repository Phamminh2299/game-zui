/* ĐÀO VÀNG: solo, mỗi người 10 lần gắp */
let V,gi,vn=0;
const HX=[100,260],KIND=[[10,50,1.5],[16,100,2.5],[26,250,5],[9,300,1],[20,20,6]];
const PIC={},pic=u=>{if(!PIC[u]){PIC[u]=new Image();PIC[u].src=u}return PIC[u]};
function mine(){const it=[];for(let n=0;n<200&&it.length<16;n++){const k=[0,0,0,1,1,2,3,4,4][rnd(9)],x=25+rnd(310),y=170+rnd(280);if(it.every(o=>Math.hypot(o.x-x,o.y-y)>45))it.push({k,x,y})}return it}
function dao(){newNames();clearInterval(gi);dl=0;vn=0;V={it:mine(),end:false,h:[0,1].map(i=>({a:i?-1:1,d:i?.045:-.045,l:30,st:0,c:null,s:0,n:10})),n:[N[0],N[1]]};$('#app').innerHTML='';drawV();gi=setInterval(vtick,40)}
const tip=(h,i,l=h.l)=>[HX[i]+Math.sin(h.a)*l,70+Math.cos(h.a)*l];
function drop(i,a){const h=V&&!V.end&&V.h[i];if(h&&h.st==0&&h.n>0){if(Math.abs(a)<=1.3)h.a=a;h.st=1;h.n--}}
function vdrop(){if(watch)return;if(guest)guest.send({t:'drop',a:V.h[1].a});else drop(0)}
function aim(h){for(let l=30;l<460;l+=8){const[x,y]=tip(h,1,l),o=V.it.find(o=>Math.hypot(o.x-x,o.y-y)<KIND[o.k][0]);if(o)return o.k<4}return false}
function vtick(){if(tab!=6||!started||guest)return clearInterval(gi);
V.h.forEach((h,i)=>{if(h.st==0){h.a+=h.d;if(Math.abs(h.a)>1.25)h.d=-h.d;if(i&&!hum[1]&&(Math.random()<.12&&aim(h)||Math.random()<.005))drop(i)}
else if(h.st==1){h.l+=12;const[x,y]=tip(h,i),j=V.it.findIndex(o=>Math.hypot(o.x-x,o.y-y)<KIND[o.k][0]);if(j>=0){h.c=V.it.splice(j,1)[0];h.st=2}else if(x<0||x>360||y>480)h.st=2}
else{h.l-=h.c?16/KIND[h.c.k][2]:18;if(h.l<=30){h.l=30;h.st=0;if(h.c)h.s+=KIND[h.c.k][1];h.c=null}}});
if(!V.it.length)V.it=mine();
if(V.h.every(h=>!h.n&&!h.st)){V.end=true;clearInterval(gi);const[a,b]=V.h.map(h=>h.s);a==b?result('HÒA!'):settle(a>b?500:-500)}
drawV();if(++vn%3==0||V.end)conns.forEach(o=>o.c.send({v:V}))}
function drawV(){if(tab!=6||!V)return;let c=$('#mine');if(!c){$('#app').innerHTML='<p id="vh"></p><canvas id="mine" width="360" height="480" onpointerdown="vdrop()"></canvas><div class="row"><button class="on big" onpointerdown="vdrop()">⛏ GẮP</button></div>';c=$('#mine')}
$('#vh').textContent=`${V.n[0]}: ${V.h[0].s} (còn ${V.h[0].n})  |  ${V.n[1]}: ${V.h[1].s} (còn ${V.h[1].n})`;
const g=c.getContext('2d'),dot=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill()};
const bg=g.createLinearGradient(0,0,0,480);bg.addColorStop(0,'#8fd3ff');bg.addColorStop(.18,'#c98a45');bg.addColorStop(1,'#4a2b14');g.fillStyle=bg;g.fillRect(0,0,360,480);
const item=(o,x,y)=>{const r=KIND[o.k][0];if(o.k==3){g.fillStyle='#8ff3ff';g.beginPath();g.moveTo(x,y+r+3);g.lineTo(x-r-3,y-2);g.lineTo(x-4,y-r);g.lineTo(x+4,y-r);g.lineTo(x+r+3,y-2);g.fill()}else{dot(x,y,r,o.k==4?'#8d8d92':'#f5b301');dot(x-r/3,y-r/3,r/3,o.k==4?'#b9b9be':'#ffe78a')}};
V.it.forEach(o=>item(o,o.x,o.y));
V.h.forEach((h,i)=>{const[x,y]=tip(h,i);g.font='34px sans-serif';g.textAlign='center';g.drawImage(pic(SEATPIC[i]||AVATARS[AV[i]]||AVATARS[i?3:0]),HX[i]-28,8,56,56);g.strokeStyle='#222';g.lineWidth=2;g.beginPath();g.moveTo(HX[i],70);g.lineTo(x,y);g.stroke();if(h.c)item(h.c,x,y+KIND[h.c.k][0]-4);g.lineWidth=4;g.strokeStyle='#ddd';g.beginPath();g.arc(x,y+6,8,Math.PI*.8,Math.PI*2.2);g.stroke()})}
