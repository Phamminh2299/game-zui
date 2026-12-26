/* ĐẬP CHUỘT - 10 cấp, mỗi cấp 20 giây, 1 chuột/lần, đập xịt -1s, đồng hồ +3s từ cấp 5 */
const MOLE_TIME = 20, MOLE_NEED = 10, moleMaxLv = 10, CLOCK_FROM = 5, CLOCK_BONUS = 3;

let hole = -1, hit = 0, sec = MOLE_TIME, moleLv = 1, moleHitsInLv = 0;
let moleTimer = null, moleClockLoop = null, moleLast = 0;
let moleMsg = '', molePaused = false, moleRunning = false;
let clockHole = -1, clockUntil = 0, clockAt = 0, spawnCount = 0;
let lastHit = { i: -1, t: 0 };
let moleMiss = 0;

const MOLE_PRAISE = ['', 'Khởi động tốt lắm! 💪', 'Nhanh tay ghê! ⚡', 'Chuẩn xác quá! 🎯', 'Đỉnh thật sự! 🔥',
  'Nửa chặng đường rồi! 🌟', 'Phản xạ siêu đỉnh! 🚀', 'Gần tới đỉnh rồi! 👑', 'Không thể cản nổi! 🏆', 'Còn một cấp nữa thôi! 🎉'];

/* Lời nhận xét cuối ván, theo cấp đang chơi khi hết giờ */
const MOLE_END = ['', 'Lêu lêu, con gà! 🐔', 'Gà biết mổ rồi đó! 🐣', 'Cũng tạm, cố lên nào! 🙂', 'Khá lắm, tay bắt đầu nóng! 👍',
  'Giỏi đấy, được nửa đường rồi! 🌟', 'Nhanh tay thật sự! ⚡', 'Cao thủ đập chuột! 🔥', 'Quá đỉnh, chuột phải sợ bạn! 🚀', 'Suýt phá đảo, siêu phàm! 👑'];
const MOLE_WIN = 'HUYỀN THOẠI ĐẬP CHUỘT! 🎉';

/* Bảng kết quả phủ toàn màn hình, nằm trên bảng thưởng xu; bấm Tiếp tục mới đóng */
function showMoleResult(html){
  document.getElementById('mole-end')?.remove();
  const o = document.createElement('div');
  o.id = 'mole-end';
  o.innerHTML = html;
  o.querySelector('button').onclick = () => o.remove();
  document.body.appendChild(o);
}

/* Hình vẽ */
const MOLE_SVG = `<svg viewBox="0 0 100 100">
<defs><radialGradient id="mFur" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#d9a577"/><stop offset=".6" stop-color="#a86c45"/><stop offset="1" stop-color="#6e4128"/></radialGradient></defs>
<g stroke="#4a2a18" stroke-width="2.5"><circle cx="22" cy="29" r="12" fill="url(#mFur)"/><circle cx="78" cy="29" r="12" fill="url(#mFur)"/>
<path d="M13 104V55C13 28 29 11 50 11s37 17 37 44v49z" fill="url(#mFur)"/></g>
<circle cx="22" cy="29" r="6" fill="#ffabb5"/><circle cx="78" cy="29" r="6" fill="#ffabb5"/>
<path d="M43 14q2-12 9-11-4 4-1 8 4-7 10-4-6 2-6 9z" fill="#6e4128"/>
<ellipse cx="50" cy="90" rx="25" ry="24" fill="#f6dcbb"/>
<ellipse cx="50" cy="61" rx="27" ry="18" fill="#fbe8cd"/>
<g fill="#24140c"><ellipse cx="36" cy="40" rx="8" ry="9.5"/><ellipse cx="64" cy="40" rx="8" ry="9.5"/></g>
<g fill="#fff"><circle cx="39" cy="36" r="3.5"/><circle cx="67" cy="36" r="3.5"/><circle cx="33.5" cy="44" r="1.6"/><circle cx="61.5" cy="44" r="1.6"/></g>
<g fill="#ff7f93" opacity=".55"><ellipse cx="24" cy="56" rx="7" ry="4.5"/><ellipse cx="76" cy="56" rx="7" ry="4.5"/></g>
<ellipse cx="50" cy="53" rx="8" ry="6" fill="#f0506e"/><circle cx="47" cy="51" r="2" fill="#fff" opacity=".8"/>
<path d="M39 63q6 7 11 0 5 7 11 0" fill="none" stroke="#4a2a18" stroke-width="2.5" stroke-linecap="round"/>
<path d="M44 67h12v8q-6 3-12 0z" fill="#fff" stroke="#4a2a18" stroke-width="1.5"/><path d="M50 67v9" stroke="#4a2a18" stroke-width="1"/>
<g stroke="#4a2a18" stroke-width="1.3" stroke-linecap="round"><path d="M25 62L8 59M26 67L10 71M75 62l17-3M74 67l16 4"/></g>
<g fill="#f3b9a0" stroke="#4a2a18" stroke-width="2"><ellipse cx="24" cy="84" rx="11" ry="8"/><ellipse cx="76" cy="84" rx="11" ry="8"/></g>
</svg>`;

