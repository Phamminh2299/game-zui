/* BÀN CỜ CHUNG (cờ vua + cờ tướng) */
let Q,qt,qs=-1,qo,ep=-1,qm=[],lm=[];
const rule=()=>tab==5?XIANGQI:CHESS;
function raw(i){const R=rule(),{w,h}=R,s=+Q[i][0],x=i%w,y=i/w|0,out=[];
const at=(a,b)=>a>=0&&a<w&&b>=0&&b<h?Q[b*w+a]:null;
const add=(a,b)=>{const q=at(a,b);if(q===''||q&&q[0]!=s)out.push(b*w+a)};
const slide=(a,b)=>{let c=x+a,d=y+b;while(at(c,d)===''){add(c,d);c+=a;d+=b}add(c,d)};
R.raw(Q[i][1],s,x,y,add,slide,at);return out}
function inCheck(s){const k=Q.indexOf(s+'K');if(Q.some((p,j)=>p&&p[0]!=s&&raw(j).includes(k)))return true;
if(tab!=5)return false;const o=Q.indexOf(1-s+'K');if(k%9!=o%9)return false;for(let j=Math.min(k,o)+9;j<Math.max(k,o);j+=9)if(Q[j])return false;return true}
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
if(!all(qt).length){const mate=tab==5||inCheck(qt);qend(mate?1-qt:-1,mate?N[1-qt]+' thắng (chiếu bí)':'Hòa!')}else if(Q.filter(x=>x).every(x=>x[1]=='K'))qend(-1,'Hòa!');
drawQ();if(!qo&&qt&&!hum[1])timer=setTimeout(qbot,900)}
function qbot(){const V=rule().val;let best=-1e9,m;for(const[a,b]of all(1)){const p=Q[a],q=Q[b];Q[b]=p;Q[a]='';let v=(q?V[q[1]]:0)+Math.random()*.6+(inCheck(0)?.4:0);if(Q.some((x,j)=>x&&x[0]=='0'&&raw(j).includes(b)))v-=V[p[1]];Q[a]=p;Q[b]=q;if(v>best){best=v;m=[a,b]}}qmove(...m)}
function qtimeout(){qend(1-qt,'Hết giờ! '+N[1-qt]+' thắng');drawQ()}
function qtap(i){const s=guest?1:0;if(watch||qo||qt!=s)return;if(qs>=0&&legal(qs).includes(i)){if(guest){guest.send({t:'mv',a:qs,b:i});qs=-1}else return qmove(qs,i)}else qs=Q[i]&&Q[i][0]==s?i:-1;drawQ()}
function drawQ(){if(tab!=4&&tab!=5)return;const R=rule(),go=qs>=0&&Q[qs]?legal(qs):[],ids=[...Q.keys()],xq=tab==5,chk=inCheck(qt)?Q.indexOf(qt+'K'):-1;if(me==1)ids.reverse();
const who=s=>av(A(s),me==s?'Bạn':N[s],!qo&&qt==s,(tab==5?['Đỏ','Đen']:['Trắng','Đen'])[s]);
$('#app').innerHTML=`<div class="vs">${who(0)}<p>${qo||(chk>=0?'Chiếu tướng!':'Cược 500 xu')}</p>${who(1)}</div><div id="bc" class="board ${tab==5?'xq':''}" style="grid-template-columns:repeat(${R.w},1fr)">${xq?XQBOARD:''}${ids.map(i=>`<button class="${tab==4&&(i%8+(i>>3))%2?'dk':''} ${Q[i]?'p'+Q[i][0]:''} ${i==qs?'sel':''} ${go.includes(i)?'go':''} ${[0,1].map(s=>lm[s]&&lm[s].includes(i)?'l'+s:'').join(' ')} ${i==chk?'chk':''}" onclick="qtap(${i})">${Q[i]?'<span>'+R.glyph(Q[i])+'</span>':''}</button>`).join('')}</div><div class="row" ${guest?'hidden':''}><button onclick="clearTimeout(timer);co()">Ván mới</button></div>`;sync()}
