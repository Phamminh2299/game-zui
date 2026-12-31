/* Tien ich PWA + kenh the gioi */
let installPrompt=null, worldLastId='', worldBusy=false, worldLastFree=+(localStorage.getItem('worldChatAt')||0);
const WORLD_COST=5000, WORLD_WAIT=5*60*1000;
const BAD_WORDS=['địt','dit me','đụ','du me','đéo','deo','lồn','lon','cặc','cac','buồi','buoi','đĩ','con đĩ','ngu lồn','đkm','dcm','vcl','fuck','shit','bitch'];
function filterWorldText(v){
 let t=String(v||'').replace(/[\u200b-\u200f]/g,'').replace(/\s+/g,' ').trim().slice(0,50);
 for(const w of BAD_WORDS){const esc=w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');t=t.replace(new RegExp(esc,'gi'),'***')}
 return t;
}
function worldUrl(){return CLOUD.replace(/\/+$/,'')+'/worldchat/messages.json'}
function worldUi(){
 if(document.getElementById('worldFab'))return;
 const fab=document.createElement('button');fab.id='worldFab';fab.type='button';fab.innerHTML='💬';fab.title='Kênh thế giới';
 const panel=document.createElement('section');panel.id='worldPanel';panel.hidden=true;
 panel.innerHTML=`<div class="wc-head"><b>🌍 Kênh thế giới</b><button id="wcClose">✕</button></div><div id="wcInfo">Mỗi 5 phút chat miễn phí hoặc trả 5.000 vàng để chat ngay.</div><div id="wcFeed"></div><div class="wc-send"><input id="wcInput" maxlength="50" placeholder="Chat thế giới (50 ký tự)"><button id="wcSend" class="on">Gửi</button></div>`;
 document.body.append(fab,panel);
 fab.addEventListener('click',()=>{panel.hidden=!panel.hidden;if(!panel.hidden)document.getElementById('wcInput').focus()});
 panel.querySelector('#wcClose').onclick=()=>panel.hidden=true;
 panel.querySelector('#wcSend').onclick=sendWorldChat;
 panel.querySelector('#wcInput').addEventListener('keydown',e=>{if(e.key==='Enter')sendWorldChat()});
 let drag=null;
 fab.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,l:fab.offsetLeft,t:fab.offsetTop,moved:false};fab.setPointerCapture(e.pointerId)});
 fab.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;fab.style.left=Math.max(4,Math.min(innerWidth-58,drag.l+dx))+'px';fab.style.top=Math.max(4,Math.min(innerHeight-58,drag.t+dy))+'px';fab.style.right='auto';fab.style.bottom='auto'});
 fab.addEventListener('pointerup',()=>{if(drag&&drag.moved){fab.dataset.dragged='1';setTimeout(()=>delete fab.dataset.dragged,250)}drag=null});
 fab.addEventListener('click',e=>{if(fab.dataset.dragged)e.stopImmediatePropagation()},true);
 pollWorldChat();setInterval(pollWorldChat,4000);
}
async function pollWorldChat(){
 if(!CLOUD||document.hidden)return;
 try{
  const r=await fetch(worldUrl()+'?orderBy="$key"&limitToLast=30',{cache:'no-store'});
  if(!r.ok){worldError('Không tải được chat: HTTP '+r.status);return}
  const data=await r.json();if(!data){const feed=document.getElementById('wcFeed');if(feed)feed.textContent='';return}
  window.worldChatReadError='';
  const rows=Object.entries(data).sort((a,b)=>(a[1].ts||0)-(b[1].ts||0));
  const feed=document.getElementById('wcFeed');if(!feed)return;
  feed.innerHTML=rows.map(([id,m])=>`<div class="wc-msg"><b>${escWorld(m.n||'Người chơi')}:</b> ${escWorld(m.text||'')}</div>`).join('');
  if(rows.length){const newest=rows[rows.length-1];if(worldLastId&&worldLastId!==newest[0]){const m=newest[1];showWorldTicker(m.n,m.text)}worldLastId=newest[0]}
  feed.scrollTop=feed.scrollHeight;
 }catch(e){worldError('Không kết nối được máy chủ chat')}
}
function worldError(t){const f=document.getElementById('wcFeed');if(f)f.textContent='⚠ '+t}
function escWorld(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showWorldTicker(n,t){
 let el=document.getElementById('worldTicker');if(!el){el=document.createElement('div');el.id='worldTicker';document.body.append(el)}
 el.textContent='🌍 '+n+': '+t;el.classList.remove('run');void el.offsetWidth;el.classList.add('run');
}
async function sendWorldChat(){
 if(worldBusy)return;
 if(!CLOUD)return say('Kênh thế giới chưa được cấu hình');
 const input=document.getElementById('wcInput'),text=filterWorldText(input.value);
 if(!text)return say('Hãy nhập nội dung chat');
 const elapsed=Date.now()-worldLastFree,freeReady=elapsed>=WORLD_WAIT;
 const paid=!freeReady;
 if(paid&&money<WORLD_COST)return say('Bạn cần chờ '+Math.ceil((WORLD_WAIT-elapsed)/60000)+' phút hoặc có 5.000 vàng để chat ngay');
 if(paid&&!confirm('Gửi tin nhắn ngay và trừ 5.000 vàng?'))return;
 worldBusy=true;document.getElementById('wcSend').disabled=true;
 try{
  if(paid){money=Math.max(0,money-WORLD_COST);wallet()}
  const body={n:clean(lbName()).slice(0,12)||'Người chơi',text,ts:Date.now()};
  const r=await fetch(worldUrl(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok){let detail='HTTP '+r.status;try{detail+=' '+(await r.text()).slice(0,180)}catch(e){}throw new Error(detail)}
  if(!paid){worldLastFree=Date.now();localStorage.setItem('worldChatAt',String(worldLastFree))}
  input.value='';await pollWorldChat();
 }catch(e){if(paid){money+=WORLD_COST;wallet()}say('Không gửi được chat: '+String(e.message||e).slice(0,130)+' · đã hoàn vàng nếu có')}
 finally{worldBusy=false;document.getElementById('wcSend').disabled=false}
}
function ensureInstallButton(){
 let b=document.getElementById('installFab');
 if(!b){
  b=document.createElement('button');b.id='installFab';b.className='install-fab';b.hidden=true;b.textContent='⬇ Cài đặt';
  b.addEventListener('click',async()=>{
   if(!installPrompt){say('Nếu Chrome chưa hiện nút cài đặt: mở menu ⋮ và chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính.');return}
   const promptEvent=installPrompt;installPrompt=null;
   try{await promptEvent.prompt();await promptEvent.userChoice}catch(e){say('Chrome chưa cho phép cài đặt ứng dụng')}
   b.hidden=true;
  });
  document.body.append(b);
 }
 return b;
}
function setupInstall(){
 const b=ensureInstallButton();
 if(installPrompt)b.hidden=false;
}
addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();
 installPrompt=e;
 const b=ensureInstallButton();
 b.hidden=false;
});
addEventListener('appinstalled',()=>{
 installPrompt=null;
 const b=document.getElementById('installFab');
 if(b)b.hidden=true;
 if(typeof say==='function')say('Đã cài Sân Chơi Vui');
});

addEventListener('DOMContentLoaded',()=>{worldUi();setupInstall()});

/* Man hinh mo: dung dung anh cua chu game, cham de vao hoac tu dong vao sau 2.4 giay */
function closeGameSplash(){
 const splash=document.getElementById('gameSplash');
 if(!splash||splash.classList.contains('hide'))return;
 splash.classList.add('hide');
 setTimeout(()=>splash.remove(),550);
}
addEventListener('load',()=>{
 const splash=document.getElementById('gameSplash');
 if(!splash)return;
 splash.addEventListener('click',closeGameSplash,{once:true});
 splash.addEventListener('touchend',closeGameSplash,{once:true,passive:true});
 setTimeout(closeGameSplash,2400);
 setTimeout(closeGameSplash,6000);
});
