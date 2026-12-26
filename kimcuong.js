/* KIM CƯƠNG */
const COL=['#ff3b5c','#1e9bff','#22c76a','#ffb800','#b05cff','#ff7a1a'];
const PTS=['50,4 90,30 90,70 50,96 10,70 10,30','30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30','50,5 96,85 80,95 20,95 4,85','16,10 84,10 92,18 92,82 84,90 16,90 8,82 8,18','50,4 96,40 78,94 22,94 4,40','50,3 64,34 97,38 72,61 80,95 50,77 20,95 28,61 3,38 36,34'];
function gem(g){const o=PTS[g].split(' ').map(p=>p.split(',').map(Number)),n=o.map(([x,y])=>[50+(x-50)*.55,50+(y-50)*.55]);
return`<svg viewBox="0 0 100 100"><polygon points="${o.join(' ')}" fill="${COL[g]}"/>${o.map((p,i)=>{const j=(i+1)%o.length;return`<polygon points="${p} ${o[j]} ${n[j]} ${n[i]}" fill="${p[1]+o[j][1]<100?'#fff':'#000'}" opacity="${.12+i%2*.18}"/>`}).join('')}<polygon points="${n.join(' ')}" fill="#fff" opacity=".18"/><ellipse cx="38" cy="34" rx="12" ry="6" fill="#fff" opacity=".85" transform="rotate(-35 38 34)"/></svg>`}
let G,ID,uid=0,pt,left,pickG,busy,flash='',down=null,best=0;try{best=+localStorage.getItem('kc')||0}catch(e){}
function found(){const s=new Set;for(let i=0;i<63;i++)for(const[st,ok]of[[1,i%7<5],[7,i<49]])if(ok&&G[i]>=0&&G[i]==G[i+st]&&G[i]==G[i+2*st])[i,i+st,i+2*st].forEach(x=>s.add(x));return s}
const adj=(a,b)=>Math.abs(a%7-b%7)+Math.abs((a/7|0)-(b/7|0))==1;
const swap=(a,b)=>{[G[a],G[b]]=[G[b],G[a]];if(ID)[ID[a],ID[b]]=[ID[b],ID[a]]};
function movable(){for(let a=0;a<63;a++)for(const b of[a+1,a+7])if(b<63&&adj(a,b)){swap(a,b);const n=found().size;swap(a,b);if(n)return true}return false}
function fill(){do{G=Array.from({length:63},()=>rnd(6))}while(found().size||!movable());ID=G.map(()=>++uid)}
function kim(){fill();pt=0;left=25;pickG=-1;busy=false;dl=0;flash='';$('#app').innerHTML='';drawK()}
function move(a,b){if(busy||!left||!adj(a,b))return;pickG=-1;busy=true;dl=0;swap(a,b);drawK();
timer=setTimeout(()=>{if(!found().size){swap(a,b);busy=false;clock();return drawK()}left--;cascade(1)},230)}
function tapK(i){if(busy||!left)return;if(pickG>=0&&adj(pickG,i))return move(pickG,i);pickG=i;drawK()}
function cascade(c){const f=found();if(!f.size){busy=false;flash='';if(!movable())fill();left?clock():endK();return drawK()}
pt+=f.size*10*c;flash='+'+f.size*10*c+(c>1?' COMBO x'+c:'');if(pt>best){best=pt;try{localStorage.setItem('kc',best)}catch(e){}}
f.forEach(i=>G[i]=-1);drawK();timer=setTimeout(()=>{for(let x=0;x<7;x++){const col=[];for(let y=8;y>=0;y--){const i=y*7+x;if(G[i]>=0)col.push([G[i],ID[i]])}for(let y=8;y>=0;y--)[G[y*7+x],ID[y*7+x]]=col.shift()||[rnd(6),++uid]}drawK();timer=setTimeout(()=>cascade(c+1),380)},260)}
function drawK(){if(tab!=2)return;let box=$('#gems');if(!box){$('#app').innerHTML='<div id="kh"></div><div id="gems" class="board"><div></div></div><div id="kf"></div><div class="row"><button onclick="clearTimeout(timer);kim()">Chơi lại</button></div>';box=$('#gems');
const at=e=>{const r=box.firstChild.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*7),y=Math.floor((e.clientY-r.top)/r.height*9);return x>=0&&x<7&&y>=0&&y<9?y*7+x:-1};
box.onpointerdown=e=>{down={i:at(e),x:e.clientX,y:e.clientY}};
box.onpointerup=e=>{if(!down||down.i<0)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,i=down.i;down=null;if(Math.hypot(dx,dy)<15)return tapK(i);const j=Math.abs(dx)>Math.abs(dy)?i+Math.sign(dx):i+7*Math.sign(dy);if(j>=0&&j<63)move(i,j)}}
$('#kh').innerHTML=`<div class="vs">${av(A(0),'Bạn',left>0,pt+' điểm')}<p>Còn ${left} lượt<br>Kỷ lục ${best}</p>${av(A(1),N[1],false,'mốc 1500')}</div>`;
$('#kf').innerHTML=`<p class="flash">${flash||'Vuốt để đổi chỗ · đạt 1500 điểm là thắng'}</p>`;
const wrap=box.firstChild,old=new Map([...wrap.children].map(e=>[e.dataset.id,e]));
G.forEach((g,i)=>{const k=''+ID[i];let e=old.get(k);old.delete(k);const pos=`translate(${i%7*100}%,${(i/7|0)*100}%)`;
if(!e){e=document.createElement('div');e.dataset.id=k;e.innerHTML=gem(Math.max(g,0));e.style.transform=`translate(${i%7*100}%,-150%)`;wrap.appendChild(e);e.offsetWidth}
e.style.transform=pos;e.className=(g<0?'out ':'')+(i==pickG?'sel':'')});
old.forEach(e=>e.remove());sync()}
