/* BẢNG XẾP HẠNG: bảng ngày và bảng Vàng. Sửa xếp hạng chỉ cần sửa file này */
function todayKey(){
  const d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
/* BẢNG XẾP HẠNG NGÀY: 00h tính lại từ đầu, boss mặc định, 1-2 giờ boss tăng điểm một lần */
const BOSS_START=[3000,2200,1500,800];
let roomBoard={}; // khách: bảng của chủ phòng
const lbName=()=>(typeof myNameSaved==='string'&&myNameSaved)||'Bạn';
function saveBoard(t,d){try{localStorage.setItem('bxh2_'+t,JSON.stringify(d))}catch(e){}}
let boardMem={};
function boardData(t){
  let d=boardMem[t];
  if(!d){try{d=JSON.parse(localStorage.getItem('bxh2_'+t)||'null')}catch(e){}}
  if(!d||d.day!==todayKey()){d={day:todayKey(),me:0,friends:{}};saveBoard(t,d)}
  return boardMem[t]=d;
}
/* Boss tính theo ngày và giờ nên máy nào cũng ra cùng một điểm (1-2 giờ tăng một lần) */
function bosses(t){
  let h=0;for(const ch of todayKey()+':'+t)h=(h*31+ch.charCodeAt(0))>>>0;
  const r=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296};
  const list=BOSS_START.map((s,i)=>({n:BOT_NAMES[(t*4+i)%BOT_NAMES.length],s,av:(t+i)%AVATARS.length}));
  const m=new Date();m.setHours(0,0,0,0);
  for(let at=m.getTime()+3600000+r()*3600000;at<=Date.now();at+=3600000+r()*3600000)list.forEach(x=>x.s+=50+Math.floor(r()*151));
  return list;
}

