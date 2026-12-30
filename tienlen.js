/* TIẾN LÊN MIỀN NAM - BẢN HOÀN CHỈNH ĐẦY ĐỦ */
const R=['3','4','5','6','7','8','9','10','J','Q','K','A','2'],S=['♠','♣','♦','♥'];
const rk=c=>c>>2;
const isRed=c=>c%4>1;
let hands,table,owner,cur,passed,sel,msg,done,first,playedCount,chopPot,chopVictim,hintList,lastWinner=-1;
let fxTimer=null;

// Chế độ xếp bài: 0 = mặc định (3->2), 1 = gom đôi/sám/tứ quý, 2 = gom sảnh
let sortMode=0;
const SORT_LABELS=['Xếp: 3→2','Xếp: Bộ','Xếp: Sảnh'];

// ID riêng của phiên hiện tại để chỉ ghép 2 người chơi KHÁC NHAU
const myClientId='u_'+Math.random().toString(36).slice(2,10);

// Danh sách tên người ngẫu nhiên (không bao giờ ghi là Boss)
const RANDOM_NAMES=[
  'Minh Tuấn','Thu Hà','Quốc Bảo','Lan Anh','Hoàng Nam','Ngọc Linh',
  'Đức Anh','Phương Thảo','Gia Huy','Khánh Vy','Văn Hùng','Bích Ngọc',
  'Thanh Tùng','Yến Nhi','Trung Kiên','Mỹ Duyên','Hữu Phước','Tú Uyên',
  'Quang Minh','Thảo Nguyên','Nhật Hoàng','Bảo Trâm','Xuân Trường','Hải Yến'
];
function randomHumanName(){
  const used=new Set(seatState.map(x=>x.name));
  const pool=RANDOM_NAMES.filter(n=>!used.has(n));
  const list=pool.length?pool:RANDOM_NAMES;
  return list[Math.floor(Math.random()*list.length)];
}

// Quản lý 4 ghế: type: 'me'|'empty'|'searching'|'human'|'bot', ready: boolean, roundsLeft: number
let seatState=[
  {type:'me',sec:0,timer:null,name:'Bạn',ready:false,roundsLeft:0},
  {type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0},
  {type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0},
  {type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0}
];
let activeSeats=[0];
let lobbyMode=true;

// Kênh ghép trận chỉ ghép 2 người chơi khác nhau cùng đang tìm
let matchChannel=null;
try{
  if(typeof BroadcastChannel!=='undefined'){
    matchChannel=new BroadcastChannel('tienlen_match_v3');
    matchChannel.onmessage=e=>{
      const d=e.data||{};
      if(d.cid===myClientId)return;
      if((d.t==='seeking'||d.t==='matched')&&lobbyMode){
        const s=seatState.findIndex((x,i)=>i>0&&x.type==='searching');
        if(s>0){
          clearInterval(seatState[s].timer);
          const nm=d.name||randomHumanName();
          seatState[s]={type:'human',sec:0,timer:null,name:nm,ready:false,roundsLeft:0};
          lastWinner=-1; // Có người mới vào -> ván tới tính là ván khởi đầu (3♠ đi trước)
          if(d.t==='seeking'){
            matchChannel.postMessage({t:'matched',cid:myClientId,name:N[0]||'Bạn'});
          }
          msg=`Đã ghép ${nm} vào ghế ${s+1}! (Ván mới sẽ đánh 3♠ trước)`;
          drawB();
        }
      }
    };
  }
}catch(e){}

