/* THÊM: link mời, quà điểm danh, nhiệm vụ ngày, cửa hàng, cảm xúc nhanh */
const vnDay=(off=0)=>new Date(Date.now()+7*36e5-off*864e5).toISOString().slice(0,10);
let X={day:'',streak:0,q:{},done:{},own:[],use:{}};
try{Object.assign(X,JSON.parse(localStorage.getItem('them')||'{}'))}catch(e){}
const xSave=()=>{try{localStorage.setItem('them',JSON.stringify(X))}catch(e){}};
function xNewDay(){if(X.qDay!==vnDay()){X.qDay=vnDay();X.q={};X.done={};xSave()}}
/* id, tên, số lần cần, thưởng */
const QUESTS=[['bai','Thắng 2 ván Tiến lên',2,300],['bong','Qua màn 5 Bắn bóng',1,500],['win','Thắng 3 ván caro, bài, cờ, đào vàng',3,300]];
function questHit(id){
  xNewDay();const q=QUESTS.find(x=>x[0]===id);if(X.done[id])return;
  X.q[id]=(X.q[id]||0)+1;
  if(X.q[id]>=q[2]){X.done[id]=1;money+=q[3];wallet();say(`🎯 Xong nhiệm vụ: +${q[3]} xu`)}
  xSave();
}
const settleGoc=settle;
settle=function(d){settleGoc(d);if(d>0){if(tab==1)questHit('bai');if([0,1,4,5].includes(tab))questHit('win')}};

const SHOP=[['f1','frame','Khung vàng',6000,'#f59e0b'],['f2','frame','Khung lửa',15000,'#ef4444'],['f3','frame','Khung tím ngọc',30000,'#a855f7'],
  ['c1','card','Bài xanh đêm',9000,'#dbeafe'],['c2','card','Bài hoàng kim',15000,'#fde68a'],
  ['b1','ball','Bóng vàng',9000,'#f59e0b'],['b2','ball','Bóng neon',12000,'#22d3ee']];
function xSkin(){
  const c=k=>{const i=SHOP.find(s=>s[0]===X.use[k]);return i&&i[4]};
  let st=document.getElementById('x-skin');
  if(!st){st=document.createElement('style');st.id='x-skin';document.head.appendChild(st)}
  st.textContent=(c('frame')?`#avbtn,#app>.vs>.pl:first-child .av b,#felt [data-seat="0"] .av b{box-shadow:0 0 0 3px ${c('frame')},0 0 12px ${c('frame')}!important}`:'')+(c('card')?`.card{background:${c('card')}!important}`:'');
  window.BALL_SKIN=c('ball')||'';
}
function xShow(html){
  let m=document.getElementById('xm');
  if(!m){m=document.createElement('div');m.id='xm';m.onclick=e=>{if(e.target===m)m.remove()};document.body.appendChild(m)}
  m.innerHTML=`<div>${html}<button onclick="document.getElementById('xm').remove()">Đóng</button></div>`;
}
function xDaily(){
  xNewDay();
  const got=X.day===vnDay(),streak=got?X.streak:X.day===vnDay(1)?X.streak+1:1,gift=200*Math.min(streak,7);
  xShow(`<h3>🎁 Quà điểm danh</h3><p>Chuỗi ${streak} ngày</p><button class="on" ${got?'disabled':''} onclick="xClaim(${streak},${gift})">${got?'Hôm nay đã nhận':`Nhận +${gift} xu`}</button><h3>🎯 Nhiệm vụ hôm nay</h3>${QUESTS.map(q=>`<p>${X.done[q[0]]?'✅':'⬜'} ${q[1]} (${Math.min(X.q[q[0]]||0,q[2])}/${q[2]}) · +${q[3]} xu</p>`).join('')}`);
}
function xClaim(s,g){if(X.day===vnDay())return;X.day=vnDay();X.streak=s;money+=g;wallet();xSave();xDaily()}
function xShop(){
  xShow(`<h3>🛒 Cửa hàng</h3>${SHOP.map(([id,k,n,p,c])=>`<p><i style="background:${c}"></i>${n} <button onclick="xBuy('${id}')">${X.use[k]===id?'Đang dùng ✓':X.own.includes(id)?'Dùng':p.toLocaleString('vi-VN')+' xu'}</button></p>`).join('')}`);
}
function xBuy(id){
  const[,k,,p]=SHOP.find(s=>s[0]===id);
  if(!X.own.includes(id)){if(money<p)return say('Chưa đủ xu');money-=p;X.own.push(id);wallet()}
  X.use[k]=X.use[k]===id?'':id;xSave();xSkin();xShop();
}

/* Link mời: mở link là tự vào phòng */
function invite(){
  if(!myId)return say('Đang lấy ID phòng, đợi chút');
  const url=location.origin+location.pathname+'?phong='+myId;
  if(navigator.share)navigator.share({title:'Game Vui',text:'Vào chơi với mình!',url}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>say('Đã sao chép link mời'),()=>prompt('Link mời:',url));
  else prompt('Link mời:',url);
}
(function(){
  const r=new URLSearchParams(location.search).get('phong');if(!/^\d{6}$/.test(r||''))return;
  let n=0;const t=setInterval(()=>{
    if(++n>30)return clearInterval(t);
    if(!myId)return;
    clearInterval(t);history.replaceState(null,'',location.pathname);
    if(r!==myId){$('#rid').value=r;join()}
  },500);
})();

/* Cảm xúc nhanh trong phòng */
const EMOS=['😂','😤','👏','😭','🔥'];
let emoAt=0;
function emoShow(e,from){
  if(!EMOS.includes(e))return;
  const d=document.createElement('div');d.className='emo-pop';d.textContent=e+' '+clean(from);
  d.style.left=15+Math.random()*55+'%';document.body.appendChild(d);setTimeout(()=>d.remove(),2000);
}
function emoHost(e,from){if(!EMOS.includes(e))return;emoShow(e,from);conns.forEach(o=>o.c.send({emo:e,from}))}
function emoSend(e){
  if(Date.now()-emoAt<1500)return;emoAt=Date.now();
  if(guest)guest.send({t:'emo',e});else emoHost(e,lbName());
}
(function(){
  const s=document.createElement('style');
  s.textContent=`#xm{position:fixed;inset:0;background:#0f172a99;z-index:10000;display:grid;place-items:center;padding:12px}#xm>div{background:#fff;color:#0f172a;border-radius:16px;padding:14px;width:min(340px,100%);max-height:85vh;overflow:auto;text-align:center}#xm p{margin:6px 0}#xm button{margin:4px}#xm i{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:6px}
#emobar{position:fixed;right:6px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;flex-direction:column;gap:4px}#emobar[hidden]{display:none}#emobar button{font-size:20px;padding:4px 7px}
.emo-pop{position:fixed;top:45%;z-index:10001;pointer-events:none;font-size:34px;font-weight:800;text-shadow:0 2px 4px #0008;color:#fff;animation:emo 2s forwards}@keyframes emo{to{transform:translateY(-120px);opacity:0}}`;
  document.head.appendChild(s);
  const b=document.createElement('div');b.id='emobar';b.hidden=true;
  b.innerHTML=EMOS.map(e=>`<button onclick="emoSend('${e}')">${e}</button>`).join('');
  document.body.appendChild(b);
  setInterval(()=>{b.hidden=!(guest||conns.length)},1000);
  xSkin();
})();
