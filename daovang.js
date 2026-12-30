/* ĐÀO VÀNG: solo, mỗi người 10 lần gắp */
let V,gi,vn=0;
/* Mỗi trận boss có tay nghề ngẫu nhiên. Sửa các khoảng [thấp, cao] để boss yếu/mạnh hơn.
   aim: canh trúng, bua: gắp bừa, nghi: số nhịp nghỉ (25 nhịp = 1 giây) */
const BOSS_RANGE={aim:[.018,.07],bua:[.004,.018],nghi:[15,55]};
const between=([a,b])=>a+Math.random()*(b-a);
let bossP;
const HX=[100,260],KIND=[[10,50,1.5],[16,100,2.5],[26,250,5],[9,300,1],[20,20,6]];
const PIC={},pic=u=>{if(!PIC[u]){PIC[u]=new Image();PIC[u].src=u}return PIC[u]};
function mine(){const it=[];for(let n=0;n<200&&it.length<16;n++){const k=[0,0,0,1,1,2,3,4,4][rnd(9)],x=25+rnd(310),y=170+rnd(280);if(it.every(o=>Math.hypot(o.x-x,o.y-y)>45))it.push({k,x,y})}return it}
function dao(){newNames();bossP={aim:between(BOSS_RANGE.aim),bua:between(BOSS_RANGE.bua),nghi:between(BOSS_RANGE.nghi)};clearInterval(gi);dl=0;vn=0;V={it:mine(),end:false,h:[0,1].map(i=>({a:i?-1:1,d:i?.045:-.045,l:30,st:0,c:null,s:0,n:10})),n:[N[0],N[1]]};$('#app').innerHTML='';drawV();gi=setInterval(vtick,40)}
const tip=(h,i,l=h.l)=>[HX[i]+Math.sin(h.a)*l,70+Math.cos(h.a)*l];
function drop(i,a){const h=V&&!V.end&&V.h[i];if(h&&h.st==0&&h.n>0){if(Math.abs(a)<=1.3)h.a=a;h.st=1;h.n--}}
function vdrop(){if(watch)return;if(guest)guest.send({t:'drop',a:V.h[1].a});else drop(0)}
function aim(h){for(let l=30;l<460;l+=8){const[x,y]=tip(h,1,l),o=V.it.find(o=>Math.hypot(o.x-x,o.y-y)<KIND[o.k][0]);if(o)return o.k<4}return false}
function vtick(){if(tab!=5||!started||guest)return clearInterval(gi);
V.h.forEach((h,i)=>{if(h.st==0){h.a+=h.d;if(Math.abs(h.a)>1.25)h.d=-h.d;if(i&&!hum[1]){if(h.w>0)h.w--;else if(Math.random()<bossP.aim&&aim(h)||Math.random()<bossP.bua){drop(i);h.w=Math.round(bossP.nghi*(.5+Math.random()))}}}
else if(h.st==1){h.l+=12;const[x,y]=tip(h,i),j=V.it.findIndex(o=>Math.hypot(o.x-x,o.y-y)<KIND[o.k][0]);if(j>=0){h.c=V.it.splice(j,1)[0];h.st=2}else if(x<0||x>360||y>480)h.st=2}
else{h.l-=h.c?16/KIND[h.c.k][2]:18;if(h.l<=30){h.l=30;h.st=0;if(h.c)h.s+=KIND[h.c.k][1];h.c=null}}});
if(!V.it.length)V.it=mine();
if(V.h.every(h=>!h.n&&!h.st)){V.end=true;clearInterval(gi);const[a,b]=V.h.map(h=>h.s);a==b?result('HÒA!'):settle(a>b?500:-500)}
drawV();if(++vn%2==0||V.end)conns.forEach(o=>o.c.send({v:V}))}
/* ===== ĐỒ HỌA ===== */
let vBack=null,vPop=[],vLast=[0,0],vGame=null;
const seedRand=n=>()=>(n=(n*9301+49297)%233280)/233280;
function path(g,pts){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}
function disc(g,x,y,r,f){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill()}
/* Nền vẽ một lần: trời, đồi, sàn gỗ, các tầng đất */
function makeBack(){
  const c=document.createElement('canvas');c.width=720;c.height=960;
  const g=c.getContext('2d');g.scale(2,2);const r=seedRand(7);
  let l=g.createLinearGradient(0,0,0,90);l.addColorStop(0,'#4fb4ff');l.addColorStop(1,'#d7f3ff');g.fillStyle=l;g.fillRect(0,0,360,90);
  disc(g,180,24,22,'rgba(255,230,120,.35)');disc(g,180,24,14,'#ffe36b');
  [[40,22],[215,40],[320,18]].forEach(([x,y])=>[[0,0,11],[13,-5,13],[27,1,10]].forEach(([a,b,d])=>disc(g,x+a,y+b,d,'#fff')));
  disc(g,60,150,90,'#8bcf6a');disc(g,300,160,100,'#74bd57');
  l=g.createLinearGradient(0,90,0,480);l.addColorStop(0,'#b9773a');l.addColorStop(.5,'#8a5128');l.addColorStop(1,'#3f2210');g.fillStyle=l;g.fillRect(0,88,360,392);
  [170,265,370].forEach(y=>{g.beginPath();g.moveTo(0,y);for(let x=0;x<=360;x+=30)g.lineTo(x,y+r()*18-9);g.lineTo(360,y+40);g.lineTo(0,y+40);g.fillStyle='rgba(0,0,0,.09)';g.fill()});
  for(let i=0;i<150;i++)disc(g,r()*360,100+r()*380,.6+r()*2.4,r()<.5?'rgba(255,220,170,.22)':'rgba(0,0,0,.2)');
  g.fillStyle='#8a5a2b';g.fillRect(0,72,360,18);
  for(let x=0;x<360;x+=36){g.fillStyle='#a9713a';g.fillRect(x+1,73,34,13);disc(g,x+6,79,1.5,'#4a2c12');disc(g,x+30,79,1.5,'#4a2c12')}
  g.fillStyle='#57a83c';g.fillRect(0,88,360,5);
  for(let x=0;x<360;x+=7)path(g,[[x,93],[x+3.5,97+r()*6],[x+7,93]]),g.fill();
  return c;
}
function item(g,o,x,y){
  const R=KIND[o.k][0],r=seedRand(Math.round(o.x*7+o.y*13));
  disc(g,x+3,y+4,R,'rgba(0,0,0,.25)');
  if(o.k==3){
    const top=[[x-R-3,y-2],[x-5,y-R],[x+5,y-R],[x+R+3,y-2]];
    path(g,[...top,[x,y+R+4]]);g.fillStyle='#5fe3ff';g.fill();
    path(g,[[x-5,y-R],[x+5,y-R],[x+3,y-2],[x-3,y-2]]);g.fillStyle='#e6fdff';g.fill();
    path(g,[[x-3,y-2],[x+3,y-2],[x,y+R+4]]);g.fillStyle='#b5f4ff';g.fill();
  }else{
    const pts=[];for(let i=0;i<10;i++){const a=i*.628,d=R*(.86+r()*.3);pts.push([x+Math.cos(a)*d,y+Math.sin(a)*d])}
    const rock=o.k==4,l=g.createRadialGradient(x-R/3,y-R/3,1,x,y,R*1.2);
    l.addColorStop(0,rock?'#d5d5da':'#fff6b0');l.addColorStop(.5,rock?'#96969e':'#ffc61a');l.addColorStop(1,rock?'#55555e':'#b8740a');
    path(g,pts);g.fillStyle=l;g.fill();g.strokeStyle=rock?'#3c3c44':'#8a5200';g.lineWidth=1.5;g.stroke();
    if(rock){g.beginPath();g.moveTo(x-R/2,y);g.lineTo(x,y+R/5);g.lineTo(x+R/4,y+R/2);g.stroke()}
  }
  /* lấp lánh */
  if(o.k!=4){const t=(Date.now()/600+r()*3)%3;if(t<1){const s=Math.sin(t*Math.PI)*6;g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(x-R/3-s,y-R/3);g.lineTo(x-R/3+s,y-R/3);g.moveTo(x-R/3,y-R/3-s);g.lineTo(x-R/3,y-R/3+s);g.stroke()}}
}
function drawV(){if(tab!=5||!V)return;let c=$('#mine');if(!c){$('#app').innerHTML='<p id="vh"></p><canvas id="mine" width="720" height="960" style="width:100%;max-width:420px;height:auto;border-radius:16px;touch-action:manipulation" onpointerdown="vdrop()"></canvas><div class="row"><button class="on big" onpointerdown="vdrop()">⛏ GẮP</button></div>';c=$('#mine')}
$('#vh').textContent=`${V.n[0]}: ${V.h[0].s} (còn ${V.h[0].n})  |  ${V.n[1]}: ${V.h[1].s} (còn ${V.h[1].n})`;
const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);
g.drawImage(vBack||(vBack=makeBack()),0,0,360,480);
/* điểm vừa gắp bay lên; ván mới thì xoá */
if(V.h.some((h,i)=>h.s<vLast[i])||vGame!==V.n.join()){vPop=[];vLast=V.h.map(h=>h.s);vGame=V.n.join()}
V.h.forEach((h,i)=>{if(h.s>vLast[i])vPop.push({x:HX[i],v:h.s-vLast[i],t:Date.now()});vLast[i]=h.s});
V.it.forEach(o=>item(g,o,o.x,o.y));
V.h.forEach((h,i)=>{const[x,y]=tip(h,i),col=i?'#e8364f':'#2f6fed';
  disc(g,HX[i],36,31,col);disc(g,HX[i],36,28,'#fff');
  g.save();g.beginPath();g.arc(HX[i],36,27,0,7);g.clip();g.drawImage(pic(SEATPIC[i]||AVATARS[AV[i]]||AVATARS[i?3:0]),HX[i]-27,9,54,54);g.restore();
  g.strokeStyle='#e9d3a1';g.lineWidth=2.5;g.beginPath();g.moveTo(HX[i],70);g.lineTo(x,y);g.stroke();
  disc(g,HX[i],70,9,'#5b3a1c');disc(g,HX[i],70,5,col);
  if(h.c)item(g,h.c,x,y+KIND[h.c.k][0]+4);
  g.save();g.translate(x,y);g.rotate(-h.a);const open=h.c?5:10;g.lineCap='round';
  [['#3d434d',5.5],['#dfe5ee',3]].forEach(([s,w])=>{g.strokeStyle=s;g.lineWidth=w;[-1,1].forEach(d=>{g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*(open+5),4,d*open*.6,15);g.stroke()})});
  disc(g,0,0,4.5,'#aab2bf');g.restore();
});
vPop=vPop.filter(p=>Date.now()-p.t<900);
g.font='900 24px sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#3a1f00';g.fillStyle='#ffe34d';
vPop.forEach(p=>{const y=130-(Date.now()-p.t)/18;g.strokeText('+'+p.v,p.x,y);g.fillText('+'+p.v,p.x,y)});
}