function ensureFxStyle(){
  if(document.getElementById('tl-fx-style'))return;
  const st=document.createElement('style');
  st.id='tl-fx-style';
  st.textContent=`
    @keyframes tlPop{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}18%{transform:translate(-50%,-50%) scale(1.18);opacity:1}80%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-62%) scale(1.1);opacity:0}}
    @keyframes tlShake{0%,100%{transform:translate(0)}20%{transform:translate(-6px,2px)}40%{transform:translate(6px,-2px)}60%{transform:translate(-4px,1px)}80%{transform:translate(4px,-1px)}}
    @keyframes tlPassGlow{0%,100%{box-shadow:0 0 8px rgba(239,68,68,.55)}50%{box-shadow:0 0 20px rgba(239,68,68,.95),0 0 6px rgba(251,146,60,.8)}}
    #tl-fx{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:9999;pointer-events:none;font-weight:900;font-size:clamp(22px,5vw,38px);text-align:center;padding:12px 24px;border-radius:14px;background:rgba(15,23,42,.88);border:2px solid #f59e0b;color:#fde047;text-shadow:0 0 14px rgba(250,204,21,.9);box-shadow:0 0 28px rgba(245,158,11,.6);animation:tlPop 1.6s ease forwards}
    #tl-fx.fire{border-color:#ef4444;color:#fca5a5;box-shadow:0 0 30px rgba(239,68,68,.75)}
    #tl-fx.royal{border-color:#38bdf8;color:#e0f2fe;box-shadow:0 0 34px rgba(56,189,248,.85)}
    .tl-shake{animation:tlShake .38s ease}
    .tl-pass-glow{border-color:#ef4444 !important;background:#dc2626 !important;color:#fff !important;font-weight:700;animation:tlPassGlow 1.1s ease-in-out infinite}
    .tl-fly{position:fixed;z-index:9998;pointer-events:none;margin:0;transition:transform .42s cubic-bezier(.22,1,.36,1),opacity .42s ease;box-shadow:0 8px 18px rgba(0,0,0,.35)}
    .tl-seat-box{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:92px}
    .tl-seat-btn{padding:4px 8px;font-size:12px;border-radius:8px;cursor:pointer}
    .tl-ready-tag{font-size:11px;font-weight:700;padding:2px 6px;border-radius:999px;background:rgba(34,197,94,.2);color:#4ade80;border:1px solid rgba(34,197,94,.45)}
    .tl-wait-tag{font-size:11px;padding:2px 6px;border-radius:999px;background:rgba(148,163,184,.18);color:#cbd5e1}
  `;
  document.head.appendChild(st);
}

/* Cộng trừ xu đúng người: chủ phòng tự tính, bạn bè nhận số xu qua mạng */
function pay(p,d){
  if(!d)return;
  if(p==me)return settle(d);
  conns.forEach(o=>{if(o.seat===p)o.c.send({money:d})});
}

function seatName(p){return p===0?(typeof hum!=='undefined'&&hum.slice(1).some(Boolean)||guest?N[0]:'Bạn'):seatState[p].name}

/* Chủ phòng: xếp bạn bè trong phòng online vào ghế, luôn ở trạng thái sẵn sàng */
function roomSeats(){
  if(guest||typeof hum==='undefined')return;
  for(let s=1;s<4;s++){
    const x=seatState[s];
    if(hum[s]){
      clearInterval(x.timer);
      seatState[s]={type:'human',sec:0,timer:null,name:nm[s],ready:true,roundsLeft:0,room:true};
    }else if(x.room){
      seatState[s]={type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0};
    }
  }
}

function checkAllReadyStart(){
  if(!lobbyMode)return;
  const seated=[0,1,2,3].filter(p=>p===0||seatState[p].type==='human'||seatState[p].type==='bot');
  const searching=seatState.some(x=>x.type==='searching');
  if(!searching&&seated.length>=2&&seated.every(p=>seatState[p].ready)){
    bai();
  }
}

// Tìm người chơi cho 1 ghế trống (8-12s không có người thật -> vào tên ngẫu nhiên, chơi 1-2 ván sẽ tự rời)
function findPlayer(seat){
  if(seat<1||seat>3)return;
  clearInterval(seatState[seat].timer);
  seatState[seat]={type:'searching',sec:8+rnd(5),timer:null,name:'Đang tìm...',ready:false,roundsLeft:0};
  startSeek(1);
  seatState[seat].timer=setInterval(()=>{
    seatState[seat].sec--;
    if(seatState[seat].sec<=0){
      clearInterval(seatState[seat].timer);
      if(!seatState.some(x=>x.type==='searching'))stopSeek();
      const rName=randomHumanName();
      const maxRounds=Math.floor(Math.random()*2)+1; // Thua 1 hoặc 2 ván thì rời
      seatState[seat]={type:'bot',sec:0,timer:null,name:rName,ready:false,roundsLeft:maxRounds};
      if(typeof hum!=='undefined')hum[seat]=false;
      lastWinner=-1; // Có người mới vào -> ván tiếp theo tính là ván khởi đầu (3♠ đi trước)
      msg=`${rName} đã vào ghế ${seat+1} (ván tới đánh 3♠ trước)`;
      setTimeout(()=>{
        if(lobbyMode&&seatState[seat].type==='bot'){
          seatState[seat].ready=true;
          drawB();
          checkAllReadyStart();
        }
      },1000);
    }
    drawB();
  },1000);
  drawB();
}

