/* CARO */
const W=11,H=15;let B,turn,over,last,vsBot=true;
function caro(){if(code)vsBot=false;newNames();B=Array(W*H).fill('');turn='X';over='';last=-1;dl=0;drawC()}
function line(i,p,dx,dy){let n=1,open=0;for(const s of[1,-1]){let x=i%W+dx*s,y=(i/W|0)+dy*s;while(x>=0&&x<W&&y>=0&&y<H&&B[y*W+x]==p){n++;x+=dx*s;y+=dy*s}if(x>=0&&x<W&&y>=0&&y<H&&!B[y*W+x])open++}return[n,open]}
const DIR=[[1,0],[0,1],[1,1],[1,-1]];
function score(i,p){return DIR.reduce((t,[a,b])=>{const[n,o]=line(i,p,a,b);return t+(n>=5?1e7:o?[0,1,12,150,3000][n]*(o==2?4:1):0)},0)}
function put(i){if(over||B[i])return;B[i]=turn;last=i;if(DIR.some(([a,b])=>line(i,turn,a,b)[0]>=5))over=turn+' thắng!';else if(B.every(c=>c))over='Hòa!';else turn=turn=='X'?'O':'X';if(over){dl=0;if(over=='Hòa!'||!vsBot&&!code)result(over);if((vsBot||code)&&over!='Hòa!')settle(turn=='X'?500:-500)}else clock();drawC();if(vsBot&&turn=='O'&&!over)timer=setTimeout(botC,900)}
function botC(){let best=-1,m;B.forEach((c,i)=>{if(c)return;const s=score(i,'O')*.8+score(i,'X')*(Math.random()<.65?.7:.1)+Math.random()*250-Math.hypot(i%W-5,(i/W|0)-7)/10; /* dễ: hay bỏ sót nước chặn */if(s>best){best=s;m=i}});put(m)}
function tapC(i){if(guest){if(me==1&&turn=='O')guest.send({t:'move',i});return}if(code){if(hum[1]&&turn=='X')put(i)}else if(!(vsBot&&turn=='O'))put(i)}
function mode(v){vsBot=v;clearTimeout(timer);caro()}
function drawC(){$('#app').innerHTML=`<div class="row" ${code||(!over&&B.some(c=>c))?'hidden':''}><button class="${vsBot?'on':''}" onclick="mode(true)">Đấu đơn</button><button class="${vsBot?'':'on'}" onclick="mode(false)">2 người</button><button onclick="clearTimeout(timer);caro()">Ván mới</button></div><div class="vs">${av(A(0),me==0?'Bạn (X)':N[0]+' (X)',!over&&turn=='X')}<p>${vsBot?'Cược 500 xu':'Chơi vui, không cược'}</p>${av(A(1),me==1?'Bạn (O)':vsBot||code?N[1]+' (O)':'Bạn bè (O)',!over&&turn=='O')}</div><p>${over||'Lượt của '+turn+' (đủ 5 quân liền là thắng)'}</p><div id="caro" class="board">${B.map((c,i)=>`<button aria-label="ô ${i+1} ${c}" class="${c.toLowerCase()} ${i==last?'last':''}" onclick="tapC(${i})">${c}</button>`).join('')}</div>`;sync()}

