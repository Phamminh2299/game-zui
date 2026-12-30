/* BẮN BÓNG SẮC MÀU: 10 màn: thường, 60s, đua điểm, thủ thành, boss */
let bbBusy = () => false;
let bbRunning = false, bbRaf = null, bbCleanup = null;
const bbBags = {};
const BB_GOLD = [10, 20, 30, 40, 50, 60, 200, 400, 600, 1000];
const BB_MAX_LV = 10, BB_MAX_LIVES = 3, BB_START_BALLS = 5;

function bbStop() {
  bbRunning = false;
  if (bbRaf) { cancelAnimationFrame(bbRaf); bbRaf = null; }
  if (bbCleanup) { bbCleanup(); bbCleanup = null; }
}

function banbong() {
  bbStop();
  dl = 0; clearTimeout(timer);
  $('#res').innerHTML = '';
  $('#app').innerHTML = `
    <div id="bb-wrap" style="position:relative;width:100%;max-width:390px;height:520px;margin:0 auto;background:linear-gradient(180deg,#f8fafc,#eef2ff);border:2px solid #cbd5e1;border-radius:18px;display:flex;flex-direction:column;overflow:hidden;color:#1e293b;box-shadow:0 10px 28px rgba(30,41,59,.18)">
      <div style="display:grid;grid-template-columns:1fr 1.25fr 1fr;align-items:center;padding:6px 10px;background:rgba(255,255,255,.94);border-bottom:1.5px solid #e2e8f0;font-size:11px;gap:4px">
        <div style="display:flex;flex-direction:column"><span style="font-size:9px;color:#64748b;font-weight:700">MÀN</span><b id="bb-lv" style="font-size:14px;color:#2563eb">1/10</b></div>
        <div style="display:flex;flex-direction:column;align-items:center"><span id="bb-mlbl" style="font-size:9px;color:#64748b;font-weight:700">CÒN GẠCH</span><b id="bb-goal" style="font-size:14px;color:#d97706">0</b></div>
        <div style="display:flex;flex-direction:column;align-items:flex-end"><span id="bb-llbl" style="font-size:9px;color:#64748b;font-weight:700">LƯỢT</span><b id="bb-limit" style="font-size:14px;color:#e11d48">10</b></div>
      </div>
      <div id="bb-cwrap" style="position:relative;flex:1;min-height:0;width:100%;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;background:radial-gradient(circle at 50% 20%,#fff 0%,#e0e7ff 100%)">
        <canvas id="bb-canvas" style="display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none"></canvas>
        <div id="bb-end" style="position:absolute;inset:0;background:rgba(248,250,252,.72);display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;z-index:20">
          <div id="bb-etitle" style="font-size:24px;font-weight:900;color:#2563eb;margin-bottom:8px">THẮNG MÀN!</div>
          <div id="bb-esub" style="font-size:13px;color:#334155;font-weight:700;line-height:1.5;margin-bottom:14px"></div>
          <button id="bb-next" class="on big" style="background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;border:none;padding:11px 28px;border-radius:99px;font-weight:900;cursor:pointer">MÀN TIẾP</button>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 12px;background:rgba(255,255,255,.95);border-top:1.5px solid #e2e8f0;font-size:11px;font-weight:700">
        <span><span id="bb-lives">❤️❤️❤️</span> | ⚪<b id="bb-bcount" style="color:#2563eb">5</b> | <b id="bb-score" style="color:#d97706">0</b>đ <small id="bb-ver" style="color:#94a3b8">bản 9</small></span>
        <button id="bb-recall" disabled style="background:linear-gradient(135deg,#2563eb,#4f46e5);border:none;color:#fff;padding:5px 12px;border-radius:99px;font-size:10.5px;font-weight:800;cursor:pointer">⬇ Thu bóng</button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('bb-canvas');
  const ctx = canvas.getContext('2d');
  const cwrap = document.getElementById('bb-cwrap');
  const endEl = document.getElementById('bb-end');
  const etitleEl = document.getElementById('bb-etitle');
  const esubEl = document.getElementById('bb-esub');
  const nextBtn = document.getElementById('bb-next');
  const recallBtn = document.getElementById('bb-recall');

  let W = 360, H = 430;
  const COLS = 12, ROWS = 13;
  let cellW = 34, cellH = 26, gridLeft = 10, gridTop = 12;
  const shooter = { x: 180, y: 406 };

  let bricks = [], items = [];
  function resize() {
    const oldW = W, oldH = H;
    const r = cwrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(200, r.width || 360); H = Math.max(240, r.height || 430);
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shooter.x = W / 2; shooter.y = H - 22;
    cellW = (W - 20) / COLS; cellH = Math.min(24, (H * 0.68) / ROWS);
    if (bricks.length && oldW > 0 && oldH > 0 && (Math.abs(W - oldW) > 1 || Math.abs(H - oldH) > 1)) {
      const sx = W / oldW, sy = H / oldH;
      bricks.forEach(b => { b.x = gridLeft + (b.x - gridLeft) * sx; b.y = gridTop + (b.y - gridTop) * sy; b.w = cellW * b.sw - 3; b.h = cellH * b.sh - 3; });
      items.forEach(it => { it.x = gridLeft + (it.x - gridLeft) * sx; it.y = gridTop + (it.y - gridTop) * sy; });
    }
  }
  resize();

  const ITEMS = [
    { id: 'lightning', icon: '⚡', color: '#0284c7', bg: '#e0f2fe' },
    { id: 'fire', icon: '🔥', color: '#ea580c', bg: '#ffedd5' },
    { id: 'bomb', icon: '💣', color: '#e11d48', bg: '#ffe4e6' },
    { id: 'multi', icon: '✨', color: '#ca8a04', bg: '#fef9c3' },
  ];
  /* 1: gạch thường, 2: gạch cứng (máu x2), 3: gạch nổ */
  /* mode: work | clear | score | def | boss; rows: số hàng, hp: tổng máu gạch của màn */
  const LEVELS = [
    { n: 'Khởi động', mode: 'work', rows: 5, hp: 300 },
    { n: 'Tường gạch', mode: 'work', rows: 6, hp: 480 },
    { n: '⏱️ 60s dọn sạch', mode: 'clear', rows: 6, hp: 1200 },
    { n: 'Gạch chạy', mode: 'work', rows: 7, hp: 850, move: 24 },
    { n: '🏰 Thủ thành 8 lượt', mode: 'def', turns: 8 },
    { n: '🎯 60s đua điểm', mode: 'score', target: 30000 },
    { n: 'Mưa gạch', mode: 'work', rows: 9, hp: 1900, move: 34 },
    { n: '🏰 Thủ thành 10 lượt', mode: 'def', turns: 10 },
    { n: '⏱️ 60s sinh tử', mode: 'clear', rows: 8, hp: 3200 },
    { n: '👹 Trùm cuối', mode: 'boss' },
  ];
  /* mỗi hàm trả về true nếu ô (cột c, hàng r) có gạch; n = số hàng */
  const SHAPES = {
    'Kín mít': () => true,
    'Bàn cờ': (c, r) => (c + r) % 2 === 0,
    'Cột nhà': c => c % 3 !== 2,
    'Tầng lầu': (c, r) => r % 2 === 0,
    'Kim cương': (c, r, n) => Math.abs(c - 5.5) / 6 + Math.abs(r - (n - 1) / 2) / (n / 2 + 0.5) <= 1,
    'Kim tự tháp': (c, r, n) => Math.abs(c - 5.5) <= 1 + r * 5 / (n - 1),
    'Phễu': (c, r, n) => Math.abs(c - 5.5) <= 6 - r * 5 / (n - 1),
    'Chữ X': (c, r, n) => Math.abs(Math.abs(c - 5.5) - Math.abs(r - (n - 1) / 2) * 11 / n) <= 1.6,
    'Khung tranh': (c, r, n) => c < 2 || c > 9 || r === 0 || r === n - 1 || (c > 3 && c < 8 && r > 1 && r < n - 2),
    'Zíc zắc': (c, r) => (c + Math.abs(r % 6 - 3)) % 4 < 2,
    'Tháp đôi': (c, r, n) => (c > 0 && c < 5) || (c > 6 && c < 11) || r === n - 1,
    'Mũi tên': (c, r) => (r + Math.floor(Math.abs(c - 5.5))) % 3 !== 0,
    'Sóng biển': (c, r) => (r + Math.round(Math.sin(c * 1.1) * 1.5) + 3) % 3 !== 0,
    'Bậc thang': (c, r, n) => c <= (r + 1) * 12 / n || c > 11 - (n - r) / 2,
    'Trái tim': (c, r, n) => { const x = (c - 5.5) / 5, y = 1.1 - r * 2.2 / (n - 1); return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0.15; },
    'Đồng hồ cát': (c, r, n) => Math.abs(c - 5.5) <= 1 + Math.abs(r - (n - 1) / 2) * 10 / n,
  };
  /* bốc hết 16 hình mới quay vòng, nên chơi lại không trùng */
  function nextShape(lv) {
    if (!bbBags[lv] || !bbBags[lv].length) bbBags[lv] = [...Object.keys(SHAPES), 'Ngẫu hứng'].sort(() => Math.random() - 0.5);
    return bbBags[lv].pop();
  }
  function makeMap(name, n) {
    const seed = Array.from({ length: n * 6 }, () => Math.random() < 0.65);
    const fn = SHAPES[name] || ((c, r) => seed[r * 6 + Math.min(c, 11 - c)]);
    const cells = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < COLS; c++) if (fn(c, r, n)) cells.push([c, r]);
    return cells;
  }

  /* mỗi màn 3 câu, bốc ngẫu nhiên, càng về sau càng gắt */
  const DARE = [
    ['Màn dễ ợt. Gục ở đây thì xin đừng nói quen tôi!', 'Gạch mầm non thôi, run cái gì?', 'Khởi động nhẹ. Thua là quê lắm đó!'],
    ['Ăn may qua màn đầu chứ gì? Thử màn này xem!', 'Bức tường này đè bẹp bao người rồi.', 'Mới màn 2 mà toát mồ hôi là dở rồi nha.'],
    ['60 giây! Chớp mắt một cái là khóc.', 'Đồng hồ không chờ ai, nhất là người chậm như bạn.', 'Dọn không kịp thì quỳ xuống nha!'],
    ['Gạch biết chạy rồi. Bạn đuổi nổi không?', 'Màn này khó nè. Khăn giấy chuẩn bị chưa?', 'Ngắm một đằng, gạch chạy một nẻo cho coi!'],
    ['Tuổi gì mà đòi qua màn này?', 'Gạch đang bò xuống đầu bạn kìa. Sợ chưa?', 'Vạch đỏ đó là nơi nhiều anh hùng gục ngã.'],
    ['30.000 điểm? Nghe thôi đã muốn xỉu rồi ha!', 'Đua điểm nè. Tay yếu thì về sớm!', 'Người ta bắn ra điểm, bạn bắn ra nước mắt.'],
    ['Tới được đây à? Cũng gớm. Nhưng hết đường rồi!', 'Màn này chuyên trị mấy người tự tin.', 'Bắn tới sáng cũng chưa chắc xong!'],
    ['Gạch tổng tấn công! Quỳ xuống xin tha đi là vừa.', '10 lượt sinh tử. Trụ được thì tôi gọi bằng sư phụ!', 'Bao nhiêu người gục ở đây, thêm bạn nữa thôi.'],
    ['Sát ải boss rồi. Bỏ cuộc bây giờ vẫn còn kịp!', 'Khối gạch này cười vào mặt 60 giây của bạn.', 'Qua được màn này tôi đi bằng tay cho xem!'],
    ['BOSS TỚI RỒI! QUỲ XUỐNG!', 'BOSS: “Tuổi gì mà đòi hạ ta?”', 'Trùm cuối đây. Gục ngã là chuyện sớm muộn thôi!'],
  ];
  const PRAISE = ['Đỉnh của chóp! Gạch nhìn mà rơi nước mắt.','Tay này không làm xạ thủ thì phí!','Gạch chưa kịp khóc đã bay màu.','Xuất sắc! Cao thủ đây rồi.','Đường bóng ảo diệu, vật lý cũng phải xin thua.','Quá mượt! Cho xin chữ ký với.'];
  const TAUNT = ['Gạch vẫn khỏe, còn bạn thì sao?','Bóng bay đẹp lắm, mỗi tội không trúng.','Gạch gửi lời cảm ơn vì đã nương tay.','Trình này thì về tập thêm nha.','Ngắm kỹ thế, hóa ra ngắm cho vui à?','Đừng buồn, ít ra quả bóng đã được đi dạo.','Gạch cười nhiều quá tự nứt một viên kìa.'];
  const WORDS = { 20: 'NGON!', 60: 'QUÁ ĐÃ!', 120: 'SIÊU PHẨM!', 200: 'HỦY DIỆT!', 320: 'THẦN THÁNH!', 500: 'BOSS CŨNG SỢ!' };
  let target = 0, defTurns = 0, combo = 0, pulse = 0, shake = 0, rings = [], beams = [], power = 1, turnT = 0, banner = null;

  let level = 1, lives = BB_MAX_LIVES, score = 0, playerBalls = BB_START_BALLS;
  let movesLeft = 10, state = 'aim', balls = [], particles = [], texts = [];
  let queued = 0, fireTimer = 0, mode = 'work', timeLeft = 60, turnNo = 0, inTurn = false, started = false, recalling = false, isDrag = false, aimAngle = -Math.PI / 2, lastTime = 0;

  const rndF = (a, b) => Math.random() * (b - a) + a;
  const pickF = a => a[Math.floor(Math.random() * a.length)];

  const timed = () => mode === 'clear' || mode === 'score';
  const canShoot = () => timed() ? (state === 'aim' || state === 'firing') && queued === 0 && !recalling && balls.length < playerBalls : state === 'aim' && movesLeft > 0;

  function hud() {
    const boss = bricks.find(b => b.boss);
    $('#bb-lv').textContent = `${level}/${BB_MAX_LV}`;
    $('#bb-mlbl').textContent = mode === 'score' ? 'MỤC TIÊU' : mode === 'boss' ? 'MÁU BOSS' : mode === 'def' ? 'LƯỢT TRỤ' : 'CÒN GẠCH';
    $('#bb-goal').textContent = mode === 'score' ? `${score}/${target}` : mode === 'boss' ? (boss ? Math.ceil(boss.hp) : 0) : mode === 'def' ? `${turnNo}/${defTurns}` : bricks.length;
    $('#bb-llbl').textContent = timed() ? 'THỜI GIAN' : 'LƯỢT';
    $('#bb-limit').textContent = timed() ? `${Math.max(0, Math.ceil(timeLeft))}s` : mode === 'def' ? defTurns - turnNo : movesLeft;
    $('#bb-score').textContent = score;
    $('#bb-bcount').textContent = playerBalls;
    $('#bb-lives').textContent = lives > 0 ? '❤️'.repeat(lives) + '🖤'.repeat(BB_MAX_LIVES - lives) : '🖤🖤🖤';
    recallBtn.disabled = !(state === 'firing' && balls.length > 0 && !recalling);
  }

  function addBrick(c, r, hp, o = {}) {
    const sw = o.sw || 1, sh = o.sh || 1;
    bricks.push({ x: gridLeft + (c + sw / 2) * cellW, y: gridTop + (r + sh / 2) * cellH, w: cellW * sw - 3, h: cellH * sh - 3, hp, flash: 0, vx: 0, ...o, sw, sh });
  }
  function addItem(row) {
    items.push({ x: gridLeft + rndF(1.5, COLS - 1.5) * cellW, y: gridTop + row * cellH, r: 12, ...pickF(ITEMS), used: false });
  }
  function addRow(r, hp) {
    for (let c = 0; c < COLS; c++) {
      const k = Math.random();
      if (k < 0.68) addBrick(c, r, k >= 0.05 && k < 0.14 ? hp * 2 : hp, { boom: k < 0.05 });
    }
  }
  function wave() {
    for (let r = 1; r <= 6; r++) addRow(r, 10);
    addItem(8); addItem(8); addItem(8);
  }

  function genLevel(lv) {
    bricks = []; items = []; balls = []; particles = []; texts = [];
    queued = 0; recalling = false; inTurn = false; started = false; turnNo = 0; timeLeft = 60;
    state = 'aim'; score = 0; endEl.style.display = 'none';
    const L = LEVELS[lv - 1];
    let title = L.n;
    mode = L.mode; target = L.target || 0; defTurns = L.turns || 0;
    rings = []; beams = []; combo = 0; power = 1;
    playerBalls = 20 + (lv - 1) * 4;
    if (L.hp) {
      const shape = nextShape(lv), cells = makeMap(shape, L.rows);
      const kinds = cells.map(() => { const k = Math.random(); return k < 0.07 ? 3 : k < 0.07 + lv * 0.035 ? 2 : 1; });
      const hp = Math.max(2, Math.round(L.hp / kinds.reduce((t, k) => t + (k === 2 ? 2 : 1), 0)));
      let total = 0;
      cells.forEach(([c, r], i) => {
        const h = kinds[i] === 2 ? hp * 2 : hp; total += h;
        addBrick(c, r + 1, h, { boom: kinds[i] === 3, vx: (L.move || 0) * (r % 2 ? -1 : 1) });
      });
      for (let k = 0; k < 4; k++) addItem(rndF(L.rows + 1.5, 12));
      movesLeft = Math.max(6, Math.ceil(total / (playerBalls * (2.6 + lv * 0.3))) + (lv < 5 ? 5 : 3));
      title += ` · ${shape}`;
    } else if (mode === 'score') {
      wave();
    } else if (mode === 'def') {
      movesLeft = defTurns;
      for (let r = 1; r <= 4; r++) addRow(r, lv * 2 + 8);
      for (let k = 0; k < 3; k++) addItem(6);
    } else {
      movesLeft = 12;
      const guard = makeMap(nextShape(lv), 2);
      addBrick(Math.floor(rndF(1, 7)), 2, 1800, { sw: 4, sh: 3, boss: true, vx: rndF(30, 55) * (Math.random() < 0.5 ? -1 : 1) });
      guard.forEach(([c, r]) => addBrick(c, r ? 6 : 0, 28, { boom: Math.random() < 0.2 }));
      for (let k = 0; k < 4; k++) addItem(9);
    }
    banner = { t: `MÀN ${lv}  ${lv === 10 ? '👹' : lv > 6 ? '💀' : lv > 3 ? '😈' : '😏'}  ${pickF(DARE[lv - 1])}`, x: W, w: 0 };
    hud();
  }

  function endTurn() {
    if (mode === 'def') {
      turnNo++;
      if (turnNo >= defTurns) return winLv();
      bricks.forEach(b => b.y += cellH);
      items.forEach(it => it.y += cellH);
      addRow(1, level * 2 + 8 + turnNo * (level > 5 ? 6 : 5));
      addItem(6);
      if (bricks.some(b => b.y + b.h / 2 > gridTop + 11 * cellH)) loseLv();
    } else if (mode === 'boss' && movesLeft > 0 && movesLeft % 3 === 0) {
      for (let c = 0; c < COLS; c += 2) if (!bricks.some(b => !b.boss && Math.abs(b.y - (gridTop + 7.5 * cellH)) < 2 && Math.abs(b.x - (gridLeft + (c + 0.5) * cellW)) < 2)) addBrick(c, 7, 20);
      addItem(9);
    }
  }

  function showEnd(title, html, btn) {
    endEl.style.display = 'flex'; etitleEl.textContent = title;
    esubEl.innerHTML = `${html}`;
    nextBtn.textContent = btn;
  }

  function addGold(g) {
    money = Math.max(0, money + g);
    wallet();
    if (typeof recordLeaderboardWin === 'function') recordLeaderboardWin(tab, g);
  }

  function winLv() {
    if (state === 'win' || state === 'lose') return;
    state = 'win'; balls = []; queued = 0; recalling = false;
    const g = BB_GOLD[level - 1] || 10;
    addGold(g);
    if (level === 5 && typeof questHit === 'function') questHit('bong');
    const last = level >= BB_MAX_LV;
    for (let i = 0; i < 160; i++) particles.push({ x: rndF(0, W), y: rndF(-60, H * 0.4), vx: rndF(-50, 50), vy: rndF(-40, 120), r: rndF(2, 4), color: `hsl(${rndF(0, 360)},90%,55%)`, life: rndF(1.5, 3) });
    showEnd(last ? 'PHÁ ĐẢO 10/10! 🏆' : `QUA MÀN ${level}! 🎉`,
      `<i>${pickF(PRAISE)}</i><br>Thưởng: <b style="color:#d97706">+${g.toLocaleString('vi-VN')} vàng</b><br>Điểm: ${score}${last ? '' : '<br>Màn sau được thêm 4 bóng!'}`,
      last ? 'CHƠI LẠI TỪ MÀN 1' : `VÀO MÀN ${level + 1} ➔`);
    hud();
  }

  function loseLv() {
    if (state === 'win' || state === 'lose') return;
    state = 'lose'; balls = []; queued = 0; recalling = false;
    lives--;
    const why = timed() ? 'HẾT GIỜ! ⏰' : mode === 'def' ? 'THÀNH ĐÃ VỠ! 🧱' : 'HẾT LƯỢT! 💥';
    showEnd(why, `<i>${pickF(TAUNT)}</i><br>${lives > 0 ? `Còn ${lives}/3 mạng.` : `Bạn dừng ở màn ${level}/10 (${score} điểm).`}`,
      lives > 0 ? `CHƠI LẠI (${lives}❤️)` : 'ĐÁNH TỪ MÀN 1');
    hud();
  }

  function brickColor(hp) {
    if (hp <= 2) return ['#38bdf8', '#0284c7'];
    if (hp <= 4) return ['#34d399', '#059669'];
    if (hp <= 6) return ['#facc15', '#ca8a04'];
    if (hp <= 9) return ['#fb923c', '#ea580c'];
    return ['#fb7185', '#e11d48'];
  }

  function burst(x, y, color, n, sp = 150) {
    for (let i = 0; i < n && particles.length < 350; i++) particles.push({ x, y, vx: rndF(-sp, sp), vy: rndF(-sp, sp), r: rndF(1.5, 3.5), color, life: rndF(0.25, 0.6) });
  }
  const float = (x, y, t, life = 0.8, size = 17) => { if (texts.length < 30) texts.push({ x, y, t, life, size }); };

  function dmgBrick(b, d) {
    if (b.hp <= 0) return;
    const color = brickColor(b.hp)[0];
    d = Math.min(d, b.hp);
    b.hp -= d; b.flash = 0.08; score += 10 * d;
    combo++; pulse = 0.18;
    if (WORDS[combo]) { float(W / 2, H * 0.66, WORDS[combo], 1.2, 28); shake = 0.25; }
    if (b.hp > 0) { if (Math.random() < 0.3) burst(b.x, b.y, color, 2, 80); return; }
    score += 25; burst(b.x, b.y, color, 10);
    rings.push({ x: b.x, y: b.y, r: 4, life: 0.3, color });
    if (Math.random() < 0.2) float(b.x, b.y, `+${25 + 10 * d}`, 0.6, 12);
    if (b.boom) {
      shake = 0.3; rings.push({ x: b.x, y: b.y, r: 12, life: 0.4, color: '#f97316' }); burst(b.x, b.y, '#f97316', 18, 240);
      bricks.forEach(n => { if (n !== b && Math.abs(n.x - b.x) < cellW * 1.6 && Math.abs(n.y - b.y) < cellH * 1.6) dmgBrick(n, 12); });
    }
  }

  function useItem(it) {
    it.used = true; shake = 0.3;
    const d = 8 + level * 2;
    rings.push({ x: it.x, y: it.y, r: 10, life: 0.45, color: it.color });
    burst(it.x, it.y, it.color, 24, 260);
    if (it.id === 'lightning') {
      beams.push({ x: it.x, y: it.y, life: 0.35 });
      bricks.forEach(b => { if (Math.abs(b.y - it.y) < b.h || Math.abs(b.x - it.x) < b.w) dmgBrick(b, d); });
      float(it.x, it.y, '⚡ SÉT ĐÁNH!', 1);
    } else if (it.id === 'bomb') {
      bricks.forEach(b => { if (Math.hypot(b.x - it.x, b.y - it.y) < cellW * 3) dmgBrick(b, d * 2); });
      float(it.x, it.y, '💣 BÙM!', 1, 24);
    } else if (it.id === 'fire') {
      power = 2; float(it.x, it.y, '🔥 BÓNG LỬA x2', 1);
    } else {
      for (let i = 0; i < 10; i++) { const a = rndF(-Math.PI + 0.25, -0.25); balls.push({ x: it.x, y: it.y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, r: 4.5 }); }
      float(it.x, it.y, '✨ +10 BÓNG', 1);
    }
  }

  function update(dt) {
    if (banner) { banner.x -= 140 * dt; if (banner.x + banner.w < 0) banner = null; }
    pulse = Math.max(0, pulse - dt); shake = Math.max(0, shake - dt);
    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);
    rings.forEach(r => { r.r += 130 * dt; r.life -= dt; }); rings = rings.filter(r => r.life > 0);
    beams.forEach(b => b.life -= dt); beams = beams.filter(b => b.life > 0);
    texts.forEach(t => { t.life -= dt; t.y -= 18 * dt; });
    texts = texts.filter(t => t.life > 0);
    if (state !== 'aim' && state !== 'firing') return;
    if (timed() && started) timeLeft -= dt;
    bricks.forEach(b => {
      if (!b.vx) return;
      b.x += b.vx * dt;
      if (b.boss) { if (b.x - b.w / 2 < 4) b.vx = Math.abs(b.vx); if (b.x + b.w / 2 > W - 4) b.vx = -Math.abs(b.vx); }
      else if (b.x - b.w / 2 > W) b.x = -b.w / 2;
      else if (b.x + b.w / 2 < 0) b.x = W + b.w / 2;
    });
    if (state === 'firing' && queued > 0 && !recalling) {
      fireTimer -= dt;
      if (fireTimer <= 0) {
        const sp = timed() ? 820 : 540 + level * 15;
        balls.push({ x: shooter.x, y: shooter.y, vx: Math.cos(aimAngle) * sp, vy: Math.sin(aimAngle) * sp, r: 5.5 });
        queued--; fireTimer = 0.03;
      }
    }
    if (recalling) {
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i], dx = shooter.x - b.x, dy = shooter.y - b.y, dist = Math.hypot(dx, dy);
        if (dist < 18) balls.splice(i, 1);
        else { b.x += (dx / dist) * 1200 * dt; b.y += (dy / dist) * 1200 * dt; }
      }
      if (balls.length === 0) { recalling = false; state = 'aim'; }
    } else if (state === 'firing') {
      turnT += dt;
      if (turnT > 7 && !timed()) { dt *= 1.8; float(W - 40, H - 45, '⏩', 0.05); }
      const sub = 4;
      for (let i = balls.length - 1; i >= 0; i--) {
        const ball = balls[i]; let rm = false;
        for (let s = 0; s < sub; s++) {
          const sdt = dt / sub;
          ball.x += ball.vx * sdt; ball.y += ball.vy * sdt;
          if (ball.x - ball.r < 2) { ball.x = 2 + ball.r; ball.vx = Math.abs(ball.vx); }
          if (ball.x + ball.r > W - 2) { ball.x = W - 2 - ball.r; ball.vx = -Math.abs(ball.vx); }
          if (ball.y - ball.r < 2) { ball.y = 2 + ball.r; ball.vy = Math.abs(ball.vy); }
          if (ball.y - ball.r > H + 6) { rm = true; break; }
          for (const it of items) {
            if (!it.used && Math.hypot(ball.x - it.x, ball.y - it.y) < ball.r + it.r) {
              useItem(it);
            }
          }
          for (const b of bricks) {
            if (b.hp <= 0) continue;
            const cx = Math.max(b.x - b.w / 2, Math.min(ball.x, b.x + b.w / 2));
            const cy = Math.max(b.y - b.h / 2, Math.min(ball.y, b.y + b.h / 2));
            const dx = ball.x - cx, dy = ball.y - cy;
            if (dx * dx + dy * dy < ball.r * ball.r) {
              if (!dx && !dy) { ball.vy = Math.abs(ball.vy); ball.y = b.y + b.h / 2 + ball.r; }
              else if (Math.abs(dx) > Math.abs(dy)) { ball.vx = Math.sign(dx) * Math.abs(ball.vx); ball.x = cx + Math.sign(dx) * ball.r; }
              else { ball.vy = Math.sign(dy) * Math.abs(ball.vy); ball.y = cy + Math.sign(dy) * ball.r; }
              dmgBrick(b, power);
              if (Math.abs(ball.vy) < 70) ball.vy += 90;
              break;
            }
          }
        }
        ball.tx = ball.x - ball.vx * 0.028; ball.ty = ball.y - ball.vy * 0.028;
        if (rm) balls.splice(i, 1);
      }
      bricks = bricks.filter(b => b.hp > 0);
      items = items.filter(it => !it.used);
      if (queued === 0 && balls.length === 0) state = 'aim';
    }
    bricks.forEach(b => { if (b.flash > 0) b.flash -= dt; });
    bricks = bricks.filter(b => b.hp > 0);
    if (mode === 'score') {
      if (score >= target) winLv();
      else if (!bricks.length) wave();
    } else if (mode === 'boss' ? !bricks.some(b => b.boss) : mode !== 'def' && !bricks.length) winLv();
    if (inTurn && state === 'aim') { inTurn = false; endTurn(); }
    if (timed() ? timeLeft <= 0 : mode !== 'def' && state === 'aim' && movesLeft <= 0) loseLv();
    hud();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shake > 0) ctx.translate(rndF(-1, 1) * shake * 12, rndF(-1, 1) * shake * 12);
    bricks.forEach(b => {
      const [c1, c2] = brickColor(b.hp);
      ctx.fillStyle = b.flash > 0 ? '#fff' : c1;
      const rx = b.x - b.w / 2, ry = b.y - b.h / 2, rr = Math.min(5, b.w / 2, b.h / 2); ctx.beginPath(); ctx.moveTo(rx + rr, ry); ctx.arcTo(rx + b.w, ry, rx + b.w, ry + b.h, rr); ctx.arcTo(rx + b.w, ry + b.h, rx, ry + b.h, rr); ctx.arcTo(rx, ry + b.h, rx, ry, rr); ctx.arcTo(rx, ry, rx + b.w, ry, rr); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c2; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `900 ${b.boss ? 18 : 9}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.boss ? `👹 ${Math.ceil(b.hp)}` : b.boom ? `💣${b.hp}` : b.hp, b.x, b.y + 0.5);
    });
    items.forEach(it => {
      ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2); ctx.fillStyle = it.bg; ctx.fill();
      ctx.strokeStyle = it.color; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.icon, it.x, it.y + 1);
    });
    if (isDrag && canShoot()) {
      ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(37,99,235,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(shooter.x, shooter.y);
      ctx.lineTo(shooter.x + Math.cos(aimAngle) * 200, shooter.y + Math.sin(aimAngle) * 200);
      ctx.stroke(); ctx.restore();
    }
    if (mode === 'def') { ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, gridTop + 11 * cellH); ctx.lineTo(W, gridTop + 11 * cellH); ctx.stroke(); ctx.restore(); }
    ctx.lineCap = 'round';
    balls.forEach((b, i) => {
      const c = power > 1 ? '#f97316' : window.BALL_SKIN || `hsl(${(i * 9 + 210) % 360},85%,55%)`;
      if (b.tx !== undefined) { ctx.globalAlpha = 0.4; ctx.strokeStyle = c; ctx.lineWidth = b.r * 1.5; ctx.beginPath(); ctx.moveTo(b.tx, b.ty); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    });
    rings.forEach(r => { ctx.globalAlpha = Math.min(1, r.life * 3); ctx.strokeStyle = r.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke(); });
    beams.forEach(m => { ctx.globalAlpha = Math.min(1, m.life * 4); [['#38bdf8', 12], ['#fff', 4]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, m.y); ctx.lineTo(W, m.y); ctx.moveTo(m.x, 0); ctx.lineTo(m.x, H); ctx.stroke(); }); });
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(shooter.x, shooter.y, 10, 0, Math.PI * 2); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    particles.forEach(p => { ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.35)); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    texts.forEach(t => { ctx.font = `900 ${t.size || 17}px sans-serif`; ctx.globalAlpha = Math.min(1, t.life * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.strokeText(t.t, t.x, t.y); ctx.fillStyle = '#7c3aed'; ctx.fillText(t.t, t.x, t.y); });
    ctx.globalAlpha = 1;
    if (combo > 4 && (state === 'firing')) {
      ctx.font = `900 ${20 + pulse * 60}px sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = '#fff';
      ctx.fillStyle = `hsl(${combo * 3 % 360},85%,48%)`;
      ctx.strokeText(`COMBO x${combo}`, W / 2, H * 0.76); ctx.fillText(`COMBO x${combo}`, W / 2, H * 0.76);
    }
    ctx.restore();
    if (banner) {
      ctx.save(); ctx.font = '900 20px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      banner.w = ctx.measureText(banner.t)?.width || banner.t.length * 12;
      ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#e11d48';
      ctx.strokeText(banner.t, banner.x, H * 0.7); ctx.fillText(banner.t, banner.x, H * 0.7); ctx.restore();
    }
  }

  function loop(ts) {
    if (!bbRunning || !document.getElementById('bb-canvas')) { bbStop(); return; }
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.033, (ts - lastTime) / 1000); lastTime = ts;
    try { update(dt); draw(); }
    catch (err) { console.error(err); $('#bb-ver').textContent = 'LỖI: ' + err.message; }
    bbRaf = requestAnimationFrame(loop);
  }
  const getAng = e => {
    const r = canvas.getBoundingClientRect();
    const cx = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
    const cy = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY;
    const dx = (cx - r.left) - shooter.x, dy = (cy - r.top) - shooter.y;
    let a = dy > -10 ? (dx >= 0 ? -0.18 : -Math.PI + 0.18) : Math.atan2(dy, dx);
    return Math.max(-Math.PI + 0.18, Math.min(-0.18, a));
  };
  const onDown = e => {
    if (!canShoot()) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    isDrag = true;
    aimAngle = getAng(e);
  };
  const onMove = e => {
    if (!isDrag || !canShoot()) return;
    e.preventDefault();
    aimAngle = getAng(e);
  };
  const onUp = () => {
    if (!isDrag) return; isDrag = false;
    if (canShoot()) { if (!timed()) movesLeft--; if (!balls.length) { combo = 0; power = 1; turnT = 0; } state = 'firing'; queued = playerBalls; fireTimer = 0; inTurn = true; started = true; hud(); }
  };
  const onCancel = () => { isDrag = false; };
  const onResize = () => { if (bbRunning && document.getElementById('bb-canvas')) resize(); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('resize', onResize);
  bbCleanup = () => {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('resize', onResize);
  };
  recallBtn.onclick = () => { if (state === 'firing') { recalling = true; queued = 0; hud(); } };
  nextBtn.onclick = () => {
    if (state === 'win') { if (level >= BB_MAX_LV) { level = 1; lives = BB_MAX_LIVES; score = 0; playerBalls = BB_START_BALLS; } else { level++; } }
    else if (state === 'lose' && lives <= 0) { level = 1; lives = BB_MAX_LIVES; score = 0; playerBalls = BB_START_BALLS; }
    genLevel(level);
  };

  bbRunning = true; bbBusy = () => started && (state === 'aim' || state === 'firing'); genLevel(1);
  bbRaf = requestAnimationFrame(loop);
}