function cancelFind(seat){
  if(seat<1||seat>3)return;
  clearInterval(seatState[seat].timer);
  seatState[seat]={type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0};
  if(!seatState.some(x=>x.type==='searching'))stopSeek();
  drawB();
}

function leaveSeat(seat){
  if(seat<1||seat>3)return;
  if(seatState[seat].ready)return say('Người chơi đã sẵn sàng');
  clearInterval(seatState[seat].timer);
  const oldName=seatState[seat].name;
  seatState[seat]={type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0};
  lastWinner=-1;
  msg=`${oldName} đã rời bàn`;
  drawB();
}

function toggleReady(seat){
  if(seat===0){
    seatState[0].ready=!seatState[0].ready;
    drawB();
    checkAllReadyStart();
    return;
  }
  if(seatState[seat].type==='human'||seatState[seat].type==='bot'){
    seatState[seat].ready=!seatState[seat].ready;
    drawB();
    checkAllReadyStart();
  }
}

function findAllEmpty(){
  [1,2,3].forEach(s=>{if(seatState[s].type==='empty')findPlayer(s)});
}

// Sau khi kết thúc ván: bot hết số ván (1-2 ván) thì rời bàn; bot ở lại tự động sẵn sàng tiếp luôn
function processPostRoundLeaves(){
  let leftNames=[];
  activeSeats.forEach(p=>{
    if(p>0&&seatState[p].type==='bot'){
      if(p!==lastWinner)seatState[p].roundsLeft--;
      if(seatState[p].roundsLeft<=0){
        leftNames.push(seatState[p].name);
        clearInterval(seatState[p].timer);
        seatState[p]={type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0};
      }else{
        seatState[p].ready=true;
      }
    }
  });
  if(leftNames.length){
    lastWinner=-1;
    seatState.forEach(s=>{if(s.type==='me'||s.type==='human')s.ready=false});
    setTimeout(()=>{
      if(done){
        lobbyMode=true;
        msg=`${leftNames.join(', ')} đã rời bàn — hãy tìm người chơi mới!`;
        drawB();
      }
    },2600);
  }
}

function flyCards(p,cards){
  try{
    ensureFxStyle();
    const seatEl=document.querySelector(`[data-seat="${p}"]`);
    const tableEl=document.getElementById('tl-table');
    if(!seatEl||!tableEl||!cards||!cards.length)return;
    const sRect=seatEl.getBoundingClientRect();
    const tRect=tableEl.getBoundingClientRect();
    const sx=sRect.left+sRect.width/2,sy=sRect.top+sRect.height/2;
    const tx=tRect.left+tRect.width/2,ty=tRect.top+tRect.height/2;
    cards.forEach((c,i)=>{
      const el=document.createElement('button');
      el.className=`card ${isRed(c)?'red':''} tl-fly`;
      el.innerHTML=`${R[rk(c)]}<br>${S[c%4]}`;
      const offset=(i-(cards.length-1)/2)*22;
      el.style.left=(sx-22)+'px';
      el.style.top=(sy-30)+'px';
      el.style.transform='scale(.65)';
      el.style.opacity='1';
      document.body.appendChild(el);
      requestAnimationFrame(()=>{
        requestAnimationFrame(()=>{
          el.style.transform=`translate(${tx-sx+offset}px,${ty-sy}px) scale(1)`;
          el.style.opacity='.95';
        });
      });
      setTimeout(()=>{el.style.opacity='0';setTimeout(()=>el.remove(),180)},360);
    });
  }catch(e){}
}

