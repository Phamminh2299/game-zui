/* CỜ VUA */
const CHESS={w:8,h:8,val:{P:1,N:3,B:3,R:5,Q:9,K:99},glyph:s=>({K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟'}[s[1]]+'\uFE0E'),
init(){const b='RNBQKBNR';return[...[...b].map(c=>'1'+c),...Array(8).fill('1P'),...Array(32).fill(''),...Array(8).fill('0P'),...[...b].map(c=>'0'+c)]},
raw(t,s,x,y,add,slide,at){const D=[[1,0],[-1,0],[0,1],[0,-1]],X=[[1,1],[1,-1],[-1,1],[-1,-1]];
if(t=='P'){const d=s?1:-1;if(at(x,y+d)===''){add(x,y+d);if(y==(s?1:6)&&at(x,y+2*d)==='')add(x,y+2*d)}for(const k of[-1,1]){const q=at(x+k,y+d);if(q&&q[0]!=s||q===''&&(y+d)*8+x+k==ep)add(x+k,y+d)}}
else if(t=='N')for(const[a,b]of X){add(x+2*a,y+b);add(x+a,y+2*b)}
else if(t=='K')for(const[a,b]of[...D,...X])add(x+a,y+b);
else for(const[a,b]of t=='R'?D:t=='B'?X:[...D,...X])slide(a,b)}};
