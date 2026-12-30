/* PHÒNG, NGƯỜI XEM, NÚT BẮT ĐẦU */
var peer,guest=null,code=false,me=0,watch=false,conns=[],hum=[true,false,false,false],nm=[],started=false,myId='';
const GAMES=[
  ['Cờ caro',caro,'⭕'],
  ['Tiến lên',bai,'🃏'],
  ['Kim cương',kim,'💎'],
  ['Đập chuột',()=>{chuot();start()},'🐹'],
  ['Cờ vua',co,'♟️'],
    ['Đào vàng',dao,'⛏️'],
  ['Chém hoa quả',chemhoaqua,'🍉'],
  ['Bắn bóng',banbong,'🔮'],
  ['Chơi cùng bạn',friendGuide,'👥']
];
const BG_KEYS=['caro','tienlen','kimcuong','dapchuot','covua','daovang','chemhoaqua','banbong'];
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
        <button class="on" onclick="invite()">📤 Gửi link mời</button>
      </div>
    </div>
    <div class="fg-card">
      <div class="fg-label">Nhập ID phòng của bạn bè</div>
      <div class="fg-join">
        <input id="fg-rid" placeholder="Nhập ID bạn bè (6 số)" inputmode="numeric">
        <button class="on" onclick="joinFromGuide()">Vào phòng</button>
        <button class="leave-btn" onclick="leaveRoom()">🚪 Rời phòng</button>
      </div>
    </div>
    <div class="fg-card">
      <div class="fg-label">📲 Thêm lối tắt game ra màn hình chính (Chrome)</div>
      <p><b>Android:</b> mở game bằng Chrome → bấm <b>⋮</b> góc trên → <b>Thêm vào Màn hình chính</b> (hoặc <b>Cài đặt ứng dụng</b>) → <b>Thêm</b>.</p>
      <p><b>iPhone:</b> mở game bằng Chrome → bấm nút <b>Chia sẻ</b> cạnh thanh địa chỉ → <b>Thêm vào MH chính</b> → <b>Thêm</b>.</p>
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
  $('#tabs').innerHTML=GAMES.map((g,j)=>`<button class="${tab==j?'on':''}" onclick="chooseGame(${j})"><span class="gi">${g[2]}</span><span>${g[0]}</span></button>`).join('');
}
let matchTimer=null,matchSec=0;
function hasFriendInRoom(){
  return (conns&&conns.length>0)||hum.slice(1).some(Boolean);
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
  const bossAt=8+rnd(5);
  startSeek(tab);
  matchTimer=setInterval(()=>{
    if(started){stopMatch();return}
    if(hum[1]){stopMatch();say('Đã tìm thấy người chơi!');begin();return}
    matchSec++;
    if(matchSec>bossAt){
      stopMatch();
      begin();
      /* Tiến lên: hết giờ chờ thì boss vào ghế luôn */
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
    // 5: Đào vàng
    `<div class="lb-mine"><span>⛏️</span><span>${COIN_SVG}</span><span>💎</span></div>`,
    // 6: Chém hoa quả
    `<div class="lb-fruit" style="font-size:42px">🍉🥥❤️</div>`,
    // 7: Bắn bóng
    `<div class="lb-ball" style="font-size:42px">🔮⚡💎</div>`
  ][tab]||`<i>${GAMES[tab][2]}</i>`;
  const sub=[
    'Đủ 5 quân liền nhau là thắng',
    'Chặt heo, tới trắng, xếp bài thông minh',
    'Xếp 3 viên cùng màu ăn combo',
    'Nhanh tay đập trúng chuột nhận xu',
    'Chiếu bí đối thủ trên bàn cờ 8×8',
    'Canh góc thả móc gắp vàng & kim cương',
    'Chơi đơn 10 màn — Chém dừa xanh 2 máu, nhận vàng theo màn',
    'Chơi đơn 10 màn — Bắn phá gạch sắc màu, nhận vàng theo màn'
  ][tab]||'';
  $('#app').innerHTML=`<div class="lobby board lb-t${tab}">${art}<h1>${GAMES[tab][0]}</h1><p class="lb-sub">${sub}</p>${guest?'<p>Chờ chủ phòng bấm Bắt đầu…</p>':(
  (tab==2||tab==3||tab==6||tab==7)
    ? `<div class="row"><button class="on big" onclick="begin()">▶ Bắt đầu</button></div>`
    : (matchTimer
        ? `<div class="row"><button id="matchBtn" class="on big" onclick="cancelMatch()">⏳ Đang tìm… ${matchSec}s</button><button class="leave-btn" onclick="cancelMatch()">Hủy</button></div>`
        : (tab==1
            ? `<div class="row"><button class="on big" onclick="beginBai()">▶ Bắt đầu</button>${hasFriendInRoom()?'<button class="big" onclick="begin()">👥 Chơi cùng bạn</button>':''}</div>`
            : `<div class="row"><button class="on big" onclick="findMatch()">🔍 Tìm người chơi</button>${hasFriendInRoom()?'<button class="big" onclick="begin()">👥 Chơi cùng bạn</button>':''}</div>`
          )
      )
)}${tab<=7?renderLeaderboard(tab):''}</div>`;
}
/* Đang trong ván mà rời đi thì hỏi trước, xác nhận mới cho rời và trừ xu */
const PHAT=[500,1000,300,300,500,500,200,200];
function playing(){
  if(!started||watch)return false;
  if(tab==0)return !over&&(vsBot||!!code)&&B.some(c=>c);
  if(tab==1)return !lobbyMode&&!done&&activeSeats.includes(me<0?0:me);
  if(tab==2)return left>0;
  if(tab==3)return moleRunning;
  if(tab==4)return !qo;
  if(tab==5)return !!V&&!V.end;
  if(tab==6)return chqRunning&&chqState==='play';
  return tab==7&&bbRunning&&bbBusy();
}
function askLeave(go){
  if(!playing())return go();
  const t=tab,p=PHAT[t];
  document.getElementById('ask-leave')?.remove();
  const o=document.createElement('div');
  o.id='ask-leave';
  o.innerHTML=`<div><b>Rời ván đang chơi?</b><p>Bạn sẽ mất ${p.toLocaleString('vi-VN')} xu.</p><button type="button">Ở lại</button><button type="button" class="on">Rời đi</button></div>`;
  const[stay,leave]=o.querySelectorAll('button');
  stay.onclick=()=>o.remove();
  leave.onclick=()=>{
    o.remove();
    if(playing()&&tab==t){settle(-p);$('#res').innerHTML='';say('Đã rời ván, mất '+p.toLocaleString('vi-VN')+' xu')}
    go();
  };
  document.body.appendChild(o);
}
function chooseGame(j){
  if(guest)return show(j);
  if(j===tab&&playing())return;
  askLeave(()=>show(j));
}
function show(i){
  if(guest)return say('Chủ phòng chọn game');
  stopMatch();if(typeof chqStop==='function')chqStop();if(typeof bbStop==='function')bbStop();tab=i;dl=0;started=false;clearTimeout(timer);wallet();tabs();if(tab==8){friendGuide()}else{lobby()}sync();
}
function begin(){
  stopMatch();started=true;round++;$('#res').innerHTML='';
  T=(tab==4)?120000:20000;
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
let id;try{id=localStorage.getItem('phong')}catch(e){}
if(typeof myNameSaved==='string'&&myNameSaved&&$('#nm'))$('#nm').value=myNameSaved;show(0);sharePics();open_(id||String(100000+rnd(900000)));