function showFx(text,type='gold',shake=false){
  try{
    ensureFxStyle();
    const old=document.getElementById('tl-fx');
    if(old)old.remove();
    clearTimeout(fxTimer);
    const el=document.createElement('div');
    el.id='tl-fx';
    el.className=type;
    el.innerHTML=text;
    document.body.appendChild(el);
    if(shake){
      const felt=document.getElementById('felt');
      if(felt){felt.classList.remove('tl-shake');void felt.offsetWidth;felt.classList.add('tl-shake')}
    }
    fxTimer=setTimeout(()=>el.remove(),1650);
  }catch(e){}
}

function sortHand(h,mode){
  const base=[...h].sort((a,b)=>a-b);
  if(mode===0)return base;
  if(mode===1){
    const g=R.map((_,r)=>base.filter(c=>rk(c)==r));
    const groups=[],singles=[];
    g.forEach(arr=>{
      if(arr.length>=2)groups.push(...arr);
      else if(arr.length===1)singles.push(arr[0]);
    });
    return [...groups,...singles];
  }
  if(mode===2){
    let pool=[...base];
    const runs=[];
    let found=true;
    while(found){
      found=false;
      const g=R.map((_,r)=>r<12?pool.filter(c=>rk(c)==r):[]);
      let best=[];
      for(let a=0;a<10;a++){
        let seq=[];
        for(let r=a;r<12&&g[r].length>0;r++)seq.push(g[r][0]);
        if(seq.length>=3&&seq.length>best.length)best=seq;
      }
      if(best.length>=3){
        runs.push(...best);
        pool=pool.filter(c=>!best.includes(c));
        found=true;
      }
    }
    return [...runs,...pool];
  }
  return base;
}

function cycleSort(){
  sortMode=(sortMode+1)%3;
  const v=me<0?0:me;
  if(hands&&hands[v])hands[v]=sortHand(hands[v],sortMode);
  drawB();
}

function checkToiTrang(h){
  const g=R.map((_,r)=>h.filter(c=>rk(c)==r).length);
  if(g[12]==4)return 'TỨ QUÝ HEO';
  if(g.slice(0,12).every(x=>x>=1))return 'SẢNH RỒNG (3→A)';
  for(let a=0;a<=7;a++){
    if(g.slice(a,a+5).every(x=>x>=2))return '5 ĐÔI THÔNG';
  }
  const pairs=g.reduce((s,x)=>s+(x>>1),0);
  if(pairs>=6)return '6 ĐÔI';
  const reds=h.filter(isRed).length;
  if(reds>=12||h.length-reds>=12)return 'ĐỒNG MÀU ('+(reds>=12?'ĐỎ':'ĐEN')+')';
  return null;
}

function startLobby(){
  lobbyMode=true;done=true;clearTimeout(timer);
  seatState.forEach(s=>{
    if(s.type==='me'||s.type==='human')s.ready=false;
    if(s.type==='bot')s.ready=true;
  });
  msg='Tìm người chơi ở 3 ghế trống, khi tất cả sẵn sàng bàn sẽ bắt đầu';
  drawB();
}