/* Bãi cỏ: nhiều bụi cỏ và hoa nhỏ lặp lại */
const GRASS_BG = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90">
<g fill="none" stroke-linecap="round" stroke-width="2.5"><path stroke="#3f9a35" d="M10 22l-3-9M11 22l1-12M13 22l5-8M58 60l-4-8M59 60v-11M61 60l5-7"/>
<path stroke="#a6e36b" d="M36 82l-3-8M38 82l2-10M72 20l-2-8M74 20l4-9"/></g>
<g fill="#fff"><circle cx="40" cy="34" r="3"/><circle cx="46" cy="34" r="3"/><circle cx="43" cy="29" r="3"/><circle cx="43" cy="39" r="3"/></g><circle cx="43" cy="34" r="2.5" fill="#ffc928"/>
<circle cx="80" cy="76" r="3.5" fill="#ffd23f"/><circle cx="14" cy="62" r="2.5" fill="#ff9ec4"/></svg>`);

const HAMMER_SVG = `<svg viewBox="0 0 100 100"><rect x="45" y="36" width="12" height="62" rx="6" fill="#d99a4e"/>
<rect x="45" y="70" width="12" height="28" rx="6" fill="#2f6fed"/>
<rect x="14" y="10" width="72" height="34" rx="10" fill="#e8364f"/>
<rect x="10" y="8" width="16" height="38" rx="6" fill="#ffd23f"/><rect x="74" y="8" width="16" height="38" rx="6" fill="#ffd23f"/>
<rect x="30" y="15" width="40" height="6" rx="3" fill="#fff" opacity=".5"/></svg>`;

(function moleStyle(){
  if(document.getElementById('mole-style')) return;
  const s = document.createElement('style');
  s.id = 'mole-style';
  s.textContent = `
