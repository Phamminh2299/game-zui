/* ONLINE: ghép trận, phòng, đồng bộ. Sửa phần chơi chung chỉ cần sửa file này (tiếng: mic.js) */
let round=0,seenRound=null;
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
  if(tab==8)return;
  if(!started)return lobby();
  if(tab==0)drawC();else if(tab==1)drawB();else if(tab==2)drawK();else if(tab==3)drawM();else if(tab==5)drawV();else if(tab==6){if(!chqRunning)chemhoaqua()}else if(tab==7){if(!bbRunning)banbong()}else drawQ();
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
/* Gộp nhiều lần gọi liên tiếp thành một gói (tối đa ~12 gói/giây) */
let syncWait=null,syncAt=0,extraAt=0,extraTab=-1;
function sync(){
  if(guest||!conns.length||syncWait)return;
  const wait=80-(Date.now()-syncAt);
  if(wait>0)syncWait=setTimeout(()=>{syncWait=null;syncNow()},wait);else syncNow();
}
function syncNow(){
  if(guest||!conns.length)return;
  syncAt=Date.now();
  const extra=tab!==extraTab||syncAt-extraAt>3000;
  if(extra){extraAt=syncAt;extraTab=tab}
  conns.forEach(o=>o.c.send({
    seat:o.seat,round,tab,started,code,N,B,turn,over,last,
    hands:hands&&hands.map((h,i)=>i==o.seat?h:h.map(()=>0)),
    table,cur,owner,passed,msg,done,G,pt,left,best,KS,hole,hit,sec,
    Q,qt,qo,ep,qm,lm,ID,flash,V,AV,goldBoard:extra?realGoldBoard:null,ms:dl?dl-Date.now():0,
    seats:seatState.map(x=>({type:x.type,name:x.name,ready:x.ready,sec:x.sec,room:x.room})),
    activeSeats,lobbyMode,first,moleLv,moleHitsInLv,moleMiss,clockHole,
    board:extra&&tab<=7?getLeaderboard(tab).map(x=>({n:x.n,s:x.s,av:x.av})):null
  }));
}
function recv(d){
  if(d.peers)return setList(d.peers);
  if(d.money)return settle(d.money);
  if(d.emo)return emoShow(d.emo,d.from);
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
  /* chủ phòng mở ván mới: khách xoá bảng kết quả và lựa chọn cũ */
  if(d.round!==seenRound){seenRound=d.round;$('#res').innerHTML='';$('#app').innerHTML='';sel=new Set;qs=-1;over='';done=false;qo=''}
  const was={over,done,qo},running=started;
  clearTimeout(timer);me=d.seat;watch=me<0||(d.tab!=1&&me>1);
  ({tab,started,code,N,B,turn,over,last,hands,table,cur,owner,passed,msg,done,G,pt,left,best,KS,hole,hit,sec,Q,qt,qo,ep,qm,lm,ID,flash,V,AV,activeSeats,lobbyMode,first,moleLv,moleHitsInLv,moleMiss,clockHole}=d);
  if(d.seats)seatState=d.seats;
  if(d.board)roomBoard[d.tab]=d.board;
  lm=lm||[];N=(N||[]).map(clean);dl=d.ms?Date.now()+d.ms:0;if(Array.isArray(d.goldBoard)){d.goldBoard.forEach(x=>updateRealGold(x.n,x.g,x.av))}
  $('#seat').innerHTML=watch?'<span>👀 Đang xem</span><button class="on" onclick="guest.send({t:\'sit\'})">Vào chơi</button>':'<span>Bạn đang chơi</span><button class="guest-btn" onclick="guest.send({t:\'stand\'})">Chỉ xem</button>';
  tabs();
  $('#app').className=watch||(tab==2||tab==3)?'lock':'';
  if(!started){if(typeof chqStop==='function')chqStop();if(typeof bbStop==='function')bbStop();return lobby();}
  if((was.over&&!over)||(was.done&&!done)||(was.qo&&!qo))$('#res').innerHTML='';
  if(!running)$('#app').innerHTML='';
  if(running&&me==1){
    if(tab==0&&over&&!was.over&&over!='Hòa!')settle(over.includes('O thắng')?500:-500);
    if(tab==4&&qo&&!was.qo&&!qo.startsWith('Hòa'))settle(qo.includes(N[1])?500:-500);
  }
  if(tab==1&&hands&&!lobbyMode){if(me>0)hands[me]=sortHand(hands[me],sortMode);updateHints()}
  if(tab!=6&&typeof chqStop==='function')chqStop();if(tab!=7&&typeof bbStop==='function')bbStop();
  if(tab==0)drawC();
  else if(tab==1){sel=new Set([...(sel||[])].filter(c=>me>=0&&hands[me].includes(c)));drawB()}
  else if(tab==2)drawK();
  else if(tab==3)drawM();
  else if(tab==5)drawV();else if(tab==6){if(!chqRunning)chemhoaqua()}else if(tab==7){if(!bbRunning)banbong()}
  else drawQ();
}
function seat(o,s){if(o.seat>0){hum[o.seat]=false;nm[o.seat]='';AV[o.seat]=null}o.seat=s;if(s>0){hum[s]=true;nm[s]=o.name;AV[s]=o.av}}
function host(c){
  let o;
  c.on('open',()=>{if(guest)return c.close();o={c,seat:-1,name:clean(c.metadata&&c.metadata.n)||'Khách',av:c.metadata&&(c.metadata.a|0)};conns.push(o);const mt=c.metadata&&c.metadata.m;
    o.matched=Number.isInteger(mt);extraTab=-1;
    if(Number.isInteger(mt)&&mt>=0&&mt<=7&&!hum[1]){
      stopMatch();seat(o,1);tab=mt;show(tab);
      if(mt==1)seatState[0].ready=true;
      begin();say('Đã ghép với '+o.name);sharePics();roomBar();return;
    }
    const f=started?0:[1,2,3].find(i=>!hum[i]);if(f){seat(o,f);say(o.name+' đã vào chơi');show(tab)}else{say(o.name+' vào xem');sync()}sharePics();roomBar()});
  c.on('data',d=>{
    if(!o||!d)return;const s=o.seat;
    if(d.t=='emo')return emoHost(d.e,o.name);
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
    else if(d.t=='drop'&&tab==5&&s==1)drop(1,+d.a);
    else if(d.t=='move'&&tab==0&&s==1&&turn=='O')put(+d.i);
    else if(d.t=='play'&&tab==1&&Array.isArray(d.c))act(s,d.c);
    else if(d.t=='pass'&&tab==1&&cur==s&&table&&!done){skip();drawB();bot()}
    else if(d.t=='mv'&&tab==4&&s==1&&qt==1&&!qo&&Q[d.a]&&Q[d.a][0]=='1'&&legal(d.a).includes(d.b))qmove(d.a,d.b);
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
  c.on('open',()=>{resetVoice();conns.forEach(o=>o.c.close());conns=[];hum=[true,false,false,false];nm=[];stopMatch();seatState.forEach(x=>clearInterval(x.timer));guest=c;setTimeout(sendMe,600);roomBar();roomBoard={};setTimeout(()=>{for(let g=0;g<8;g++)sendScore(g)},800);clearTimeout(timer);dl=0;info('Đang ở phòng '+id);const lb=$('#leavebtn');if(lb)lb.hidden=false;const mb=$('#idbtn');if(mb)mb.textContent='🆔 '+id});
  c.on('data',recv);
  c.on('close',()=>{if(guest!==c)return;leaveRoom();say('Phòng đã đóng')});
}
