/* PHÒNG, NGƯỜI XEM, NÚT BẮT ĐẦU */
var peer,guest=null,code=false,me=0,watch=false,conns=[],hum=[true,false,false,false],nm=[],started=false,myId='';
const GAMES=[
  ['Cờ caro',caro,'⭕'],
  ['Tiến lên',bai,'🃏'],
  ['Kim cương',kim,'💎'],
  ['Đập chuột',()=>{chuot();start()},'🐹'],
  ['Cờ vua',co,'♟️'],
  ['Cờ tướng',co,'🐘'],
  ['Đào vàng',dao,'⛏️'],
  ['Chơi cùng bạn',friendGuide,'👥']
];
const BG_KEYS=['caro','tienlen','kimcuong','dapchuot','covua','cotuong','daovang'];
const say=t=>{$('#toast').textContent=t;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',2500)};
const clean=t=>String(t||'').replace(/[<>&"'`]/g,'').slice(0,12);
const myName=()=>clean($('#nm').value)||'Chủ phòng';
const info=t=>{$('#room').textContent=t;const fm=$('#fg-myid');if(fm&&myId)fm.textContent=myId};
function friendGuide(){
  $('#res').innerHTML='';
  dl=0;clearTimeout(timer);
  const idText=myId||'Đang lấy ID…';
  $('#app').innerHTML=`<div class="board fguide">
    <div class="fg-head"><i>👥</i><h2>Chơi cùng bạn bè</h2><p>Gửi ID phòng của bạn hoặc nhập ID của bạn bè để vào chơi chung.</p></div>
    <div class="fg-card">
      <div class="fg-label">ID phòng của bạn</div>
      <div class="fg-id-row">
        <b id="fg-myid">${idText}</b>
        <button class="on" onclick="copyMyId()">Sao chép</button>
      </div>
    </div>
    <div class="fg-card">
      <div class="fg-label">Nhập ID phòng của bạn bè</div>
      <div class="fg-join">
        <input id="fg-nm" placeholder="Tên bạn" maxlength="12" value="${clean($('#nm').value)}">
        <input id="fg-rid" placeholder="Nhập ID bạn bè (6 số)" inputmode="numeric">
        <button class="on" onclick="joinFromGuide()">Vào phòng</button>
        <button class="leave-btn" onclick="leaveRoom()">🚪 Rời phòng</button>
      </div>
    </div>
    <div class="fg-steps">
      <div><b>Bước 1:</b> Nhấn <b>Sao chép</b> gửi ID phòng cho bạn bè.</div>
      <div><b>Bước 2:</b> Bạn bè vào mục <b>Chơi cùng bạn</b>, nhập ID rồi bấm <b>Vào phòng</b>.</div>
      <div><b>Bước 3:</b> Chủ phòng chọn game và bấm <b>Bắt đầu</b> để chơi chung.</div>
    </div>
  </div>`;
}
function copyMyId(){
  if(!myId)return say('Đang lấy ID phòng, vui lòng đợi');
  if(navigator.clipboard)navigator.clipboard.writeText(myId).then(()=>say('Đã sao chép ID: '+myId)).catch(()=>say('ID phòng của bạn: '+myId));
  else say('ID phòng của bạn: '+myId);
}
function joinFromGuide(){
  const n=$('#fg-nm'),r=$('#fg-rid');
  if(n)$('#nm').value=n.value;
  if(r)$('#rid').value=r.value;
  join();
}
function tabs(){
  document.body.style.background=NEN[BG_KEYS[tab]]||NEN.chung;
  $('#tabs').innerHTML=GAMES.map((g,j)=>`<button class="${tab==j?'on':''}" onclick="show(${j})"><span class="gi">${g[2]}</span><span>${g[0]}</span></button>`).join('');
}
let matchTimer=null,matchSec=0;
function hasFriendInRoom(){
  return (conns&&conns.length>0)||hum.slice(1).some(Boolean);
}
/* GHÉP TRẬN ONLINE: mỗi game có 1 "điểm hẹn". Máy giữ được ID điểm hẹn thì chờ,
   máy tới sau thấy ID đã có người thì hỏi mã phòng rồi vào thẳng. */
let seek=null;
function stopSeek(){
  const s=seek;if(!s)return;seek=null;
  clearTimeout(s.retry);
  setTimeout(()=>{try{s.c&&s.c.close()}catch(e){}try{s.mm&&s.mm.destroy()}catch(e){}},400);
}
function startSeek(t){
  if(guest||conns.length||!window.Peer||!peer||!peer.open||(seek&&seek.t===t))return;
  stopSeek();
  const s=seek={t},mmId='sanchoivui-mm-g'+t;
  s.mm=new Peer(mmId,PEER_OPT);
  /* không có hồi âm (điểm hẹn cũ hoặc bận) thì thử lại */
  s.retry=setTimeout(()=>{if(seek===s){stopSeek();setTimeout(()=>{if(matchTimer||seatState.some(x=>x.type==='searching'))startSeek(t)},600)}},2500+rnd(1000));
  s.mm.on('open',()=>clearTimeout(s.retry));
  s.mm.on('connection',c=>c.on('data',d=>{
    if(seek!==s||s.taken||!d||d.t!=='seek')return;
    s.taken=true;c.send({room:myId});
    setTimeout(()=>{if(seek===s)s.taken=false},3000);
  }));
  s.mm.on('error',e=>{
    if(e.type!=='unavailable-id'||seek!==s)return;
    s.mm.destroy();s.mm=null;
    const c=s.c=peer.connect(mmId);
    c.on('open',()=>c.send({t:'seek'}));
    c.on('data',d=>{
      if(seek!==s||!d||!d.room)return;
      stopSeek();$('#rid').value=d.room;join(t);
    });
  });
}
function stopMatch(){
  stopSeek();
  if(matchTimer){clearInterval(matchTimer);matchTimer=null}
  matchSec=0;
}
function findMatch(){
  if(guest)return say('Chủ phòng đang tìm trận');
  if(matchTimer)return;
  if(hum[1]){begin();return}
  matchSec=1;
  startSeek(tab);
  matchTimer=setInterval(()=>{
    if(started){stopMatch();return}
    if(hum[1]){stopMatch();say('Đã tìm thấy người chơi!');begin();return}
    matchSec++;
    if(matchSec>10){
      stopMatch();
      begin();
      /* Tiến lên: hết 10s thì boss vào ghế luôn */
      if(tab==1){findAllEmpty();[1,2,3].forEach(s=>{if(seatState[s].type==='searching')seatState[s].sec=1});stopSeek()}
      return;
    }
    const btn=$('#matchBtn');
    if(btn)btn.textContent=`⏳ Đang tìm… ${matchSec}s`;
  },1000);
  lobby();
}
function cancelMatch(){
  stopMatch();
  lobby();
}
function beginBai(){
  stopMatch();
  if(hum.slice(1).some(Boolean)){
    begin();
  }else{
    findMatch();
  }
}

function todayKey(){
  const d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
/* BẢNG XẾP HẠNG NGÀY: 00h tính lại từ đầu, boss mặc định, 1-2 giờ boss tăng điểm một lần */
const BOSS_START=[3000,2200,1500,800];
let roomBoard={}; // khách: bảng của chủ phòng
const lbName=()=>(typeof myNameSaved==='string'&&myNameSaved)||'Bạn';
const nextGap=()=>3600000+rnd(3600000);
function saveBoard(t,d){try{localStorage.setItem('bxh2_'+t,JSON.stringify(d))}catch(e){}}
let boardMem={};
function boardData(t){
  let d=boardMem[t];
  if(!d){try{d=JSON.parse(localStorage.getItem('bxh2_'+t)||'null')}catch(e){}}
  const now=Date.now();
  if(!d||d.day!==todayKey()){
    d={day:todayKey(),next:now+nextGap(),me:0,friends:{},
      boss:BOSS_START.map((s,i)=>({n:BOT_NAMES[(t*4+i)%BOT_NAMES.length],s,av:(t+i)%AVATARS.length}))};
    saveBoard(t,d);
  }else if(now>=d.next){
    // Tính đủ các mốc đã trôi qua khi không mở game
    while(now>=d.next){d.boss.forEach(x=>x.s+=50+rnd(151));d.next+=nextGap()}
    saveBoard(t,d);
  }
  return boardMem[t]=d;
}
function getLeaderboard(t){
  if(guest&&roomBoard[t]){
    const mine=boardData(t).me,n=clean(lbName());
    return roomBoard[t].map(x=>({...x,me:x.n===n&&x.s===mine}));
  }
  const d=boardData(t);
  return [...d.boss,
    ...Object.entries(d.friends).map(([n,f])=>({n,s:f.s,av:f.av,real:true})),
    {n:lbName(),s:d.me,av:myAv,me:true}
  ].sort((x,y)=>y.s-x.s);
}
function sendScore(t){
  if(guest&&guest.open!==false)guest.send({t:'bxh',g:t,s:boardData(t).me,n:lbName(),a:myAv});
}
function recordLeaderboardWin(t,bonus){
  if(t<0||t>6||!(bonus>0))return;
  const d=boardData(t);
  d.me+=bonus;
  saveBoard(t,d);
  sendScore(t);
}
function addFriendScore(t,name,s,av){
  const n=clean(name);
  if(!(t>=0&&t<=6)||!n||!(s>0))return;
  const d=boardData(t|0);
  d.friends[n]={s:Math.min(1e7,Math.floor(s)),av:av|0};
  saveBoard(t,d);
}
function refreshBoard(){
  const box=$('.lobby .bxh-box');
  if(box&&tab<=6)box.outerHTML=renderLeaderboard(tab);
}
setInterval(()=>{refreshBoard();if(!guest&&!started&&conns.length)sync()},60000);
function renderLeaderboard(t){
  const list=getLeaderboard(t);
  const medals=['🥇','🥈','🥉'];
  const mine=list.findIndex(x=>x.me);
  const rows=list.map((r,i)=>({r,i})).filter(x=>x.i<5||x.i===mine);
  return `<div class="bxh-box">
    <div class="bxh-title">🏆 Bảng xếp hạng hôm nay</div>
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
function getOnlineCount(){
  const d=new Date();
  const h=d.getHours();
  // Tạo số ảo ổn định theo từng phút (ngày: 500–600, đêm: 100–300)
  const seed=d.getFullYear()*100000000+(d.getMonth()+1)*1000000+d.getDate()*10000+h*100+d.getMinutes();
  const r=Math.abs(Math.sin(seed*12.9898)*43758.5453)%1;
  if(h>=7&&h<=22)return 500+Math.floor(r*101);
  return 100+Math.floor(r*201);
}
function renderGoldBoard(){
  const myN=(typeof myNameSaved==='string'&&myNameSaved)||'Bạn';
  updateRealGold(myN,money,myAv);
  const medals=['🥇','🥈','🥉'];
  const list=realGoldBoard.slice(0,10);
  return `<div class="bxh-box bxh-gold">
    <div class="bxh-title">${COIN_SVG} Bảng xếp hạng Vàng</div>
    <div style="text-align:center;font-size:11px;color:#16a34a;font-weight:700;margin-bottom:4px">🟢 Đang online: ${getOnlineCount()}</div>
    ${list.length?list.map((r,i)=>`<div class="bxh-row ${r.n===clean(myN)?'me':''}">
      <span class="bxh-rank">${medals[i]||i+1}</span>
      <span class="bxh-av">${r.n===clean(myN)?face(getMyAvSrc()):face(NAMEPIC[r.n]||AVATARS[r.av]||AVATARS[0])}</span>
      <span class="bxh-name">${clean(r.n)}</span>
      <span class="bxh-score">${r.g.toLocaleString('vi-VN')} ${COIN_SVG}</span>
    </div>`).join(''):'<div style="text-align:center;font-size:12px;color:#64748b">Chưa có dữ liệu</div>'}
  </div>`;
}

function lobby(){
  $('#res').innerHTML='';
  const art=[
    // 0: Cờ caro - bàn cờ mini X O sáng đẹp
    `<div class="lb-caro">${['X','O','','','X','O','','O','X'].map(c=>`<span class="${c.toLowerCase()}">${c}</span>`).join('')}</div>`,
    // 1: Tiến lên - xòe 3 lá bài
    `<div class="lb-cards"><span class="r">A♥</span><span>2♠</span><span class="r">3♦</span></div>`,
    // 2: Kim cương - bộ ngọc lấp lánh
    `<div class="lb-gems"><span>💎</span><span>💠</span><span>🔷</span><span>💜</span></div>`,
    // 3: Đập chuột - hang chuột & búa
    `<div class="lb-mole"><span>🕳️</span><span class="up">🐹</span><span>🕳️</span></div>`,
    // 4: Cờ vua - ô bàn cờ vua
    `<div class="lb-chess"><span class="w">♔</span><span class="b">♛</span><span class="b">♞</span><span class="w">♖</span></div>`,
    // 5: Cờ tướng - quân cờ tướng đỏ đen
    `<div class="lb-xq"><span class="r">帥</span><span class="k">將</span></div>`,
    // 6: Đào vàng - vàng và kim cương
    `<div class="lb-mine"><span>⛏️</span><span>${COIN_SVG}</span><span>💎</span></div>`
  ][tab]||`<i>${GAMES[tab][2]}</i>`;
  const sub=[
    'Đủ 5 quân liền nhau là thắng',
    'Chặt heo, tới trắng, xếp bài thông minh',
    'Xếp 3 viên cùng màu ăn combo',
    'Nhanh tay đập trúng chuột nhận xu',
    'Chiếu bí đối thủ trên bàn cờ 8×8',
    'Bày trận điều quân, chiếu tướng bắt vua',
    'Canh góc thả móc gắp vàng & kim cương'
  ][tab]||'';
  $('#app').innerHTML=`<div class="lobby board lb-t${tab}">${art}<h1>${GAMES[tab][0]}</h1><p class="lb-sub">${sub}</p>${guest?'<p>Chờ chủ phòng bấm Bắt đầu…</p>':(
  (tab==2||tab==3)
    ? `<div class="row"><button class="on big" onclick="begin()">▶ Bắt đầu</button></div>`
    : (matchTimer
        ? `<div class="row"><button id="matchBtn" class="on big" onclick="cancelMatch()">⏳ Đang tìm… ${matchSec}s</button><button class="leave-btn" onclick="cancelMatch()">Hủy</button></div>`
        : (tab==1
            ? `<div class="row"><button class="on big" onclick="beginBai()">▶ Bắt đầu</button>${hasFriendInRoom()?'<button class="big" onclick="begin()">👥 Chơi cùng bạn</button>':''}</div>`
            : `<div class="row"><button class="on big" onclick="findMatch()">🔍 Tìm người chơi</button>${hasFriendInRoom()?'<button class="big" onclick="begin()">👥 Chơi cùng bạn</button>':''}</div>`
          )
      )
)}${tab<=6?renderLeaderboard(tab):''}</div>`;
}
function show(i){
  if(guest)return say('Chủ phòng chọn game');
  stopMatch();tab=i;dl=0;started=false;clearTimeout(timer);wallet();tabs();if(tab==7){friendGuide()}else{lobby()}sync();
}
function begin(){
  stopMatch();started=true;$('#res').innerHTML='';
  T=(tab==4||tab==5)?120000:20000;
  code=(tab==1)?hum.slice(1).some(Boolean):hum[1];
  if(tab==0)vsBot=!code;
  GAMES[tab][1]();
  sync();
}
function again(){
  $('#res').innerHTML='';
  if(guest)say('Chờ chủ phòng mở ván mới');
  else{
    if(typeof checkBotsAfterGame==='function')checkBotsAfterGame();
    begin();
  }
}
function sendMe(){
  if(guest)guest.send({t:'av',a:myAv,img:myCustomAv,n:lbName()});
}
/* Gửi ảnh riêng, chỉ khi có thay đổi (không kèm vào mỗi lần đồng bộ) */
function sharePics(){
  if(guest)return;
  SEATPIC={};NAMEPIC={};
  if(okPic(myCustomAv)){SEATPIC[0]=myCustomAv;NAMEPIC[clean(lbName())]=myCustomAv}
  conns.forEach(o=>{if(o.pic){NAMEPIC[o.name]=o.pic;if(o.seat>0)SEATPIC[o.seat]=o.pic}});
  conns.forEach(o=>o.c.send({pics:SEATPIC,names:NAMEPIC}));
}
function redraw(){
  if(tab==7)return;
  if(!started)return lobby();
  if(tab==0)drawC();else if(tab==1)drawB();else if(tab==2)drawK();else if(tab==3)drawM();else if(tab==6)drawV();else drawQ();
}
/* Thanh rời phòng hiện ở cả chủ phòng và khách */
function roomBar(){
  const b=$('#roombar'),on=!!guest||conns.length>0;
  if(b){b.hidden=!on;$('#roomtext').textContent=guest?'👥 Đang ở phòng bạn bè':'👥 Phòng có '+conns.length+' bạn'}
  const lb=$('#leavebtn');if(lb)lb.hidden=!on;
}
setInterval(roomBar,1000);
function dropGuest(o){
  if(!conns.includes(o))return;
  conns=conns.filter(x=>x!=o);
  const s=o.seat;
  if(s>0)seat(o,-1);
  setTimeout(()=>{try{o.c.close()}catch(e){}},300);
  sharePics();roomBar();say(o.name+' đã rời phòng');
  if(s>0)show(tab);else sync();
}
addEventListener('pagehide',()=>{if(guest)guest.send({t:'bye'});else conns.forEach(o=>o.c.send({bye:1}))});
function sync(){
  if(guest)return;
  conns.forEach(o=>o.c.send({
    seat:o.seat,tab,started,code,N,B,turn,over,last,
    hands:hands&&hands.map((h,i)=>i==o.seat?h:h.map(()=>0)),
    table,cur,owner,passed,msg,done,G,pt,left,best,hole,hit,sec,
    Q,qt,qo,ep,qm,lm,ID,flash,V,AV,goldBoard:realGoldBoard,ms:dl?dl-Date.now():0,
    seats:seatState.map(x=>({type:x.type,name:x.name,ready:x.ready,sec:x.sec,room:x.room})),
    activeSeats,lobbyMode,first,moleLv,moleHitsInLv,moleMiss,clockHole,
    board:tab<=6?getLeaderboard(tab).map(x=>({n:x.n,s:x.s,av:x.av})):null
  }));
}
function recv(d){
  if(d.peers)return setList(d.peers);
  if(d.bye){leaveRoom(true);return say('Chủ phòng đã rời phòng')}
  if(d.pics){
    SEATPIC={};NAMEPIC={};
    for(const k in d.pics)if(okPic(d.pics[k]))SEATPIC[k]=d.pics[k];
    for(const k in d.names)if(okPic(d.names[k]))NAMEPIC[clean(k)]=d.names[k];
    return redraw();
  }
  if(d.v){
    const end=V&&V.end;V=d.v;drawV();
    if(d.v.end&&!end&&me==1){const[a,b]=V.h.map(h=>h.s);a==b?result('HÒA!'):settle(b>a?500:-500)}
    return;
  }
  const was={over,done,qo},running=started;
  clearTimeout(timer);me=d.seat;watch=me<0||(d.tab!=1&&me>1);
  ({tab,started,code,N,B,turn,over,last,hands,table,cur,owner,passed,msg,done,G,pt,left,best,hole,hit,sec,Q,qt,qo,ep,qm,lm,ID,flash,V,AV,activeSeats,lobbyMode,first,moleLv,moleHitsInLv,moleMiss,clockHole}=d);
  if(d.seats)seatState=d.seats;
  if(d.board)roomBoard[d.tab]=d.board;
  lm=lm||[];N=(N||[]).map(clean);dl=d.ms?Date.now()+d.ms:0;if(Array.isArray(d.goldBoard)){d.goldBoard.forEach(x=>updateRealGold(x.n,x.g,x.av))}
  $('#seat').innerHTML=watch?'<span>👀 Đang xem</span><button class="on" onclick="guest.send({t:\'sit\'})">Vào chơi</button>':'<span>Bạn đang chơi</span><button class="guest-btn" onclick="guest.send({t:\'stand\'})">Chỉ xem</button>';
  tabs();
  $('#app').className=watch||(tab==2||tab==3)?'lock':'';
  if(!started)return lobby();
  if((was.over&&!over)||(was.done&&!done)||(was.qo&&!qo))$('#res').innerHTML='';
  if(!running)$('#app').innerHTML='';
  if(running&&me==1){
    if(tab==0&&over&&!was.over&&over!='Hòa!')settle(over.includes('O thắng')?500:-500);
    if((tab==4||tab==5)&&qo&&!was.qo&&!qo.startsWith('Hòa'))settle(qo.includes(N[1])?500:-500);
  }
  if(tab==1&&hands&&!lobbyMode){if(me>0)hands[me]=sortHand(hands[me],sortMode);updateHints()}
  if(running&&!watch&&tab==1&&done&&!was.done&&activeSeats.includes(me))settle(!hands[me].length?1500:-500);
  if(tab==0)drawC();
  else if(tab==1){sel=new Set([...(sel||[])].filter(c=>me>=0&&hands[me].includes(c)));drawB()}
  else if(tab==2)drawK();
  else if(tab==3)drawM();
  else if(tab==6)drawV();
  else drawQ();
}
function seat(o,s){if(o.seat>0){hum[o.seat]=false;nm[o.seat]='';AV[o.seat]=null}o.seat=s;if(s>0){hum[s]=true;nm[s]=o.name;AV[s]=o.av}}
function host(c){
  let o;
  c.on('open',()=>{if(guest)return c.close();o={c,seat:-1,name:clean(c.metadata&&c.metadata.n)||'Khách',av:c.metadata&&(c.metadata.a|0)};conns.push(o);const mt=c.metadata&&c.metadata.m;
    if(Number.isInteger(mt)&&mt>=0&&mt<=6&&!hum[1]){
      stopMatch();seat(o,1);tab=mt;show(tab);
      if(mt==1)seatState[0].ready=true;
      begin();say('Đã ghép với '+o.name);sharePics();roomBar();return;
    }
    const f=started?0:[1,2,3].find(i=>!hum[i]);if(f){seat(o,f);say(o.name+' đã vào chơi');show(tab)}else{say(o.name+' vào xem');sync()}sharePics();roomBar()});
  c.on('data',d=>{
    if(!o||!d)return;const s=o.seat;
    if(d.t=='gold'){updateRealGold(d.n||o.name,d.g,d.a|0);const gb=$('#pmGoldBoard');if(gb)gb.innerHTML=renderGoldBoard()}
    else if(d.t=='bxh'){addFriendScore(d.g,d.n||o.name,+d.s,d.a);refreshBoard();sync()}
    else if(d.t=='bye')dropGuest(o);
    else if(d.t=='av'){
      o.av=d.a|0;o.pic=okPic(d.img);o.name=clean(d.n)||o.name;
      if(s>0){AV[s]=o.av;nm[s]=o.name}
      sharePics();redraw();sync();
    }
    else if(d.t=='sit'&&s<0){const f=[1,2,3].find(i=>!hum[i]);if(!f)return;seat(o,f);sharePics();say(o.name+' vào chơi');show(tab)}
    else if(d.t=='stand'&&s>0){seat(o,-1);sharePics();show(tab)}
    else if(s<1||!started)return;
    else if(d.t=='drop'&&tab==6&&s==1)drop(1,+d.a);
    else if(d.t=='move'&&tab==0&&s==1&&turn=='O')put(+d.i);
    else if(d.t=='play'&&tab==1&&Array.isArray(d.c))act(s,d.c);
    else if(d.t=='pass'&&tab==1&&cur==s&&table&&!done){skip();drawB();bot()}
    else if(d.t=='mv'&&(tab==4||tab==5)&&s==1&&qt==1&&!qo&&Q[d.a]&&Q[d.a][0]=='1'&&legal(d.a).includes(d.b))qmove(d.a,d.b);
  });
  c.on('close',()=>{if(o)dropGuest(o)});
}
function open_(id){
  if(!window.Peer)return info('Không tải được phần online, vẫn chơi một mình được');
  peer=new Peer('sanchoivui-'+id,PEER_OPT);
  peer.on('open',()=>{myId=id;info('ID phòng của bạn: '+id);const mb=$('#idbtn');if(mb)mb.textContent='🆔 '+id;try{localStorage.setItem('phong',id)}catch(e){}});
  peer.on('connection',host);peer.on('call',onCall);
  peer.on('disconnected',()=>{if(!peer.destroyed)peer.reconnect()});
  peer.on('error',e=>{if(e.type=='peer-unavailable'&&seek)return;if(e.type=='unavailable-id'){peer.destroy();open_(String(100000+rnd(900000)))}else say('Không kết nối được, kiểm tra ID hoặc mạng')});
}
function leaveRoom(fromHost){
  if(guest){
    const g=guest;guest=null;
    if(fromHost!==true)try{g.send({t:'bye'})}catch(e){}
    setTimeout(()=>{try{g.close()}catch(e){}},300);
    $('#app').className='';$('#res').innerHTML='';
    resetVoice();
    roomBoard={};
    seatState.forEach((x,i)=>{if(i)seatState[i]={type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0};else x.ready=false});
    lobbyMode=true;done=true;hands=null;
    watch=false;
    me=0;
    started=false;
    clearTimeout(timer);dl=0;
    const lb=$('#leavebtn');if(lb)lb.hidden=true;
    const mb=$('#idbtn');if(mb)mb.textContent=myId?'🆔 '+myId:'🆔 ID phòng';
    info(myId?'ID phòng của bạn: '+myId:'Đang lấy ID phòng…');
    $('#seat').innerHTML='';
    say('Đã rời phòng');
    sharePics();roomBar();
    show(tab);
    return;
  }
  if(conns.length){
    const gone=conns;
    conns=[];
    gone.forEach(o=>{try{o.c.send({bye:1})}catch(e){}});
    setTimeout(()=>gone.forEach(o=>{try{o.c.close()}catch(e){}}),300);
    resetVoice();
    seatState.forEach((x,i)=>{if(x.room)seatState[i]={type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0}});
    hum=[true,false,false,false];
    nm=[];
    sharePics();roomBar();
    say('Đã đóng phòng');
    show(tab);
    return;
  }
  say('Bạn đang ở phòng riêng của mình');
}
function join(m){
  const id=$('#rid').value.trim();
  if(!myId||guest)return say(guest?'Tải lại trang để rời phòng':'Đang kết nối, thử lại');
  if(id==myId||!id)return say('Hãy nhập ID của bạn bè');
  const c=peer.connect('sanchoivui-'+id,{metadata:{n:$('#nm').value||lbName(),a:myAv,m:m}});
  say('Đang vào phòng…');
  setTimeout(()=>{if(guest!==c&&!guest&&!c.open){try{c.close()}catch(e){}say('Không nối được. Nếu 2 máy khác mạng, cần cài TURN trong cauhinh.js')}},12000);
  c.on('open',()=>{resetVoice();plist=[c.peer];conns.forEach(o=>o.c.close());conns=[];hum=[true,false,false,false];nm=[];stopMatch();seatState.forEach(x=>clearInterval(x.timer));guest=c;setTimeout(callAll,800);setTimeout(sendMe,600);roomBar();roomBoard={};setTimeout(()=>{for(let g=0;g<7;g++)sendScore(g)},800);clearTimeout(timer);dl=0;info('Đang ở phòng '+id);const lb=$('#leavebtn');if(lb)lb.hidden=false;const mb=$('#idbtn');if(mb)mb.textContent='🆔 '+id});
  c.on('data',recv);
  c.on('close',()=>{if(guest!==c)return;leaveRoom();say('Phòng đã đóng')});
}
let id;try{id=localStorage.getItem('phong')}catch(e){}
if(typeof myNameSaved==='string'&&myNameSaved&&$('#nm'))$('#nm').value=myNameSaved;show(0);sharePics();open_(id||String(100000+rnd(900000)));
