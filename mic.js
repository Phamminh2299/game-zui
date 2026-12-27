/* NHÂN VẬT + MIC + LOA */
const SVG_MIC_ON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></svg>';
const SVG_MIC_OFF='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/><line x1="3" y1="3" x2="21" y2="21" stroke="#f87171" stroke-width="2.4"/></svg>';
const SVG_SPK_ON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>';
const SVG_SPK_OFF='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="3" y1="3" x2="21" y2="21" stroke="#f87171" stroke-width="2.4"/></svg>';

let AV=[],myAv=0,myNameSaved='',myCustomAv='';
try{myAv=+localStorage.getItem('av')||0}catch(e){}
try{myNameSaved=localStorage.getItem('ten')||''}catch(e){}
try{myCustomAv=localStorage.getItem('avCustom')||''}catch(e){}
if(!myNameSaved){
  myNameSaved='User'+String(1000+(Math.random()*9000|0));
  try{localStorage.setItem('ten',myNameSaved)}catch(e){}
}
AV[0]=myAv;
const face=v=>{
  if(!v)return '';
  if(String(v).startsWith('data:image/'))return `<img src="${v}" alt="">`;
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(v)?`<img src="${v}" alt="">`:v;
};
const getMyAvSrc=()=>myCustomAv||AVATARS[myAv]||AVATARS[0];
/* Ảnh thật của người chơi trong phòng: theo ghế và theo tên */
let SEATPIC={},NAMEPIC={};
const okPic=v=>typeof v==='string'&&v.length<80000&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(v)?v:'';
const A=s=>{
  if(SEATPIC[s])return face(SEATPIC[s]);
  if(s===0&&!guest&&myCustomAv)return face(myCustomAv);
  if(s===me&&guest&&myCustomAv)return face(myCustomAv);
  return face(AVATARS[AV[s]]||AVATARS[(myAv+s*2+1)%6]);
};

function renderTopAv(){
  const b=$('#avbtn');
  if(b)b.innerHTML=face(getMyAvSrc());
}
function renderTopName(){
  const t=$('#userNameTitle');
  if(t)t.textContent=(typeof clean==='function'?clean(myNameSaved):myNameSaved).slice(0,12)||'User';
}
function renderAudioBtns(){
  const mb=$('#micb'),sb=$('#spkb');
  if(mb){
    mb.innerHTML=stream?SVG_MIC_ON:SVG_MIC_OFF;
    mb.className='ic-btn'+(stream?' on':'');
    mb.title=stream?'Mic đang bật':'Mic đang tắt';
  }
  if(sb){
    sb.innerHTML=muted?SVG_SPK_OFF:SVG_SPK_ON;
    sb.className='ic-btn'+(muted?'':' on');
    sb.title=muted?'Loa đang tắt':'Loa đang mở';
  }
}

let tempAv=myAv,tempCustomAv=myCustomAv;
function openProfile(){
  tempAv=myAv;
  tempCustomAv=myCustomAv;
  const inp=$('#pmName');
  if(inp)inp.value=(typeof clean==='function'?clean($('#nm').value||myNameSaved):($('#nm').value||myNameSaved)).slice(0,12);
  const pv=$('#pmAvPreview');
  if(pv)pv.innerHTML=face(tempCustomAv||AVATARS[tempAv]||AVATARS[0]);
  renderPmAvs();
  const gb=$('#pmGoldBoard');if(gb&&typeof renderGoldBoard==='function')gb.innerHTML=renderGoldBoard();
  const m=$('#profileModal');
  if(m)m.hidden=false;
}
function closeProfile(){
  const m=$('#profileModal');
  if(m)m.hidden=true;
}
function renderPmAvs(){
  const box=$('#pmAvs');
  if(!box)return;
  box.innerHTML=AVATARS.map((v,i)=>`<button class="pick ${!tempCustomAv&&i==tempAv?'on':''}" onclick="tempAv=${i};tempCustomAv='';const pv=$('#pmAvPreview');if(pv)pv.innerHTML=face(AVATARS[${i}]);renderPmAvs()">${face(v)}</button>`).join('');
}
function handleAvUpload(inp){
  const f=inp&&inp.files&&inp.files[0];
  if(!f)return;
  const r=new FileReader();
  r.onload=e=>{
    const img=new Image();
    img.onload=()=>{
      const sz=128;
      const cv=document.createElement('canvas');
      cv.width=sz;cv.height=sz;
      const ctx=cv.getContext('2d');
      const s=Math.min(img.width,img.height);
      const sx=(img.width-s)/2,sy=(img.height-s)/2;
      ctx.drawImage(img,sx,sy,s,s,0,0,sz,sz);
      let data=cv.toDataURL('image/jpeg',0.78);
      if(data.length>45000)data=cv.toDataURL('image/jpeg',0.55);
      tempCustomAv=data;
      const pv=$('#pmAvPreview');
      if(pv)pv.innerHTML=`<img src="${data}" alt="">`;
      renderPmAvs();
      if(typeof say==='function')say('Đã cắt & nén ảnh đại diện');
    };
    img.src=e.target.result;
  };
  r.readAsDataURL(f);
}
function saveProfile(){
  const inp=$('#pmName');
  const raw=(inp?inp.value:'').trim().slice(0,12);
  const nameVal=(typeof clean==='function'?clean(raw):raw)||myNameSaved||'User';
  myNameSaved=nameVal;
  myCustomAv=tempCustomAv||'';
  if($('#nm'))$('#nm').value=nameVal;
  try{localStorage.setItem('ten',nameVal)}catch(e){}
  try{
    if(myCustomAv)localStorage.setItem('avCustom',myCustomAv);
    else localStorage.removeItem('avCustom');
  }catch(e){}
  setAv(tempAv);
  renderTopAv();
  renderTopName();
  closeProfile();
  if(typeof say==='function')say('Đã lưu hồ sơ ('+nameVal+')');
}
function pickAv(){openProfile()}
function setAv(i){
  myAv=i;
  try{localStorage.setItem('av',i)}catch(e){}
  renderTopAv();
  if($('#avs'))$('#avs').innerHTML='';
  if(guest)sendMe();
  else{AV[0]=i;sharePics();if(started&&tab==1&&typeof drawB==='function')drawB();if(typeof sync==='function')sync()}
}

