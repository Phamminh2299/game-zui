/* KIM CƯƠNG: 6 màn, mỗi màn 30 giây. G = màu + 10*loại (1: kim cương nổ, 2: cầu vồng) */
const COL=['#ff3b5c','#1e9bff','#22c76a','#ffb800','#b05cff','#ff7a1a'];
const PTS=['50,4 90,30 90,70 50,96 10,70 10,30','30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30','50,5 96,85 80,95 20,95 4,85','16,10 84,10 92,18 92,82 84,90 16,90 8,82 8,18','50,4 96,40 78,94 22,94 4,40','50,3 64,34 97,38 72,61 80,95 50,77 20,95 28,61 3,38 36,34'];
function gemBase(g){const o=PTS[g].split(' ').map(p=>p.split(',').map(Number)),n=o.map(([x,y])=>[50+(x-50)*.55,50+(y-50)*.55]);
return`<svg viewBox="0 0 100 100"><polygon points="${o.join(' ')}" fill="${COL[g]}"/>${o.map((p,i)=>{const j=(i+1)%o.length;return`<polygon points="${p} ${o[j]} ${n[j]} ${n[i]}" fill="${p[1]+o[j][1]<100?'#fff':'#000'}" opacity="${.12+i%2*.18}"/>`}).join('')}<polygon points="${n.join(' ')}" fill="#fff" opacity=".18"/><ellipse cx="38" cy="34" rx="12" ry="6" fill="#fff" opacity=".85" transform="rotate(-35 38 34)"/></svg>`}
/* CHỈNH ĐỘ KHÓ: điểm cần để qua từng màn, số màu */
const GOALS=[500,750,1000,1300,1650,2100],KTIME=30,KCOLORS=[5,5,5,6,6,6];
let G,ID,uid=0,pt,left,pickG,busy,flash='',down=null,best=0,KS,kLoop=null;try{best=+localStorage.getItem('kc')||0}catch(e){}
function gem(v){const g=v%10,s=v/10|0;let h=gemBase(g);
  if(s==1)h=h.replace('</svg>','<circle cx="50" cy="50" r="24" fill="#222" stroke="#fff" stroke-width="4"/><text x="50" y="63" font-size="36" text-anchor="middle">💥</text></svg>');
  if(s==2)h=h.replace('</svg>',COL.map((c,i)=>`<circle cx="${50+25*Math.cos(i*1.047)}" cy="${50+25*Math.sin(i*1.047)}" r="11" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')+'<circle cx="50" cy="50" r="12" fill="#fff"/></svg>');
  return h}
(function(){const s=document.createElement('style');s.textContent=`
#gems{position:relative;aspect-ratio:auto!important;height:auto!important;min-height:0!important;width:100%;max-width:340px;margin:0 auto;background:radial-gradient(circle at 50% 0,#6d28d9,#1e0b45 75%)!important;border:4px solid #fbbf24!important;box-shadow:0 0 22px #a855f7aa}
#gems>div:first-child{background:repeating-conic-gradient(#ffffff14 0 25%,#0000 0 50%) 0 0/28.57% 22.22%}
#gems>#kpop{position:absolute;aspect-ratio:auto;overflow:visible;left:0;right:0;top:38%;text-align:center;font:900 34px sans-serif;color:#fde047;text-shadow:0 3px 0 #b91c1c,0 0 14px #000;pointer-events:none;z-index:5}
#kpop.go{animation:kpop .9s ease-out forwards}
@keyframes kpop{0%{transform:scale(.3);opacity:0}30%{transform:scale(1.25);opacity:1}75%{opacity:1}100%{transform:scale(1) translateY(-26px);opacity:0}}
#kbar{height:12px;border-radius:9px;background:#0002;overflow:hidden;margin:4px 0}#kbar i{display:block;height:100%;background:linear-gradient(90deg,#22c76a,#fde047);transition:width .2s}`;document.head.appendChild(s)})();
/* Thưởng theo màn cao nhất đã qua; chưa qua màn nào vẫn được chút ít */
const REWARD=[100,200,300,400,500,1000],CONSOLE=50;
/* Hết ván: cộng xu rồi hiện đúng THẮNG/THUA, người chơi tự chọn chơi tiếp */
function kEnd(win,passedLv){
  const xu=passedLv?REWARD[passedLv-1]:CONSOLE;
  settle(xu);
  $('#res').innerHTML=`<b>${win?'🏆 PHÁ ĐẢO':'💔 BẠN THUA'}</b><span>Qua ${passedLv}/6 màn · Thưởng +${xu.toLocaleString('vi-VN')} xu</span><button class="on big" onclick="again()">🔁 Chơi tiếp</button><button class="big" onclick="$('#res').innerHTML=''">Thoát</button>`;
}
const col=i=>G[i]<0?-1:G[i]%10;
/* các dãy từ 3 viên cùng màu trở lên */
function runs(){const out=[];for(const[st,len,lines,gap]of[[1,7,9,7],[7,9,7,1]])for(let l=0;l<lines;l++){let r=[];for(let k=0;k<=len;k++){const i=k<len?l*gap+k*st:-1;if(i>=0&&r.length&&col(i)==col(r[0])&&col(i)>=0)r.push(i);else{if(r.length>=3)out.push(r);r=i>=0?[i]:[]}}}return out}
function found(){return new Set(runs().flat())}
const adj=(a,b)=>Math.abs(a%7-b%7)+Math.abs((a/7|0)-(b/7|0))==1;
const swap=(a,b)=>{[G[a],G[b]]=[G[b],G[a]];if(ID)[ID[a],ID[b]]=[ID[b],ID[a]]};
function movable(){for(let a=0;a<63;a++)for(const b of[a+1,a+7])if(b<63&&adj(a,b)){swap(a,b);const n=found().size;swap(a,b);if(n)return true}return false}
const newGem=()=>rnd(KCOLORS[KS.lv-1]);
function fill(){do{G=Array.from({length:63},newGem)}while(found().size||!movable());ID=G.map(()=>++uid)}
function around(i){const out=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const a=i%7+x,b=(i/7|0)+y;if(a>=0&&a<7&&b>=0&&b<9)out.push(b*7+a)}return out}
function level(n){
  KS={lv:n,goal:GOALS[n-1],combo:0,boom:false,banner:`MÀN ${n}<br><small>Đạt ${GOALS[n-1]} điểm</small>`,total:n>1?KS.total:0,ms:KTIME*1000};
  pt=0;left=KTIME;pickG=-1;busy=true;flash='';fill();drawK();
  timer=setTimeout(()=>{KS.banner='';busy=false;drawK();run()},1100);
}
function kim(){clearInterval(kLoop);clearTimeout(timer);dl=0;$('#app').innerHTML='';level(1)}
/* đồng hồ riêng của màn */
function run(){clearInterval(kLoop);let last=Date.now();kLoop=setInterval(()=>{
  if(tab!=2||!started||guest||!left)return clearInterval(kLoop);
  const now=Date.now();KS.ms-=now-last;last=now;
  const s=Math.max(0,Math.ceil(KS.ms/1000));
  if(!busy){
    if(KS.ms<=0)return kFail();
    /* ai ăn được combo thì thỉnh thoảng được thêm cú nổ lớn gần cuối màn */
    if(!KS.boom&&KS.ms<=4000){KS.boom=true;if(KS.combo&&Math.random()<.5){const set=new Set;while(set.size<9)set.add(rnd(63));busy=true;flash='🎆 SIÊU NỔ!';return blast(set,[],2)}}
  }
  const show=Math.max(1,s);if(show!==left){left=show;drawK()}
},100)}
function kFail(){
  clearInterval(kLoop);busy=true;left=0;
  const won=KS.lv-1;KS.banner=`Hết giờ!<br><small>Qua ${won}/6 màn</small>`;drawK();
  kEnd(false,won);
}
function kPass(){
  clearInterval(kLoop);busy=true;
  if(KS.lv>=GOALS.length){left=0;KS.banner='👑 PHÁ ĐẢO 6/6!';drawK();return kEnd(true,6)}
  KS.banner=`✅ QUA MÀN!<br><small>Mốc thưởng ${REWARD[KS.lv-1]} xu</small>`;drawK();timer=setTimeout(()=>level(KS.lv+1),900);
}
function addPoints(n){pt+=n;KS.total+=n;if(KS.total>best){best=KS.total;try{localStorage.setItem('kc',best)}catch(e){}}}
/* xoá các viên trong set (viên nổ kéo theo viên khác), rơi xuống rồi xét tiếp */
function blast(set,make,c){
  for(const i of set){const s=G[i]/10|0;if(s==1)around(i).forEach(j=>set.add(j));if(s==2)G.forEach((v,j)=>{if(v%10==G[i]%10)set.add(j)})}
  make.forEach(([i,s])=>set.delete(i));
  addPoints((set.size+make.length)*10*c);
  if(c>1)KS.combo++;
  if(!flash.startsWith('🎆')&&!flash.startsWith('💥 BÙM'))flash=make.some(m=>m[1]==2)?'🌈 CẦU VỒNG!':c>=4?`🔥 SIÊU COMBO x${c}!`:c>1?`COMBO x${c}!`:make.length?'💥 KIM CƯƠNG NỔ!':'';
  make.forEach(([i,s])=>G[i]=G[i]%10+10*s);
  set.forEach(i=>G[i]=-1);drawK();
  timer=setTimeout(()=>{
    for(let x=0;x<7;x++){const q=[];for(let y=8;y>=0;y--){const i=y*7+x;if(G[i]>=0)q.push([G[i],ID[i]])}for(let y=8;y>=0;y--)[G[y*7+x],ID[y*7+x]]=q.shift()||[newGem(),++uid]}
    flash='';drawK();
    const bombs=G.map((v,i)=>v>=10&&v<20?i:-1).filter(i=>i>=0);
    timer=setTimeout(()=>{
      if(!bombs.length)return cascade(c+1);
      flash='💥 BÙM!';blast(new Set(bombs),[],c+1);
    },bombs.length?380:250);
  },220);
}
function cascade(c,at=[]){
  const r=runs();
  if(!r.length){
    if(pt>=KS.goal)return kPass();
    if(KS.ms<=0)return kFail();
    if(!movable())fill();busy=false;return drawK();
  }
  const make=[],used=new Set;
  r.forEach(x=>{if(x.length>=5){used.add(x);const i=x.find(j=>at.includes(j))??x[x.length>>1];if(G[i]<10)make.push([i,2])}});
  r.forEach(x=>r.forEach(y=>{if(x===y||used.has(x)||used.has(y))return;const i=x.find(j=>y.includes(j));if(i!==undefined&&G[i]<10){used.add(x);used.add(y);make.push([i,1])}}));
  r.forEach(x=>{if(x.length==4&&!used.has(x)){const i=x.find(j=>at.includes(j))??x[2];if(G[i]<10)make.push([i,1])}});
  blast(new Set(r.flat()),make,c);
}
function move(a,b){
  if(guest||busy||!left||!adj(a,b))return;pickG=-1;busy=true;flash='';swap(a,b);drawK();
  timer=setTimeout(()=>{
    const rb=[a,b].find(i=>G[i]>=20);
    if(rb!==undefined){const other=rb==a?b:a,set=new Set([rb]);G.forEach((v,j)=>{if(v%10==G[other]%10)set.add(j)});G[rb]%=10;return blast(set,[],1)}
    if(!found().size){swap(a,b);busy=false;return drawK()}
    cascade(1,[a,b]);
  },180);
}
function tapK(i){
  if(guest||busy||!left)return;
  if(pickG>=0&&adj(pickG,i))return move(pickG,i);pickG=i;drawK();
}
function drawK(){if(tab!=2||!KS)return;let box=$('#gems');if(!box){$('#app').innerHTML='<div id="kh"></div><div id="gems" class="board"><div></div><div id="kpop"></div></div><div id="kf"></div>';box=$('#gems');
const at=e=>{const r=box.firstChild.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*7),y=Math.floor((e.clientY-r.top)/r.height*9);return x>=0&&x<7&&y>=0&&y<9?y*7+x:-1};
box.onpointerdown=e=>{down={i:at(e),x:e.clientX,y:e.clientY}};
box.onpointerup=e=>{if(!down||down.i<0)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,i=down.i;down=null;if(Math.hypot(dx,dy)<15)return tapK(i);const j=Math.abs(dx)>Math.abs(dy)?i+Math.sign(dx):i+7*Math.sign(dy);if(j>=0&&j<63)move(i,j)}}
$('#kh').innerHTML=`<div class="vs">${av(A(0),'Bạn',left>0,pt+' điểm')}<p><b>Màn ${KS.lv}/6</b><br>⏳ ${left}s · Kỷ lục ${best}</p>${av(A(1),'Mục tiêu',false,'cần '+KS.goal)}</div><div id="kbar"><i style="width:${Math.min(100,pt/KS.goal*100)}%"></i></div>`;
$('#kf').innerHTML='<p class="flash">Ghép 4 hoặc 3 dọc + 3 ngang: bom · 5 thẳng: cầu vồng</p>';
const pop=$('#kpop'),text=KS.banner||flash;
if(pop.dataset.t!==text){pop.dataset.t=text;pop.innerHTML=text;pop.className='';if(text&&!KS.banner){pop.offsetWidth;pop.className='go'}}
const wrap=box.firstChild,old=new Map([...wrap.children].map(e=>[e.dataset.id,e]));
G.forEach((g,i)=>{const k=''+ID[i];let e=old.get(k);old.delete(k);const pos=`translate(${i%7*100}%,${(i/7|0)*100}%)`;
if(!e){e=document.createElement('div');e.dataset.id=k;e.style.transform=`translate(${i%7*100}%,-150%)`;wrap.appendChild(e);e.offsetWidth}
if(g>=0&&e.dataset.v!==''+g){e.dataset.v=g;e.innerHTML=gem(g)}
e.style.transform=pos;e.className=(g<0?'out ':'')+(i==pickG?'sel':'')});
old.forEach(e=>e.remove());sync()}