#app .mole-wrap{max-width:440px;margin:0 auto;padding:12px;border-radius:22px;background:linear-gradient(#8fd8ff,#d9f6ff);color:#17361f;user-select:none;-webkit-user-select:none}
#app .mole-hud{display:flex;justify-content:space-between;gap:8px;font-weight:800}
#app .mole-hud span{flex:1;text-align:center;background:#fff;border-radius:12px;padding:8px 4px;box-shadow:0 3px 0 #5fa9cf;color:#17361f}
#app .mole-hud .low{background:#e8364f;color:#fff}
#app .mole-bar{height:12px;margin:10px 0 6px;border-radius:9px;background:#fff;overflow:hidden}
#app .mole-bar div{height:100%;background:linear-gradient(90deg,#ffd23f,#ff8a1f);transition:width .2s}
#app .mole-sub{text-align:center;font-size:13px;font-weight:600;margin-bottom:8px}
#app .mole-field{position:relative}
#app .mole-grid{display:grid;gap:8px;padding:10px;margin:0;width:100%;max-width:none;box-sizing:border-box;border-radius:18px;border:5px solid #b9793f;background:url("${GRASS_BG}"),radial-gradient(circle at 50% 30%,#8fd955,#4fae3c 75%)}
#app .mole-cell{position:relative;aspect-ratio:1;min-width:0;min-height:0;padding:0;margin:0;border:0;background:none;box-shadow:none;touch-action:manipulation;cursor:pointer}
#app .mole-pit{position:absolute;left:2%;right:2%;bottom:2%;height:38%;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#1c0e05 55%,#4a2a14 100%);border:4px solid #a86b35;box-sizing:border-box;box-shadow:0 4px 0 #6b3f1c,0 7px 8px rgba(0,0,0,.3)}
#app .mole-clip{position:absolute;left:7%;right:7%;top:0;bottom:14%;overflow:hidden;border-radius:0 0 50% 50%;pointer-events:none}
#app .mole-lip{position:absolute;left:2%;right:2%;bottom:2%;height:19%;border-radius:0 0 50% 50%/0 0 100% 100%;background:linear-gradient(#c4854a,#8a5427);pointer-events:none}
#app .mole-ico{position:absolute;inset:0;transform:translateY(105%);transition:transform .09s ease-out}
#app .mole-ico svg{width:100%;height:100%;display:block}
#app .up .mole-ico{transform:none}
#app .mole-ico.clock{display:flex;align-items:center;justify-content:center;font-size:clamp(30px,10vw,48px);filter:drop-shadow(0 0 8px #fff)}
#app .mole-hammer{position:absolute;right:-18%;top:-30%;width:90%;height:90%;z-index:3;pointer-events:none;transform-origin:70% 90%;animation:moleSwing .24s ease-in forwards}
#app .mole-hammer svg{width:100%;height:100%}
@keyframes moleSwing{0%{transform:rotate(45deg)}60%,100%{transform:rotate(-55deg)}}
#app .mole-fx{position:absolute;left:0;right:0;top:0;z-index:4;font:900 22px sans-serif;font-style:normal;color:#fff;text-shadow:0 2px 0 #c0392b,0 0 4px #000;pointer-events:none;animation:moleFloat .5s forwards}
@keyframes moleFloat{to{transform:translateY(-22px);opacity:0}}
#app .mole-banner{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;text-align:center;padding:16px;border-radius:18px;background:rgba(20,50,20,.75);color:#ffe45c;font-size:24px;font-weight:900}
#app .mole-banner:empty{display:none}
.mole-result{width:100%;max-width:280px;background:#fff;color:#17361f;border-radius:18px;padding:14px;font-size:16px;border:4px solid #ffc928}
.mole-result h3{margin:0 0 8px;font-size:26px;color:#d62f48}
.mole-result .mole-say{margin:0 0 10px;font-size:19px;font-weight:900;color:#c96a00;text-align:center}
.mole-result h3{text-align:center}
.mole-result button{width:100%;margin-top:10px;padding:12px;border:0;border-radius:12px;background:#ffc928;color:#4a2200;font-weight:800;font-size:18px;font-family:inherit;cursor:pointer}
#mole-end{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,35,10,.8)}
.mole-result p{gap:12px;display:flex;justify-content:space-between;margin:6px 0;font-weight:600}
#app .mole-wrap .row{display:flex;justify-content:center;margin-top:10px}
`;
  document.head.appendChild(s);
})();

function getMoleConfig(lv){
  const grid = lv <= 2 ? 9 : (lv <= 5 ? 12 : 16);
  const cols = grid === 9 ? 3 : 4;
  const speed = 950 - (lv - 1) * 48; // cấp 1: 950ms, cấp 10: 518ms
  return { grid, cols, speed };
}

function stopMole(){
  clearTimeout(moleTimer);
  clearInterval(moleClockLoop);
  moleRunning = false;
  hole = clockHole = -1;
}

function resetLevel(){
  sec = MOLE_TIME;
  moleHitsInLv = 0;
  spawnCount = 0;
  hole = clockHole = -1;
  // Cấp khó: đồng hồ xuất hiện 1 lần, ở lượt chuột ngẫu nhiên
  clockAt = moleLv >= CLOCK_FROM ? 3 + rnd(8) : 0;
}

function chuot(){
  stopMole();
  hit = 0; moleMiss = 0; moleLv = 1; moleMsg = ''; molePaused = false;
  resetLevel();
  drawM();
}

function start(){
  clearTimeout(timer);
  chuot();
  moleRunning = true;
  drawM();
  playLevel();
}

function playLevel(){
  moleLast = Date.now();
  clearInterval(moleClockLoop);
  moleClockLoop = setInterval(countDown, 100);
  tick();
}

function countDown(){
  if(tab != 3) return stopMole();
  const now = Date.now();
  sec -= (now - moleLast) / 1000;
  moleLast = now;
  if(clockHole >= 0 && now > clockUntil) clockHole = -1;
  if(sec <= 0) return endMole(false);
  paintM();
}

function tick(){
  clearTimeout(moleTimer);
  if(tab != 3 || !moleRunning || molePaused) return;
  const cfg = getMoleConfig(moleLv);
  let next = rnd(cfg.grid);
  if(next === hole) next = (next + 1 + rnd(cfg.grid - 1)) % cfg.grid;
  hole = next;
  spawnCount++;
  if(clockHole === hole) clockHole = -1;
  if(spawnCount === clockAt){
    clockHole = (hole + 1 + rnd(cfg.grid - 1)) % cfg.grid;
    clockUntil = Date.now() + 1300;
  }
  paintM();
  if(typeof sync === 'function') sync();
  moleTimer = setTimeout(tick, cfg.speed);
}

function endMole(win){
  stopMole();
  if(!win) sec = 0;
  const passed = win ? moleMaxLv : moleLv - 1;
  const result = `<div class="mole-result">
    <h3>${win ? '👑 PHÁ ĐẢO!' : '⏰ Hết giờ!'}</h3>
    <div class="mole-say">${win ? MOLE_WIN : MOLE_END[moleLv]}</div>
    <p><span>🚩 Số màn đã vượt</span><b>${passed}/${moleMaxLv}</b></p>
    <p><span>🔨 Đập trúng</span><b>${hit}</b></p>
    <p><span>💨 Đập hụt</span><b>${moleMiss}</b></p>
    <p><span>💰 Xu nhận được</span><b>+${hit * 10 + (win ? 500 : 0)}</b></p>
  </div>`;
  moleMsg = result;
  if(typeof say === 'function') say(win ? 'Chúc mừng bạn phá đảo cấp 10!' : 'Hết giờ rồi!');
  if(typeof settle === 'function') settle(hit * 10 + (win ? 500 : 0));
  drawM();
  showMoleResult(result.replace(/<\/div>$/, '<button type="button">Tiếp tục</button></div>'));
}

function moleShow(i, cls, html, ms){
  const cell = document.querySelectorAll('#mole .mole-cell')[i];
  if(!cell) return;
  cell.querySelectorAll('.' + cls).forEach(e => e.remove());
  const el = document.createElement('span');
  el.className = cls;
  el.innerHTML = html;
  cell.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

function whack(i){
  if(!moleRunning || molePaused) return;
  moleShow(i, 'mole-hammer', HAMMER_SVG, 260);

  if(i === clockHole){
    clockHole = -1;
    sec += CLOCK_BONUS;
    lastHit = { i, t: Date.now() };
    moleShow(i, 'mole-fx', `+${CLOCK_BONUS}s`, 500);
    return paintM();
  }

  if(i !== hole){
    // Bấm đúp vào ô vừa trúng không bị phạt
    if(i === lastHit.i && Date.now() - lastHit.t < 300) return;
    sec -= 1;
    moleMiss++;
    moleShow(i, 'mole-fx', 'Xịt −1s', 500);
    if(sec <= 0) return endMole(false);
    return paintM();
  }

  hole = -1;
  hit++;
  moleHitsInLv++;
  lastHit = { i, t: Date.now() };
  moleShow(i, 'mole-fx', '+10 💥', 500);
  paintM();
  if(moleHitsInLv < MOLE_NEED) return;

  if(moleLv >= moleMaxLv) return endMole(true);

  // Qua màn: dừng giờ, khen 1 giây, chữ biến mất rồi chuột mới hiện lên
  const praise = MOLE_PRAISE[moleLv];
  clearTimeout(moleTimer);
  clearInterval(moleClockLoop);
  molePaused = true;
  moleLv++;
  resetLevel();
  moleMsg = `Qua màn! Cấp ${moleLv}<br>${praise}`;
  if(typeof say === 'function') say(`Cấp ${moleLv}! ${praise}`);
  drawM();
  const run = moleTimer = setTimeout(() => {
    if(run !== moleTimer || !moleRunning) return;
    moleMsg = '';
    molePaused = false;
    if(tab != 3) return stopMole();
    drawM();
    playLevel();
  }, 1000);
}

/* Chỉ cập nhật phần thay đổi, không vẽ lại cả bàn để búa và chuột chuyển động mượt */
function paintM(){
  const board = document.getElementById('mole');
  if(tab != 3 || !board) return;
  const set = (id, v) => { const e = document.getElementById(id); if(e) e.textContent = v; };
  set('mole-hit', moleHitsInLv);
  set('mole-total', hit);
  set('mole-sec', Math.ceil(Math.max(0, sec)));
  document.getElementById('mole-secbox').classList.toggle('low', moleRunning && sec <= 5);
  document.getElementById('mole-prog').style.width = (moleHitsInLv / MOLE_NEED * 100) + '%';
  board.querySelectorAll('.mole-cell').forEach((c, i) => {
    c.classList.toggle('up', i === hole || i === clockHole);
    const ico = c.querySelector('.mole-ico');
    const kind = i === clockHole ? 'clock' : (i === hole ? 'mole' : '');
    // Giữ nguyên hình khi chuột đang tụt xuống
    if(kind && ico.dataset.kind !== kind){
      ico.dataset.kind = kind;
      ico.classList.toggle('clock', kind === 'clock');
      ico.innerHTML = kind === 'clock' ? '⏰' : MOLE_SVG;
    }
  });
}

function drawM(){
  if(tab != 3) return;
  const cfg = getMoleConfig(moleLv);
  $('#app').innerHTML = `
    <div class="mole-wrap">
      <div class="mole-hud">
        <span>⚡ Cấp ${moleLv}/${moleMaxLv}</span>
        <span>🔨 <b id="mole-hit"></b>/${MOLE_NEED}</span>
        <span id="mole-secbox">⏳ <b id="mole-sec"></b>s</span>
      </div>
      <div class="mole-bar"><div id="mole-prog"></div></div>
      <div class="mole-sub">Tổng trúng: <b id="mole-total"></b>. Đập xịt trừ 1 giây${moleLv >= CLOCK_FROM ? `, đập ⏰ cộng ${CLOCK_BONUS} giây` : ''}.</div>
      <div class="mole-field">
        <div id="mole" class="board mole-grid" style="grid-template-columns:repeat(${cfg.cols},1fr)">
          ${[...Array(cfg.grid).keys()].map(i => `<button class="mole-cell" onpointerdown="whack(${i})">
            <span class="mole-pit"></span><span class="mole-clip"><span class="mole-ico"></span></span><span class="mole-lip"></span>
          </button>`).join('')}
        </div>
        <div class="mole-banner">${moleMsg}</div>
      </div>
      <div class="row"><button class="on" onclick="start()">${moleRunning || moleMsg ? '🔄 Chơi lại' : '▶ Bắt đầu'}</button></div>
    </div>
  `;
  paintM();
  if(typeof sync === 'function') sync();
}