function bai(){
  if(guest)return;
  roomSeats();
  const ready=[0,1,2,3].filter(p=>p===0||seatState[p].type==='human'||seatState[p].type==='bot');
  if(ready.length<2){
    lobbyMode=true;
    say('Cần ít nhất 2 người để bắt đầu!');
    drawB();
    return;
  }
  if(!ready.every(p=>seatState[p].ready)){
    lobbyMode=true;
    say('Cần tất cả người chơi trên bàn bấm Sẵn sàng!');
    drawB();
    return;
  }
  [1,2,3].forEach(s=>{
    if(seatState[s].type==='searching'){
      clearInterval(seatState[s].timer);
      seatState[s]={type:'empty',sec:0,timer:null,name:'Trống',ready:false,roundsLeft:0};
    }
  });
  activeSeats=ready;
  lobbyMode=false;
  const d=[...Array(52).keys()];
  for(let i=51;i;i--){const j=rnd(i+1);[d[i],d[j]]=[d[j],d[i]]}
  hands=[[],[],[],[]];
  activeSeats.forEach((p,idx)=>{
    hands[p]=d.slice(idx*13,idx*13+13).sort((a,b)=>a-b);
  });
  if(hands[me<0?0:me])hands[me<0?0:me]=sortHand(hands[me<0?0:me],sortMode);

  table=null;owner=-1;passed=[];sel=new Set;done=false;
  playedCount=[0,0,0,0];chopPot=0;chopVictim=-1;hintList=[];

  const startCandidate=activeSeats.includes(lastWinner)?lastWinner:activeSeats.find(p=>hands[p].includes(0));
  const startIdx=startCandidate!=null?activeSeats.indexOf(startCandidate):0;
  for(let k=0;k<activeSeats.length;k++){
    const p=activeSeats[(startIdx+k)%activeSeats.length];
    const reason=checkToiTrang(hands[p]);
    if(reason){
      done=true;dl=0;lastWinner=p;cur=p;
      activeSeats.forEach(i=>pay(i,i==p?230*(activeSeats.length-1):-230));
      const pn=seatName(p);
      msg=`👑 ${pn} TỚI TRẮNG: ${reason}!`;
      drawB();
      showFx(`👑 TỚI TRẮNG!<br><small>${pn} - ${reason}</small>`,'royal',true);
      processPostRoundLeaves();
      return;
    }
  }

  if(activeSeats.includes(lastWinner)){
    first=false;
    cur=lastWinner;
    msg=(seatName(cur))+' thắng ván trước, đi trước';
  }else{
    const has3S=activeSeats.find(p=>hands[p].includes(0));
    if(has3S!=null){
      first=true;
      cur=has3S;
      msg='Ván khởi đầu: Người giữ 3♠ đi trước';
    }else{
      first=false;
      cur=activeSeats[0];
      msg=(seatName(cur))+' đi trước';
    }
  }
  clock();updateHints();drawB();bot();
}

function kind(c){
  c=[...c].sort((a,b)=>a-b);
  const n=c.length,top=c[n-1],r=c.map(rk);
  if(!n)return null;
  if(r.every(x=>x==r[0]))return n<5?{k:['s','p','t','q'][n-1],n,top,c}:null;
  if(rk(top)==12)return null;
  if(n>=3&&r.every((x,i)=>x==r[0]+i))return{k:'r'+n,n,top,c};
  if(n>=6&&n%2==0&&r.every((x,i)=>x==r[0]+(i>>1)))return{k:'d',n,top,c};
  return null;
}

function beats(a,b){
  if(a.k==b.k&&a.n==b.n)return a.top>b.top;
  const d=n=>a.k=='d'&&a.n>=n,two=rk(b.top)==12;
  if(b.k=='s'&&two)return a.k=='q'||d(6);
  if(b.k=='p'&&two)return a.k=='q'||d(8);
  if(b.k=='d'&&b.n==6)return a.k=='q'||d(8);
  if(b.k=='q')return d(8);
  return false;
}

const heo=c=>20+10*(c%4); /* ♠20 ♣30 ♦40 ♥50 */
function chopValue(m){
  if(rk(m.top)==12&&(m.k=='s'||m.k=='p'))return m.c.reduce((s,c)=>s+heo(c),0);
  return m.k=='q'||m.k=='d'?50:0;
}

function isChopPlay(a,b){
  if(!b)return false;
  const bVal=chopValue(b);
  if(!bVal)return false;
  return (a.k=='q'||a.k=='d')&&beats(a,b);
}

function checkThoi(h){
  let penalty=0,tags=[];
  const g=R.map((_,r)=>h.filter(c=>rk(c)==r));
  g[12].forEach(c=>{penalty+=heo(c);tags.push(`heo ${S[c%4]}`)});
  for(let r=0;r<12;r++)if(g[r].length==4){penalty+=50;tags.push(`tứ quý ${R[r]}`)}
  for(let a=0,len;a<12;a+=len+1){
    len=0;while(a+len<12&&g[a+len].length>=2&&g[a+len].length<4)len++;
    if(len>=3){penalty+=50;tags.push(`${len} đôi thông`)}
  }
  return{penalty,tags};
}

function moves(h){
  const out=[],g=R.map((_,r)=>h.filter(c=>rk(c)==r));
  g.forEach(x=>{for(let m=1;m<1<<x.length;m++)out.push(x.filter((_,i)=>m>>i&1))});
  for(let a=0;a<12;a++){
    let run=[],dbl=[];
    for(let r=a;r<12&&g[r].length;r++){
      if(r-a>=2)g[r].forEach(c=>out.push([...run,c]));
      run.push(g[r][0]);
    }
    for(let r=a;r<12&&g[r].length>1;r++){
      dbl.push(g[r][0],g[r][1]);
      if(r-a>=2)out.push([...dbl]);
    }
  }
  return out.map(kind).filter(Boolean);
}

