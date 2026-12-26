/* CỜ TƯỚNG */
const XQBOARD=(()=>{let d='';for(let y=5;y<100;y+=10)d+=`M5 ${y}H85`;for(let x=5;x<90;x+=10)d+=x==5||x==85?`M${x} 5V95`:`M${x} 5V45M${x} 55V95`;d+='M35 5L55 25M55 5L35 25M35 75L55 95M55 75L35 95';
return`<svg viewBox="0 0 90 100" aria-hidden="true"><path d="${d}" fill="none" stroke="#6b3f17" stroke-width=".5"/><rect x="3.5" y="3.5" width="83" height="93" fill="none" stroke="#6b3f17" stroke-width="1"/><text x="25" y="52" font-size="6" text-anchor="middle" fill="#6b3f17">楚 河</text><text x="65" y="52" font-size="6" text-anchor="middle" fill="#6b3f17">漢 界</text></svg>`})();
const XIANGQI={w:9,h:10,val:{P:1,A:2,E:2,N:4,C:4.5,R:9,K:99},glyph:s=>({K:'帥將',A:'仕士',E:'相象',R:'俥車',N:'傌馬',C:'炮砲',P:'兵卒'}[s[1]][+s[0]]),
init(){const b=Array(90).fill('');[...'RNEAKAENR'].forEach((c,x)=>{b[x]='1'+c;b[81+x]='0'+c});b[19]=b[25]='1C';b[64]=b[70]='0C';for(let x=0;x<9;x+=2){b[27+x]='1P';b[54+x]='0P'}return b},
raw(t,s,x,y,add,slide,at){const D=[[1,0],[-1,0],[0,1],[0,-1]],X=[[1,1],[1,-1],[-1,1],[-1,-1]],palace=(a,b)=>a>2&&a<6&&(s?b<3:b>6),own=b=>s?b<5:b>4;
if(t=='R')D.forEach(([a,b])=>slide(a,b));
else if(t=='C')for(const[a,b]of D){let i=x+a,j=y+b;while(at(i,j)===''){add(i,j);i+=a;j+=b}i+=a;j+=b;while(at(i,j)===''){i+=a;j+=b}if(at(i,j))add(i,j)}
else if(t=='N')for(const[a,b]of D){if(at(x+a,y+b)==='')for(const k of[-1,1])add(x+2*a+(a?0:k),y+2*b+(b?0:k))}
else if(t=='E')for(const[a,b]of X){if(at(x+a,y+b)===''&&own(y+2*b))add(x+2*a,y+2*b)}
else if(t=='A'){for(const[a,b]of X)if(palace(x+a,y+b))add(x+a,y+b)}
else if(t=='K'){for(const[a,b]of D)if(palace(x+a,y+b))add(x+a,y+b)}
else{add(x,y+(s?1:-1));if(!own(y)){add(x+1,y);add(x-1,y)}}}};
