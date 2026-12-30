const COIN_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-3px"><circle cx="12" cy="12" r="10" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><circle cx="12" cy="12" r="7" fill="#fde047"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">$</text></svg>';

const $=s=>document.querySelector(s),rnd=n=>Math.random()*n|0;
let tab=0,timer,dl=0,money=10000,tt;
let T=20000;
let N=[];

let botGamesLeft=[0,0,0,0], botReady=[true,true,true,true];
const BOT_NAMES=['Minh Anh','Tuấn Kiệt','Bảo Ngọc','Hải Đăng','Thu Hà','Quốc Huy','Lan Chi','Đức Mạnh','Phương Linh','Gia Bảo','Ngọc Trâm','Văn Hùng','Khánh Vy','Thanh Tùng','Mỹ Duyên','Anh Khoa'];
function rollBot(i){
  const used=new Set(N.filter((_,idx)=>idx!==i));
  const pool=BOT_NAMES.filter(x=>!used.has(x));
  N[i]=pool.length?pool[rnd(pool.length)]:BOT_NAMES[rnd(BOT_NAMES.length)];
  if(typeof AV!=='undefined'&&typeof AVATARS!=='undefined'){
    const ap=AVATARS.map((_,idx)=>idx).filter(idx=>idx!=myAv);
    AV[i]=ap.length?ap[rnd(ap.length)]:rnd(AVATARS.length);
  }
  botGamesLeft[i]=1+rnd(3); // ở lại 1, 2 hoặc 3 ván
  botReady[i]=true;
}
function checkBotsAfterGame(){
  if(tab==1)return; /* Tiến lên tự quản ghế trong tienlen.js */
  const leftNames=[];
  for(let i=1;i<4;i++){
    if(hum[i])continue;
    if(botGamesLeft[i]>0){
      botGamesLeft[i]--;
      if(botGamesLeft[i]===0){
        const oldName=N[i];
        rollBot(i);
        if(oldName)leftNames.push(oldName);
      }else{
        botReady[i]=true; // bot ở lại tự sẵn sàng luôn
      }
    }else{
      rollBot(i);
    }
  }
  if(leftNames.length&&typeof say==='function'){
    say(leftNames.join(', ')+' đã rời bàn');
  }
}

function newNames(){
  const old0=N[0];
  N[0]=code?myName():'Bạn';
  for(let i=1;i<4;i++){
    if(hum[i]&&nm[i]){
      N[i]=nm[i];
      botReady[i]=true;
    }else if(!N[i]||N[i]==='Bạn'||botGamesLeft[i]<=0){
      rollBot(i);
    }else{
      botReady[i]=true;
    }
  }
}
try{const v=localStorage.getItem('xu');if(v!==null)money=+v}catch(e){}
function wallet(){$('#wallet').innerHTML=COIN_SVG+' '+money.toLocaleString('vi-VN');try{localStorage.setItem('xu',money)}catch(e){}}
function settle(d){const old=money;money=Math.max(0,money+d);const real=money-old;let t=(real<0?'Thua ':'Thắng +')+real.toLocaleString('vi-VN')+' xu';if(real>0&&typeof recordLeaderboardWin==='function')recordLeaderboardWin(tab,real);if(!money){money=5000;t+=' · tặng lại 5.000'}wallet();result(real>0?'🏆 BẠN THẮNG':real<0?'😢 BẠN THUA':'KẾT THÚC',t)}
function result(h,t=''){$('#res').innerHTML=`<b>${h}</b><span>${t}</span><button class="on big" onclick="again()">Tiếp tục</button>`}
const clock=()=>{dl=Date.now()+T},frac=()=>dl?Math.max(0,(dl-Date.now())/T):1;
const av=(e,n,on,sub='')=>`<div class="pl"><div class="av ${on?'act':''}" style="--p:${frac()}"><b>${e}</b></div><span>${n}</span><span>${sub}</span></div>`;
setInterval(()=>{if(!dl)return;document.querySelectorAll('.act').forEach(e=>e.style.setProperty('--p',frac()));if(Date.now()>=dl)timeout()},100);
function timeout(){dl=0;if(guest)return;if(tab==0){over='Hết giờ! '+(turn=='X'?'O':'X')+' thắng';if(vsBot||code)settle(turn=='X'?-500:500);drawC()}else if(tab==1){if(!hum[cur])return;sel.clear();if(table)skip();else play(cur,kind([Math.min(...hands[cur])]));drawB();bot()}else if(tab==2){left--;pickG=-1;left?clock():endK();drawK()}else if(tab==4)qtimeout()}
function endK(){if(guest)return;dl=0;settle(pt>=1500?500:-300)}
const names=['Cờ caro','Tiến lên','Kim cương','Đập chuột','Cờ vua','Đào vàng','Chém hoa quả','Bắn bóng'];