let stream=null,plist=[],out={},audios={},muted=false,micBusy=false;
function dropCall(id){const c=out[id];delete out[id];if(c)try{c.close()}catch(e){}}
function dropAudio(id){const a=audios[id];if(a){a.pause();a.srcObject=null;a.remove();delete audios[id]}}
function resetVoice(){plist=[];Object.keys(out).forEach(dropCall);Object.keys(audios).forEach(dropAudio)}
/* Bạn bè vào bằng ID phòng: ở đâu cũng nghe. Người ghép online: chỉ nghe khi đang trong ván */
const inGame=()=>started&&[0,1,4,5,6].includes(tab)&&!(tab==1&&lobbyMode);
const voiceConns=()=>conns.filter(o=>!o.matched||inGame());
async function mic(){
  if(micBusy)return;
  if(stream){
    stream.getTracks().forEach(t=>t.stop());
    stream=null;
    Object.keys(out).forEach(dropCall);
  }else{
    micBusy=true;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
    catch(e){say('Không mở được mic. Hãy cho phép mic và mở trang bằng https')}
    micBusy=false;
    if(stream){callAll();if(plist.length<2)say('Mic đã bật, sẽ tự nối khi có người chơi cùng')}
  }
  renderAudioBtns();
}
function callAll(){
  if(!stream||!peer||!peer.open)return;
  plist.forEach(id=>{
    if(id==peer.id)return;
    const old=out[id];
    if(old){
      /* cuộc gọi treo hoặc hỏng thì gọi lại */
      const st=old.peerConnection&&old.peerConnection.connectionState;
      if(st=='connected'||(st!='failed'&&st!='closed'&&Date.now()-old.t<8000))return;
      dropCall(id);
    }
    const c=peer.call(id,stream);
    if(!c)return;
    c.t=Date.now();out[id]=c;
    const gone=()=>{if(out[id]===c)delete out[id]};
    c.on('close',gone);c.on('error',gone);
  });
}
function onCall(c){
  const known=plist.includes(c.peer)||(!guest&&voiceConns().some(o=>o.c.peer==c.peer));
  if(!known)return c.close();
  c.answer();
  c.on('stream',s=>{
    let a=audios[c.peer];
    if(!a){a=audios[c.peer]=document.createElement('audio');a.autoplay=true;a.setAttribute('playsinline','');document.body.appendChild(a)}
    a.srcObject=s;a.muted=muted;
    a.play().catch(()=>say('Chạm màn hình để nghe'));
  });
}
function setList(l){
  plist=l;
  Object.keys(out).forEach(id=>{if(!l.includes(id))dropCall(id)});
  Object.keys(audios).forEach(id=>{if(!l.includes(id))dropAudio(id)});
  callAll();
}
function mute(){
  muted=!muted;
  Object.values(audios).forEach(a=>{a.muted=muted;if(!muted)a.play().catch(()=>{})});
  say(muted?'Đã tắt loa':'Đã mở loa');
  renderAudioBtns();
}
document.addEventListener('pointerdown',()=>Object.values(audios).forEach(a=>a.play().catch(()=>{})));
setInterval(()=>{if(guest||!peer||!peer.open)return;const on=voiceConns(),l=on.length?[peer.id,...on.map(o=>o.c.peer)]:[];conns.forEach(o=>o.c.send({peers:on.includes(o)?l:[]}));setList(l)},1000);
/* TỰ THU NHỎ CHO VỪA MÀN HÌNH */
let fitting=0;
function fit(){if(fitting)return;fitting=1;requestAnimationFrame(()=>{fitting=0;const w=$('#wrap');w.style.zoom=1;const r=(innerHeight-w.getBoundingClientRect().top-scrollY-8)/w.offsetHeight;w.style.zoom=r<1?Math.max(r,.55):1})}
if(window.MutationObserver){new MutationObserver(fit).observe($('#app'),{childList:true,subtree:true});addEventListener('resize',fit);$('#menu').addEventListener('click',fit)}
renderTopAv();
renderTopName();
renderAudioBtns();