/* BẢNG CHUNG cho mọi máy (Firebase Realtime Database). CLOUD trong cauhinh.js để trống thì không dùng */
let cloud={},pulled={},pushed={},bxhUid='';
try{bxhUid=localStorage.getItem('bxh_uid')||''}catch(e){}
if(!bxhUid){bxhUid='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{localStorage.setItem('bxh_uid',bxhUid)}catch(e){}}
const cloudUrl=(t,who)=>CLOUD.replace(/\/+$/,'')+'/bxh/'+todayKey()+'/g'+t+(who?'/'+who:'')+'.json';
async function pushScore(t){
  const s=boardData(t).me;
  const key=todayKey()+s+lbName()+myAv;
  if(!CLOUD||!(s>0)||pushed[t]===key)return;
  try{const r=await fetch(cloudUrl(t,bxhUid),{method:'PUT',body:JSON.stringify({n:clean(lbName()),s,av:myAv})});if(r.ok)pushed[t]=key}catch(e){}
}
async function pullBoard(t,force){
  if(!CLOUD||t>7||(!force&&Date.now()-(pulled[t]||0)<10000))return;
  pulled[t]=Date.now();
  try{
    await pushScore(t);
    const res=await fetch(cloudUrl(t));
    if(!res.ok)return;
    cloud[t]={day:todayKey(),all:(await res.json())||{}};
    refreshBoard(true);
  }catch(e){}
}
function getLeaderboard(t){
  const d=boardData(t),mine={n:clean(lbName()),s:d.me,av:myAv,me:true};
  const online=cloud[t]&&cloud[t].day===todayKey()?cloud[t].all:null;
  if(!online&&guest&&roomBoard[t])return roomBoard[t].map(x=>({...x,me:x.n===mine.n&&x.s===mine.s}));
  const others=online
    ?Object.entries(online).filter(([k,v])=>k!==bxhUid&&v&&v.s>0).map(([k,v])=>({n:clean(v.n),s:+v.s,av:v.av|0}))
    :Object.entries(d.friends).map(([n,f])=>({n,s:f.s,av:f.av}));
  return [...bosses(t),...others,mine].sort((x,y)=>y.s-x.s);
}
function sendScore(t){
  if(guest&&guest.open!==false)guest.send({t:'bxh',g:t,s:boardData(t).me,n:lbName(),a:myAv});
}
function recordLeaderboardWin(t,bonus){
  if(t<0||t>7||!(bonus>0))return;
  const d=boardData(t);
  d.me+=bonus;
  saveBoard(t,d);
  sendScore(t);
  pushScore(t);
}
function addFriendScore(t,name,s,av){
  const n=clean(name);
  if(!(t>=0&&t<=7)||!n||!(s>0))return;
  const d=boardData(t|0);
  d.friends[n]={s:Math.min(1e7,Math.floor(s)),av:av|0};
  saveBoard(t,d);
}
function refreshBoard(fromCloud){
  const box=$('.lobby .bxh-box');
  if(box&&tab<=7)box.outerHTML=renderLeaderboard(tab,fromCloud);
}
setInterval(()=>{if(CLOUD&&$('.lobby .bxh-box'))pullBoard(tab,true);else refreshBoard();if(!guest&&!started&&conns.length)sync()},15000);
function renderLeaderboard(t,fromCloud){
  if(!fromCloud)pullBoard(t);
  const list=getLeaderboard(t);
  const medals=['🥇','🥈','🥉'];
  const mine=list.findIndex(x=>x.me);
  const rows=list.map((r,i)=>({r,i})).filter(x=>x.i<5||x.i===mine);
  return `<div class="bxh-box">
    <div class="bxh-title">🏆 Bảng xếp hạng hôm nay</div>
    ${statLine()}
    ${rows.map(({r,i})=>`<div class="bxh-row ${r.me?'me':''}">
      <span class="bxh-rank">${medals[i]||i+1}</span>
      <span class="bxh-av">${r.me?face(getMyAvSrc()):face(NAMEPIC[r.n]||AVATARS[r.av]||AVATARS[0])}</span>
      <span class="bxh-name">${clean(r.n)}</span>
      <span class="bxh-score">${Number(r.s).toLocaleString('vi-VN')}</span>
    </div>`).join('')}
  </div>`;
}

/* BẢNG XẾP HẠNG VÀNG (lưu trong localStorage & đồng bộ khi chơi chung phòng) */
let realGoldBoard=[];
try{realGoldBoard=JSON.parse(localStorage.getItem('bxh_vang_real')||'[]')}catch(e){}
function updateRealGold(name,gold,av){
  const n=clean(name);
  if(!n)return;
  const g=Math.max(0,Number(gold)||0);
  let row=realGoldBoard.find(x=>x.n===n);
  if(!row){
    row={n,g,av:av|0,t:Date.now()};
    realGoldBoard.push(row);
  }else{
    row.g=g;
    if(av!==undefined)row.av=av|0;
    row.t=Date.now();
  }
  realGoldBoard.sort((a,b)=>b.g-a.g);
  realGoldBoard=realGoldBoard.slice(0,20);
  try{localStorage.setItem('bxh_vang_real',JSON.stringify(realGoldBoard))}catch(e){}
}
/* ĐẾM THẬT: mỗi máy một mã (bxhUid), vào nhiều lần trong ngày vẫn tính 1 người. Ngày tính theo giờ Việt Nam */
let stats=null,statsFail=!CLOUD;
const statText=()=>stats?`🟢 Đang online: ${stats.on} · 👥 Hôm nay: ${stats.all} người`:statsFail?'🟢 Chưa đếm được số người online':'🟢 Đang đếm người online…';
const statLine=()=>`<div class="stat-line" style="text-align:center;font-size:11px;color:#16a34a;font-weight:700;margin-bottom:4px">${statText()}</div>`;
async function beat(){
  if(!CLOUD||document.hidden)return;
  const day=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const base=CLOUD.replace(/\/+$/,'')+'/bxh/'+day+'/online';
  try{
    const put=await fetch(base+'/'+bxhUid+'.json',{method:'PUT',body:JSON.stringify({n:'on',s:0,av:0,t:{'.sv':'timestamp'}})});
    if(!put.ok)throw 0;
    const now=(await put.json()).t;
    const res=await fetch(base+'.json');
    if(!res.ok)throw 0;
    const all=Object.values((await res.json())||{});
    stats={on:all.filter(x=>x&&now-x.t<150000).length,all:all.length};statsFail=false;
  }catch(e){stats=null;statsFail=true}
  document.querySelectorAll('.stat-line').forEach(x=>x.textContent=statText());
}
setTimeout(beat,1500);setInterval(beat,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)beat()});
/* Đồng bộ bảng Vàng: mỗi máy ghi một dòng theo mã riêng */
let goldCloud=null,goldAt=0;
const goldUrl=who=>CLOUD.replace(/\/+$/,'')+'/bxh/vang/all'+(who?'/'+who:'')+'.json';
async function syncGold(){
  if(!CLOUD||Date.now()-goldAt<10000)return;
  goldAt=Date.now();
  try{
    await fetch(goldUrl(bxhUid),{method:'PUT',body:JSON.stringify({n:clean(lbName()),g:money,av:myAv|0})});
    const res=await fetch(goldUrl());
    if(!res.ok)return;
    goldCloud=Object.entries((await res.json())||{}).filter(([k,v])=>k!==bxhUid&&v&&v.g>0).map(([k,v])=>({n:clean(v.n),g:+v.g,av:v.av|0}));
    const box=$('#pmGoldBoard');if(box&&!$('#profileModal').hidden)box.innerHTML=renderGoldBoard();
  }catch(e){}
}
function renderGoldBoard(){
  syncGold();
  const myN=(typeof myNameSaved==='string'&&myNameSaved)||'Bạn';
  updateRealGold(myN,money,myAv);
  const medals=['🥇','🥈','🥉'];
  const list=(goldCloud?[...goldCloud,{n:clean(myN),g:money,av:myAv}].sort((a,b)=>b.g-a.g):realGoldBoard).slice(0,10);
  return `<div class="bxh-box bxh-gold">
    <div class="bxh-title">${COIN_SVG} Bảng xếp hạng Vàng</div>
    ${statLine()}
    ${list.length?list.map((r,i)=>`<div class="bxh-row ${r.n===clean(myN)?'me':''}">
      <span class="bxh-rank">${medals[i]||i+1}</span>
      <span class="bxh-av">${r.n===clean(myN)?face(getMyAvSrc()):face(NAMEPIC[r.n]||AVATARS[r.av]||AVATARS[0])}</span>
      <span class="bxh-name">${clean(r.n)}</span>
      <span class="bxh-score">${r.g.toLocaleString('vi-VN')} ${COIN_SVG}</span>
    </div>`).join(''):'<div style="text-align:center;font-size:12px;color:#64748b">Chưa có dữ liệu</div>'}
  </div>`;
}