function updateHints(){
  const v=me<0?0:me;
  if(!hands||!hands[v]||done||cur!=v||(typeof watch!=='undefined'&&watch)){hintList=[];return}
  let a=moves(hands[v]).filter(m=>table?beats(m,table):!first||m.c.includes(0));
  if(table){
    a.sort((x,y)=>(x.k=='q'||x.k=='d')-(y.k=='q'||y.k=='d')||x.n-y.n||x.top-y.top);
  }else{
    a.sort((x,y)=>x.c[0]-y.c[0]||y.n-x.n);
  }
  const seen=new Set();
  hintList=a.filter(m=>{
    const key=m.c.join(',');
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  });
}

function triggerRareFx(m,isChop,addVal){
  if(isChop){
    showFx(`🔥 CHẶT!<br><small>+${addVal.toLocaleString()}</small>`,'fire',true);
    return;
  }
  const isTwo=rk(m.top)==12;
  if(m.k=='p'&&isTwo)showFx('⚡ ĐÔI HEO!','gold',true);
  else if(m.k=='t'&&isTwo)showFx('🔥🔥 SÁM HEO!','fire',true);
  else if(m.k=='q'&&isTwo)showFx('👑 TỨ QUÝ HEO!','royal',true);
  else if(m.k=='q')showFx(`💥 TỨ QUÝ ${R[rk(m.top)]}!`,'fire',true);
  else if(m.k=='d'&&m.n>=8)showFx(`👑 ${m.n>>1} ĐÔI THÔNG!`,'royal',true);
  else if(m.k=='d'&&m.n==6)showFx('⚔️ 3 ĐÔI THÔNG!','gold',true);
}

function play(p,m){
  flyCards(p,m.c);

  let chopNote='',isChop=false,addVal=0;
  if(isChopPlay(m,table)){
    isChop=true;
    addVal=chopValue(table);
    chopPot+=addVal;
    chopVictim=owner;
    chopNote=` 🔥 CHẶT! (+${addVal.toLocaleString()})`;
  }else{
    if(chopPot>0&&chopVictim>=0&&owner!=p){
      pay(chopVictim,-chopPot);
      pay(owner,chopPot);
      chopPot=0;chopVictim=-1;
    }
  }

  hands[p]=hands[p].filter(c=>!m.c.includes(c));
  playedCount[p]+=m.c.length;
  table=m;owner=p;first=false;
  const pn=seatName(p);
  msg=pn+' vừa đánh'+chopNote;
  triggerRareFx(m,isChop,addVal);

  if(!hands[p].length){
    done=true;dl=0;lastWinner=p;
    const D=[0,0,0,0];
    let thoiLog=[];
        if(chopPot>0&&chopVictim>=0){
      const vn=seatName(chopVictim);
      D[chopVictim]-=chopPot;
      D[p]+=chopPot;
      thoiLog.push(`${vn} đền chặt −${chopPot.toLocaleString()}`);
    }
    activeSeats.forEach(i=>{
      if(i==p)return;
      const t=checkThoi(hands[i]);
      const pLoss=100+10*hands[i].length+t.penalty;
      const reasons=[`${hands[i].length} lá`,...t.tags];
      if(pLoss>0){
        const iname=seatName(i);
        thoiLog.push(`${iname} thua (${reasons.join(', ')}) −${pLoss.toLocaleString()}`);
        D[i]-=pLoss;
        D[p]+=pLoss;
      }
    });
    activeSeats.forEach(i=>pay(i,D[i]));
    msg=pn+' về nhất!'+(thoiLog.length?' | '+thoiLog.join(' • '):'');
    processPostRoundLeaves();
  }else{
    next();
  }
  updateHints();
}

function next(){
  clock();
  do cur=(cur+1)%4;
  while(!activeSeats.includes(cur)||passed[cur]);
  if(cur==owner){
    const cn=seatName(cur);
    if(chopPot>0&&chopVictim>=0){
      pay(chopVictim,-chopPot);
      pay(owner,chopPot);
      msg=cn+' ăn chặt +'+chopPot.toLocaleString()+' & được đánh tự do';
      chopPot=0;chopVictim=-1;
    }else{
      msg=cn+' được đánh tự do';
    }
    table=null;passed=[];
  }
}

