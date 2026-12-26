/* ĐẬP CHUỘT */
let hole,hit,sec;
function chuot(){hole=-1;hit=0;sec=0;drawM()}
function start(){clearTimeout(timer);hit=0;sec=30;tick()}
function tick(){if(!sec){hole=-1;settle(hit*10);return drawM()}sec--;hole=rnd(9);drawM();timer=setTimeout(tick,800)}
function whack(i){if(i==hole){hit++;hole=-1;drawM()}}
function drawM(){if(tab!=3)return;$('#app').innerHTML=`<p>Trúng ${hit} · còn ${sec} nhịp · mỗi con +10 xu</p><div id="mole" class="board">${[...Array(9).keys()].map(i=>`<button onpointerdown="whack(${i})">${i==hole?'🐹':'🕳️'}</button>`).join('')}</div><div class="row"><button class="on" onclick="start()">Chơi lại</button></div>`;sync()}
