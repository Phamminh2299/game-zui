/* BÀN CỜ CHUNG (cờ vua) */
let Q,qt,qs=-1,qo,ep=-1,qm=[],lm=[];
const rule=()=>CHESS;
function raw(i){const R=rule(),{w,h}=R,s=+Q[i][0],x=i%w,y=i/w|0,out=[];
const at=(a,b)=>a>=0&&a<w&&b>=0&&b<h?Q[b*w+a]:null;
const add=(a,b)=>{const q=at(a,b);if(q===''||q&&q[0]!=s)out.push(b*w+a)};
const slide=(a,b)=>{let c=x+a,d=y+b;while(at(c,d)===''){add(c,d);c+=a;d+=b}add(c,d)};
R.raw(Q[i][1],s,x,y,add,slide,at);return out}
function inCheck(s){const k=Q.indexOf(s+'K');if(Q.some((p,j)=>p&&p[0]!=s&&raw(j).includes(k)))return true;
return false}
function safe(a,b){const p=Q[a],q=Q[b];Q[b]=p;Q[a]='';const ok=!inCheck(+p[0]);Q[a]=p;Q[b]=q;return ok}
function legal(a){const s=+Q[a][0],l=raw(a).filter(b=>safe(a,b));
if(tab==4&&Q[a][1]=='K'&&a==(s?4:60)&&!qm.includes(a)&&!inCheck(s))for(const[r,d]of[[a+3,1],[a-4,-1]])if(Q[r]==s+'R'&&!qm.includes(r)&&!Q[a+d]&&!Q[a+2*d]&&(d>0||!Q[a-3])&&safe(a,a+d)&&safe(a,a+2*d))l.push(a+2*d);
return l}
const all=s=>Q.flatMap((p,a)=>p&&p[0]==s?legal(a).map(b=>[a,b]):[]);
function co(){newNames();Q=rule().init();qt=0;qs=-1;qo='';ep=-1;qm=[];lm=[];dl=0;drawQ()}
function qend(win,text){qo=text;dl=0;if(win<0)result('HÒA!');if(win>=0)settle(win?-500:500)}
function qmove(a,b){const p=Q[a];lm[qt]=[a,b];if(p[1]=='P'&&tab==4){if(b==ep)Q[b+(qt?-8:8)]='';ep=Math.abs(a-b)==16?(a+b)/2:-1}else ep=-1;
if(tab==4&&p[1]=='K'&&Math.abs(a-b)==2){const r=b>a?a+3:a-4;Q[(a+b)/2]=Q[r];Q[r]=''}
Q[b]=tab==4&&p[1]=='P'&&(b<8||b>55)?p[0]+'Q':p;Q[a]='';qm.push(a,b);qt=1-qt;qs=-1;hum[1]?dl=0:clock();
if(!all(qt).length){const mate=inCheck(qt);qend(mate?1-qt:-1,mate?N[1-qt]+' thắng (chiếu bí)':'Hòa!')}else if(Q.filter(x=>x).every(x=>x[1]=='K'))qend(-1,'Hòa!');
drawQ();if(!qo&&qt&&!hum[1])timer=setTimeout(qbot,900)}
/* Máy tính trước 3 nước + đổi quân (alpha-beta) */
const pv=p=>p[1]=='K'?1000:rule().val[p[1]];
function qscore(s){let v=0;for(let i=0;i<Q.length;i++){const p=Q[i];if(!p)continue;const w=rule().w,x=i%w,y=i/w|0;
  let e=pv(p);if(p[1]!='K')e+=.04*(4-Math.abs(x-(w-1)/2))+.02*(4-Math.abs(y-(rule().h-1)/2));
  if(p[1]=='P'&&tab==4)e+=.05*(+p[0]?y:7-y);v+=+p[0]==s?e:-e}return v}
function qlist(s,capOnly){const l=[];for(let a=0;a<Q.length;a++)if(Q[a]&&+Q[a][0]==s)for(const b of raw(a))if(!capOnly||Q[b])l.push([a,b,Q[b]?pv(Q[b])*10-pv(Q[a]):0]);return l.sort((x,y)=>y[2]-x[2])}
function qsearch(s,d,al,be){
  const quiet=d<=0;
  if(quiet){const v=qscore(s);if(v>=be||d<=-3)return v;al=Math.max(al,v)}
  for(const[a,b]of qlist(s,quiet)){
    const p=Q[a],q=Q[b];if(q&&q[1]=='K')return 900+d;
    Q[b]=tab==4&&p[1]=='P'&&(b<8||b>55)?p[0]+'Q':p;Q[a]='';
    const v=-qsearch(1-s,d-1,-be,-al);Q[a]=p;Q[b]=q;
    if(v>al){al=v;if(al>=be)break}
  }
  return al}
function qbot(){let best=-1e9,m;const e=ep;ep=-1;const root=(ep=e,all(1));ep=-1;
  root.sort((x,y)=>(Q[y[1]]?pv(Q[y[1]]):0)-(Q[x[1]]?pv(Q[x[1]]):0));
  for(const[a,b]of root){const p=Q[a],q=Q[b];Q[b]=tab==4&&p[1]=='P'&&b>55?'1Q':p;Q[a]='';
    let v=-qsearch(0,2,-1e9,-best+.2)+Math.random()*.1;
    if(inCheck(0)&&!all(0).length)v=2000;
    if(tab==4&&p[1]=='K'&&Math.abs(a-b)==2)v+=.6;
    if(lm[1]&&lm[1][0]==b&&lm[1][1]==a)v-=.3;
    Q[a]=p;Q[b]=q;if(v>best){best=v;m=[a,b]}}
  ep=e;qmove(...m)}
function qtimeout(){qend(1-qt,'Hết giờ! '+N[1-qt]+' thắng');drawQ()}
function qtap(i){const s=guest?1:0;if(watch||qo||qt!=s)return;if(qs>=0&&legal(qs).includes(i)){if(guest){guest.send({t:'mv',a:qs,b:i});qs=-1}else return qmove(qs,i)}else qs=Q[i]&&Q[i][0]==s?i:-1;drawQ()}
function drawQ(){if(tab!=4)return;const R=rule(),go=qs>=0&&Q[qs]?legal(qs):[],ids=[...Q.keys()],chk=inCheck(qt)?Q.indexOf(qt+'K'):-1;if(me==1)ids.reverse();
const who=s=>av(A(s),me==s?'Bạn':N[s],!qo&&qt==s,['Trắng','Đen'][s]);
$('#app').innerHTML=`<div class="vs">${who(0)}<p>${qo||(chk>=0?'Chiếu tướng!':'Cược 500 xu')}</p>${who(1)}</div><div id="bc" class="board" style="grid-template-columns:repeat(${R.w},1fr)">${ids.map(i=>`<button class="${tab==4&&(i%8+(i>>3))%2?'dk':''} ${Q[i]?'p'+Q[i][0]:''} ${i==qs?'sel':''} ${go.includes(i)?'go':''} ${[0,1].map(s=>lm[s]&&lm[s].includes(i)?'l'+s:'').join(' ')} ${i==chk?'chk':''}" onclick="qtap(${i})">${Q[i]?'<span>'+R.glyph(Q[i])+'</span>':''}</button>`).join('')}</div><div class="row" ${guest?'hidden':''}><button onclick="clearTimeout(timer);co()">Ván mới</button></div>`;sync()}