function skip(){
  passed[cur]=true;
  msg=(seatName(cur))+' bỏ lượt';
  next();
  updateHints();
}

/* Điểm "xấu" của bài còn lại: càng ít bộ rời càng tốt, heo và hàng được coi là quân mạnh */
function handCost(h){
  let g=R.map((_,r)=>h.filter(c=>rk(c)==r).length),cost=0;
  for(let r=0;r<12;r++)if(g[r]==4){g[r]=0;cost-=4}
  cost-=g[12]*3;g[12]=0;
  for(;;){
    let best=null;
    for(let a=0;a<10;a++){let n=0;while(a+n<12&&g[a+n])n++;if(n>=3&&(!best||n>best[1]))best=[a,n]}
    if(!best)break;
    for(let r=best[0];r<best[0]+best[1];r++)g[r]--;
    cost+=10;
  }
  g.forEach((x,r)=>{if(x)cost+=x==1?14-r*.6:11-r*.4});
  return cost;
}
function chooseMove(p){
  const h=hands[p];
  const a=moves(h).filter(m=>table?beats(m,table):!first||m.c.includes(0));
  const others=activeSeats.filter(i=>i!==p);
  const danger=Math.min(...others.map(i=>hands[i].length)); /* chỉ đếm số lá, không nhìn bài */
  const nextP=[1,2,3].map(k=>(p+k)%4).find(i=>activeSeats.includes(i)&&!passed[i]);
  let best=null,bs=1e9;
  for(const m of a){
    const rest=h.filter(c=>!m.c.includes(c));
    if(!rest.length)return m;
    let v=handCost(rest)+rk(m.top)*.5-m.n*1.5;
    if(table&&(rk(table.top)==12||table.k=='q'||table.k=='d')&&(m.k=='q'||m.k=='d'))v-=40; /* chặt ngay */
    if(danger<=3)v-=rk(m.top)*1.6+(m.n>1?6:0);
    if(!table&&nextP!=null&&hands[nextP].length==1&&m.n==1)v+=30-rk(m.top)*2;
    if(v<bs){bs=v;best=m}
  }
  if(table&&best&&danger>4&&h.length>5&&bs>handCost(h)+6)return null; /* giữ bài */
  return best;
}

function bot(){
  clearTimeout(timer);
  if(done||lobbyMode||!activeSeats.includes(cur)||hum[cur])return;
  timer=setTimeout(()=>{
    const m=chooseMove(cur);
    m?play(cur,m):skip();
    drawB();bot();
  },1500);
}

function pick(c){sel.has(c)?sel.delete(c):sel.add(c);drawB()}

function act(p,c){
  const m=c.every(x=>hands[p].includes(x))&&kind(c);
  if(done||cur!=p)return'Chưa tới lượt';
  if(!m)return'Bộ bài chưa hợp lệ';
  if(first&&!m.c.includes(0))return'Nước đầu phải có 3♠';
  if(table&&!beats(m,table))return'Không chặn được';
  if(p==0)sel.clear();
  play(p,m);drawB();bot();
}

function go(){
  const c=[...sel];
  if(guest)return guest.send({t:'play',c});
  const e=act(0,c);if(e)say(e);
}

function pass(){
  sel.clear();
  if(guest)return guest.send({t:'pass'});
  skip();drawB();bot();
}

const card=(c,isMe,hintSet)=>`<button class="card ${isRed(c)?'red':''} ${isMe&&sel.has(c)?'sel':''} ${isMe&&hintSet&&hintSet.has(c)?'hint':''}" style="${isMe&&hintSet&&hintSet.has(c)&&!sel.has(c)?'outline:2px solid #f59e0b;':''}" ${isMe?`onclick="pick(${c})"`:''}>${R[rk(c)]}<br>${S[c%4]}</button>`;

