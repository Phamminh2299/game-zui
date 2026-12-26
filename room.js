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
function stopMatch(){
  if(matchTimer){clearInterval(matchTimer);matchTimer=null}
  matchSec=0;
}
function findMatch(){
  if(guest)return say('Chủ phòng đang tìm trận');
  if(matchTimer)return;
  if(hum[1]){begin();return}
  matchSec=1;
  matchTimer=setInterval(()=>{
    if(started){stopMatch();return}
    if(hum[1]){stopMatch();say('Đã tìm thấy người chơi!');begin();return}
    matchSec++;
    if(matchSec>15){
      stopMatch();
      begin();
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
function getLeaderboard(t){
  const tk=todayKey();
  const key='bxh_g_'+t;
  let data=null;
  try{data=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
  const now=Date.now();
  if(!data||data.day!==tk){
    // Ngày mới: reset lại toàn bộ bảng xếp hạng và đẩy 1 boss ngẫu nhiên lên đầu
    const baseScore=[2400,3200,2800,1800,2200,2200,2600][t]||2000;
    const pool=[...BOT_NAMES];
    const pick=()=>pool.splice(rnd(pool.length),1)[0]||BOT_NAMES[0];
    const list=[
      {n:pick(),s:baseScore+rnd(600),av:rnd(AVATARS.length),me:false},
      {n:pick(),s:baseScore-100-rnd(250),av:rnd(AVATARS.length),me:false},
      {n:pick(),s:baseScore-350-rnd(250),av:rnd(AVATARS.length),me:false},
      {n:pick(),s:baseScore-600-rnd(250),av:rnd(AVATARS.length),me:false},
      {n:(typeof myNameSaved==='string'&&myNameSaved)||'Bạn',s:Math.max(100,baseScore-900),av:myAv,me:true}
    ];
    list.sort((a,b)=>b.s-a.s);
    data={day:tk,lastPush:now,nextPush:now+(3600000+rnd(3600000)),list};
    try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}
  }else if(now>=(data.nextPush||(data.lastPush||now)+5400000)){
    // Cứ mỗi 1h–2h trong ngày: boss tự động tăng thêm điểm để đẩy lên
    data.list.forEach(r=>{
      if(!r.me)r.s+=80+rnd(220);
    });
    data.lastPush=now;
    data.nextPush=now+(3600000+rnd(3600000));
    data.list.sort((a,b)=>b.s-a.s);
    data.list=data.list.slice(0,5);
    try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}
  }
  return data.list;
}
function recordLeaderboardWin(t,bonus){
  if(t<0||t>6)return;
  const list=getLeaderboard(t);
  const myN=(typeof myNameSaved==='string'&&myNameSaved)||'Bạn';
  let meRow=list.find(x=>x.me);
  if(!meRow){
    meRow={n:myN,s:bonus||500,av:myAv,me:true};
    list.push(meRow);
  }else{
    meRow.n=myN;
    meRow.av=myAv;
    meRow.s+=bonus||500;
  }
  const topScore=Math.max(...list.filter(x=>!x.me).map(x=>x.s),0);
  if(meRow.s<topScore+50)meRow.s=topScore+50;
  list.sort((a,b)=>b.s-a.s);
  const trimmed=list.slice(0,5);
  let oldData={};
  try{oldData=JSON.parse(localStorage.getItem('bxh_g_'+t)||'{}')}catch(e){}
  oldData.day=todayKey();
  oldData.list=trimmed;
  try{localStorage.setItem('bxh_g_'+t,JSON.stringify(oldData))}catch(e){}
}
function renderLeaderboard(t){
  const list=getLeaderboard(t);
  const medals=['🥇','🥈','🥉','4','5'];
  return `<div class="bxh-box">
    <div class="bxh-title">🏆 Bảng xếp hạng (Top 5 hôm nay)</div>
    ${list.map((r,i)=>`<div class="bxh-row ${r.me?'me':''}">
      <span class="bxh-rank">${medals[i]||i+1}</span>
      <span class="bxh-av">${r.me?face(getMyAvSrc()):face(AVATARS[r.av]||AVATARS[0])}</span>
      <span class="bxh-name">${clean(r.n)}</span>
      <span class="bxh-score">${r.s.toLocaleString('vi-VN')}</span>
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
      <span class="bxh-av">${r.n===clean(myN)?face(getMyAvSrc()):face(AVATARS[r.av]||AVATARS[0])}</span>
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
function sync(){
  if(guest)return;
  conns.forEach(o=>o.c.send({
    seat:o.seat,tab,started,code,N,B,turn,over,last,
    hands:hands&&hands.map((h,i)=>i==o.seat?h:h.map(()=>0)),
    table,cur,owner,passed,msg,done,G,pt,left,best,hole,hit,sec,
    Q,qt,qo,ep,qm,lm,ID,flash,V,AV,goldBoard:realGoldBoard,ms:dl?dl-Date.now():0
  }));
}
function recv(d){
  if(d.peers)return setList(d.peers);
  if(d.v){
    const end=V&&V.end;V=d.v;drawV();
    if(d.v.end&&!end&&me==1){const[a,b]=V.h.map(h=>h.s);a==b?result('HÒA!'):settle(b>a?500:-500)}
    return;
  }
  const was={over,done,qo},running=started;
  clearTimeout(timer);me=d.seat;watch=me<0;
  ({tab,started,code,N,B,turn,over,last,hands,table,cur,owner,passed,msg,done,G,pt,left,best,hole,hit,sec,Q,qt,qo,ep,qm,lm,ID,flash,V,AV}=d);
  lm=lm||[];N=(N||[]).map(clean);dl=d.ms?Date.now()+d.ms:0;if(Array.isArray(d.goldBoard)){d.goldBoard.forEach(x=>updateRealGold(x.n,x.g,x.av))}
  $('#seat').innerHTML=watch?'<span>👀 Đang xem</span><button class="on" onclick="guest.send({t:\'sit\'})">Vào chơi</button>':'<span>Bạn đang chơi</span><button class="guest-btn" onclick="guest.send({t:\'stand\'})">Chỉ xem</button>';
  tabs();
  $('#app').className=watch||(tab==2||tab==3)?'lock':'';
  if(!started)return lobby();
  if((was.over&&!over)||(was.done&&!done)||(was.qo&&!qo))$('#res').innerHTML='';
  if(!running)$('#app').innerHTML='';
  if(running&&me==1){
    if(tab==0&&over&&!was.over&&over!='Hòa!')settle(turn=='O'?500:-500);
    if((tab==4||tab==5)&&qo&&!was.qo&&!qo.startsWith('Hòa'))settle(qo.includes(N[1])?500:-500);
  }
  if(running&&!watch&&tab==1&&done&&!was.done)settle(!hands[me].length?1500:-500);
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
  c.on('open',()=>{if(guest)return c.close();o={c,seat:-1,name:clean(c.metadata&&c.metadata.n)||'Khách',av:c.metadata&&(c.metadata.a|0)};conns.push(o);say(o.name+' vào xem');sync()});
  c.on('data',d=>{
    if(!o||!d)return;const s=o.seat;
    if(d.t=='gold'){updateRealGold(d.n||o.name,d.g,d.a|0);const gb=$('#pmGoldBoard');if(gb)gb.innerHTML=renderGoldBoard()}
    else if(d.t=='av'){o.av=d.a|0;if(s>0){AV[s]=o.av;sync()}}
    else if(d.t=='sit'&&s<0){const f=[1,2,3].find(i=>!hum[i]);if(!f)return;seat(o,f);say(o.name+' vào chơi');show(tab)}
    else if(d.t=='stand'&&s>0){seat(o,-1);show(tab)}
    else if(s<1||!started)return;
    else if(d.t=='drop'&&tab==6&&s==1)drop(1,+d.a);
    else if(d.t=='move'&&tab==0&&s==1&&turn=='O')put(+d.i);
    else if(d.t=='play'&&tab==1&&Array.isArray(d.c))act(s,d.c);
    else if(d.t=='pass'&&tab==1&&cur==s&&table&&!done){skip();drawB();bot()}
    else if(d.t=='mv'&&(tab==4||tab==5)&&s==1&&qt==1&&!qo&&Q[d.a]&&Q[d.a][0]=='1'&&legal(d.a).includes(d.b))qmove(d.a,d.b);
  });
  c.on('close',()=>{if(!o)return;conns=conns.filter(x=>x!=o);if(o.seat>0){seat(o,-1);say(o.name+' đã rời');show(tab)}});
}
function open_(id){
  if(!window.Peer)return info('Không tải được phần online, vẫn chơi một mình được');
  peer=new Peer('sanchoivui-'+id);
  peer.on('open',()=>{myId=id;info('ID phòng của bạn: '+id);const mb=$('#idbtn');if(mb)mb.textContent='🆔 '+id;try{localStorage.setItem('phong',id)}catch(e){}});
  peer.on('connection',host);peer.on('call',onCall);
  peer.on('error',e=>{if(e.type=='unavailable-id'){peer.destroy();open_(String(100000+rnd(900000)))}else say('Không kết nối được, kiểm tra ID hoặc mạng')});
}
function leaveRoom(){
  if(guest){
    try{guest.close()}catch(e){}
    guest=null;
    watch=false;
    me=0;
    started=false;
    clearTimeout(timer);dl=0;
    const lb=$('#leavebtn');if(lb)lb.hidden=true;
    const mb=$('#idbtn');if(mb)mb.textContent=myId?'🆔 '+myId:'🆔 ID phòng';
    info(myId?'ID phòng của bạn: '+myId:'Đang lấy ID phòng…');
    $('#seat').innerHTML='';
    say('Đã rời phòng');
    show(tab);
    return;
  }
  if(conns.length){
    conns.forEach(o=>{try{o.c.close()}catch(e){}});
    conns=[];
    hum=[true,false,false,false];
    nm=[];
    say('Đã đóng kết nối phòng');
    show(tab);
    return;
  }
  say('Bạn đang ở phòng riêng của mình');
}
function join(){
  const id=$('#rid').value.trim();
  if(!myId||guest)return say(guest?'Tải lại trang để rời phòng':'Đang kết nối, thử lại');
  if(id==myId||!id)return say('Hãy nhập ID của bạn bè');
  const c=peer.connect('sanchoivui-'+id,{metadata:{n:$('#nm').value,a:myAv}});
  c.on('open',()=>{plist=[c.peer];conns.forEach(o=>o.c.close());conns=[];guest=c;clearTimeout(timer);dl=0;info('Đang ở phòng '+id);const lb=$('#leavebtn');if(lb)lb.hidden=false;const mb=$('#idbtn');if(mb)mb.textContent='🆔 '+id});
  c.on('data',recv);
  c.on('close',()=>info('Phòng đã đóng. Tải lại trang.'));
}
let id;try{id=localStorage.getItem('phong')}catch(e){}
if(typeof myNameSaved==='string'&&myNameSaved&&$('#nm'))$('#nm').value=myNameSaved;show(0);open_(id||String(100000+rnd(900000)));