function renderOppSeat(p){
  const st=seatState[p];
  if(lobbyMode||!activeSeats.includes(p)){
    if(st.type==='empty'){
      return `<div class="tl-seat-box" data-seat="${p}">
        <div style="opacity:.6;font-size:12px">Ghế ${p+1} trống</div>
        <button class="tl-seat-btn" onclick="findPlayer(${p})" ${guest?'hidden':''}>🔍 Tìm người</button>
      </div>`;
    }
    if(st.type==='searching'){
      return `<div class="tl-seat-box" data-seat="${p}">
        <div style="color:#f59e0b;font-size:12px;font-weight:700">Đang tìm... ${st.sec}s</div>
        <button class="tl-seat-btn" onclick="cancelFind(${p})" ${guest?'hidden':''}>Hủy</button>
      </div>`;
    }
    return `<div class="tl-seat-box" data-seat="${p}">
      ${av(A(p),seatName(p),false,'')}
      <span class="${st.ready?'tl-ready-tag':'tl-wait-tag'}">${st.ready?'✓ Sẵn sàng':'Chưa sẵn sàng'}</span>
      ${!st.ready&&!guest?`<button class="tl-seat-btn" onclick="leaveSeat(${p})">Rời đi</button>`:''}
    </div>`;
  }
  return `<div data-seat="${p}">${av(A(p),seatName(p),cur==p&&!done,'🎴 '+hands[p].length+(passed[p]?' (bỏ)':''))}</div>`;
}

function drawB(){
  if(tab!=1)return;
  ensureFxStyle();
  if(lobbyMode)roomSeats();
  const v=me<0?0:me;
  const seated=[0,1,2,3].filter(p=>p===0||seatState[p].type==='human'||seatState[p].type==='bot');
  const readyCount=seated.filter(p=>seatState[p].ready).length;
  const hasHint=!done&&!lobbyMode&&cur==v&&hintList.length>0;
  const mustPass=!done&&!lobbyMode&&cur==v&&!!table&&hintList.length===0;
  const firstHintSet=hasHint&&table?new Set(hintList[0].c):null;

  $('#app').innerHTML=`<div id="felt">
    <div class="vs">${[1,2,3].map(k=>(v+k)%4).map(renderOppSeat).join('')}</div>
    <p>${msg||''}</p>
    <div id="tl-table" class="cards" style="margin:20px 0;min-height:60px">${!lobbyMode&&table?table.c.map(c=>card(c)).join(''):''}</div>
    <p>${lobbyMode?`Sẵn sàng: ${readyCount}/${seated.length} người`:done?'':cur!=me?'Đợi '+(seatName(cur))+'…':mustPass?'Không có bài chặn — hãy bỏ lượt':hasHint&&table?'Đến lượt bạn (có '+hintList.length+' cách chặn)':'Đến lượt bạn'}</p>
    <div class="cards">${lobbyMode?'':watch?'👀 Bạn đang xem':(hands[v]||[]).map(c=>card(c,1,firstHintSet)).join('')}</div>
    <div class="vs">
      <div class="tl-seat-box" data-seat="${v}">
        ${av(A(v),watch?N[0]:'Bạn',!lobbyMode&&cur==v&&!done,'')}
        ${lobbyMode?`<span class="${seatState[v].ready?'tl-ready-tag':'tl-wait-tag'}">${seatState[v].ready?'✓ Sẵn sàng':'Chưa sẵn sàng'}</span>`:''}
      </div>
    </div>
  </div>
  <div class="row" ${watch||guest&&lobbyMode?'hidden':''}>
    ${lobbyMode?`
      <button class="${seatState[0].ready?'':'on'}" onclick="toggleReady(0)">${seatState[0].ready?'Hủy sẵn sàng':'Sẵn sàng'}</button>
      <button onclick="findAllEmpty()">Tìm tất cả ghế trống</button>
    `:`
      <button class="on" onclick="go()" ${cur!=me||done||mustPass?'disabled':''}>Đánh bài</button>
      <button onclick="cycleSort()" ${!hands||!hands[v]||!hands[v].length?'disabled':''}>${SORT_LABELS[sortMode]}</button>
      <button class="${mustPass?'tl-pass-glow':''}" onclick="pass()" ${cur!=me||done||!table?'disabled':''}>Bỏ lượt</button>
      <button onclick="askLeave(startLobby)" ${guest?'hidden':''}>Sảnh</button>
    `}
  </div>`;
  sync();
}
