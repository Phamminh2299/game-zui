/* BẮN BÓNG SẮC MÀU: đi làm 10 màn + 60s phá gạch, 60s đua điểm, thủ thành, đại chiến boss */
let bbRunning = false, bbRaf = null, bbCleanup = null;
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
        <div id="bb-end" style="position:absolute;inset:0;background:rgba(248,250,252,.94);backdrop-filter:blur(6px);display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;z-index:20">
          <div id="bb-etitle" style="font-size:24px;font-weight:900;color:#2563eb;margin-bottom:8px">THẮNG MÀN!</div>
          <div id="bb-esub" style="font-size:13px;color:#334155;font-weight:700;line-height:1.5;margin-bottom:14px"></div>
          <button id="bb-next" class="on big" style="background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;border:none;padding:11px 28px;border-radius:99px;font-weight:900;cursor:pointer">MÀN TIẾP</button>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 12px;background:rgba(255,255,255,.95);border-top:1.5px solid #e2e8f0;font-size:11px;font-weight:700">
        <span><span id="bb-lives">❤️❤️❤️</span> | ⚪<b id="bb-bcount" style="color:#2563eb">5</b> | <b id="bb-score" style="color:#d97706">0</b>đ</span>
        <button id="bb-menu" style="border:1.5px solid #c7d2fe;background:#fff;color:#2563eb;padding:4px 10px;border-radius:99px;font-size:10.5px;font-weight:800;cursor:pointer">☰</button>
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
  const COLS = 10, ROWS = 10;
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
    cellW = (W - 20) / COLS; cellH = Math.min(26, (H * 0.66) / ROWS);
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
  const LEVELS = [
    { n: 'Ngày đầu thử việc', m: ['0000000000','0011111100','0011111100','0001111000'] },
    { n: 'Chồng hồ sơ', m: ['1100110011','1100110011','1100110011','1100330011'] },
    { n: 'Sếp giao thêm việc', m: ['0000110000','0001111000','0011331100','0111111110','1111111111'] },
    { n: 'Họp liên miên', m: ['1111111111','1000000001','1011331101','1000000001','1111111111'] },
    { n: 'Deadline dí', m: ['2000000002','0200000020','0021111200','0001331000','0021111200','0200000020'] },
    { n: 'Chạy KPI (gạch chạy)', m: ['1101101101','0000000000','2202202202','0000000000','1131131131'], move: 22 },
    { n: 'Tăng ca đêm', m: ['2222222222','1111111111','0000000000','1131111311','1111111111','2200000022'] },
    { n: 'Kiểm toán ghé thăm', m: ['2222002222','2112002112','2132002312','2112002112','2222002222','0000110000'] },
    { n: 'Chốt sổ cuối năm (gạch chạy)', m: ['2222222222','0000000000','1113113111','0000000000','2222222222','0000000000','1111331111'], move: 32 },
    { n: 'Trùm cuối: Sếp Tổng', m: ['2222222222','2111111112','2132222312','2121111212','2121331212','2132222312','2111111112','2222222222'] },
  ];
  const MODES = {
    work: { t: '💼 Đi làm', d: '10 màn, khó dần, lĩnh vàng' },
    clear: { t: '⏱️ 60s dọn sạch', d: 'Phá hết gạch trong 60 giây', gold: 100 },
    score: { t: '🎯 60s đua điểm', d: 'Đạt 6.000 điểm trong 60 giây', gold: 100 },
    def: { t: '🏰 Thủ thành', d: 'Gạch tụt dần, trụ đủ 12 lượt', gold: 150 },
    boss: { t: '👹 Đại chiến Boss', d: 'Hạ Boss trong 9 lượt', gold: 200 },
  };
  const PRAISE = ['Đỉnh của chóp! Sếp nhìn mà rơi nước mắt.','Tay này không làm xạ thủ thì phí!','Gạch chưa kịp khóc đã bay màu.','Xuất sắc! Nhân viên của tháng đây rồi.','Đường bóng ảo diệu, vật lý cũng phải xin thua.','Quá mượt! Tăng lương thì chưa, khen thì có.'];
  const TAUNT = ['Gạch vẫn khỏe, còn bạn thì sao?','Bóng bay đẹp lắm, mỗi tội không trúng.','Gạch gửi lời cảm ơn vì đã nương tay.','Trình này thì sếp cho nghỉ… không lương.','Ngắm kỹ thế, hóa ra ngắm cho vui à?','Đừng buồn, ít ra quả bóng đã được đi dạo.','Gạch cười nhiều quá tự nứt một viên kìa.'];
  const TARGET = 6000, DEF_TURNS = 12;

  let level = 1, lives = BB_MAX_LIVES, score = 0, playerBalls = BB_START_BALLS;
  let movesLeft = 10, state = 'aim', balls = [], particles = [], texts = [];
  let queued = 0, fireTimer = 0, mode = 'work', timeLeft = 60, turnNo = 0, turnKills = 0, inTurn = false, started = false, recalling = false, isDrag = false, aimAngle = -Math.PI / 2, lastTime = 0;

  const rndF = (a, b) => Math.random() * (b - a) + a;
  const pickF = a => a[Math.floor(Math.random() * a.length)];

  const timed = () => mode === 'clear' || mode === 'score';
  const canShoot = () => timed() ? (state === 'aim' || state === 'firing') && queued === 0 && !recalling && balls.length < 40 : state === 'aim' && movesLeft > 0;

  function hud() {
    const boss = bricks.find(b => b.boss);
    $('#bb-lv').previousElementSibling.textContent = mode === 'work' ? 'MÀN' : 'CHẾ ĐỘ';
    $('#bb-lv').textContent = mode === 'work' ? `${level}/${BB_MAX_LV}` : MODES[mode].t;
    $('#bb-mlbl').textContent = mode === 'score' ? 'MỤC TIÊU' : mode === 'boss' ? 'MÁU BOSS' : mode === 'def' ? 'LƯỢT TRỤ' : 'CÒN GẠCH';
    $('#bb-goal').textContent = mode === 'score' ? `${score}/${TARGET}` : mode === 'boss' ? (boss ? Math.ceil(boss.hp) : 0) : mode === 'def' ? `${turnNo}/${DEF_TURNS}` : bricks.length;
    $('#bb-llbl').textContent = timed() ? 'THỜI GIAN' : 'LƯỢT';
    $('#bb-limit').textContent = timed() ? `${Math.max(0, Math.ceil(timeLeft))}s` : mode === 'def' ? DEF_TURNS - turnNo : movesLeft;
    $('#bb-score').textContent = score;
    $('#bb-bcount').textContent = playerBalls;
    $('#bb-lives').textContent = mode !== 'work' ? '🎮' : lives > 0 ? '❤️'.repeat(lives) + '🖤'.repeat(BB_MAX_LIVES - lives) : '🖤🖤🖤';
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
      if (k < 0.55) addBrick(c, r, k < 0.05 ? hp : k < 0.14 ? hp * 2 : hp, { boom: k < 0.05 });
    }
  }
  function wave() {
    for (let r = 1; r <= 4; r++) addRow(r, 3);
    addItem(6);
  }

  function genLevel(lv) {
    bricks = []; items = []; balls = []; particles = []; texts = [];
    queued = 0; recalling = false; inTurn = false; started = false; turnNo = 0; turnKills = 0; timeLeft = 60;
    state = 'aim'; endEl.style.display = 'none';
    let title = MODES[mode].d;
    if (mode === 'work') {
      const L = LEVELS[lv - 1], hp = 1 + Math.floor(lv * 0.8);
      let total = 0;
      L.m.forEach((row, r) => [...row].forEach((v, c) => {
        if (v === '0') return;
        const h = v === '2' ? hp * 2 : hp; total += h;
        addBrick(c, r + 1, h, { boom: v === '3', vx: (L.move || 0) * (r % 4 ? -1 : 1) });
      }));
      addItem(L.m.length + 1.5); addItem(L.m.length + 1.5);
      movesLeft = Math.max(6, Math.ceil(total / (playerBalls * (3 + lv * 0.2))) + 2);
      title = L.n;
    } else if (mode === 'clear') {
      playerBalls = 10;
      for (let r = 1; r <= 4; r++) for (let c = 0; c < COLS; c++) addBrick(c, r, (r + c) % 7 === 0 ? 5 : 9, { boom: (r + c) % 7 === 0 });
      addItem(6); addItem(6);
    } else if (mode === 'score') {
      playerBalls = 10; wave();
    } else if (mode === 'def') {
      playerBalls = 8; for (let r = 1; r <= 3; r++) addRow(r, 2); addItem(5);
    } else {
      playerBalls = 12; movesLeft = 9;
      addBrick(3, 2, 280, { sw: 4, sh: 3, boss: true, vx: 35 });
      for (let c = 0; c < COLS; c++) { addBrick(c, 0, 4, { boom: c % 4 === 1 }); if (c < 2 || c > 7) addBrick(c, 5, 8); }
      addItem(7); addItem(7);
    }
    texts.push({ x: W / 2, y: H * 0.62, t: title, life: 2 });
    hud();
  }

  function endTurn() {
    if (mode === 'def') {
      turnNo++;
      if (turnNo >= DEF_TURNS) return winLv();
      bricks.forEach(b => b.y += cellH);
      items.forEach(it => it.y += cellH);
      addRow(1, 2 + Math.floor(turnNo * 0.6));
      if (turnNo % 2 === 0) addItem(5);
      if (bricks.some(b => b.y + b.h / 2 > shooter.y - 30)) loseLv();
    } else if (mode === 'boss' && movesLeft > 0 && movesLeft % 3 === 0) {
      for (let c = 0; c < COLS; c += 2) if (!bricks.some(b => !b.boss && Math.abs(b.y - (gridTop + 6.5 * cellH)) < 2 && Math.abs(b.x - (gridLeft + (c + 0.5) * cellW)) < 2)) addBrick(c, 6, 5);
      addItem(8);
    }
  }

  function showMenu() {
    state = 'menu'; balls = []; queued = 0; recalling = false; isDrag = false;
    endEl.style.display = 'flex'; etitleEl.textContent = 'CHỌN CHẾ ĐỘ';
    esubEl.innerHTML = Object.entries(MODES).map(([k, m]) => `<button data-mode="${k}" style="display:block;width:240px;margin:6px auto;padding:8px;border:1.5px solid #c7d2fe;border-radius:12px;background:#fff;color:#1e293b;cursor:pointer"><b>${m.t}</b><br><small>${m.d}${m.gold ? ` · +${m.gold} vàng` : ''}</small></button>`).join('');
    nextBtn.style.display = 'none';
  }
  function showEnd(title, html, btn) {
    endEl.style.display = 'flex'; etitleEl.textContent = title;
    esubEl.innerHTML = `${html}<br><button data-mode="menu" style="margin-top:10px;border:none;background:none;color:#2563eb;font-weight:800;text-decoration:underline;cursor:pointer">☰ Chọn chế độ khác</button>`;
    nextBtn.textContent = btn; nextBtn.style.display = '';
  }

  function addGold(g) {
    money = Math.max(0, money + g);
    wallet();
    if (typeof recordLeaderboardWin === 'function') recordLeaderboardWin(tab, g);
  }

  function winLv() {
    if (state === 'win' || state === 'lose') return;
    state = 'win'; balls = []; queued = 0; recalling = false;
    const g = mode === 'work' ? BB_GOLD[level - 1] || 10 : MODES[mode].gold;
    addGold(g);
    const last = mode === 'work' && level >= BB_MAX_LV;
    showEnd(last ? 'PHÁ ĐẢO 10/10! 🏆' : mode === 'work' ? `QUA MÀN ${level}! 🎉` : 'CHIẾN THẮNG! 🎉',
      `<i>${pickF(PRAISE)}</i><br>Thưởng: <b style="color:#d97706">+${g.toLocaleString('vi-VN')} vàng</b><br>Điểm: ${score}${mode === 'work' && !last ? '<br>Màn sau được thêm 1 bóng!' : ''}`,
      last ? 'CHƠI LẠI TỪ MÀN 1' : mode === 'work' ? `VÀO MÀN ${level + 1} ➔` : 'CHƠI LẠI');
    hud();
  }

  function loseLv() {
    if (state === 'win' || state === 'lose') return;
    state = 'lose'; balls = []; queued = 0; recalling = false;
    if (mode === 'work') lives--;
    const why = timed() ? 'HẾT GIỜ! ⏰' : mode === 'def' ? 'THÀNH ĐÃ VỠ! 🧱' : 'HẾT LƯỢT! 💥';
    showEnd(why, `<i>${pickF(TAUNT)}</i><br>${mode !== 'work' ? `Điểm: ${score}` : lives > 0 ? `Còn ${lives}/3 mạng.` : `Bạn dừng ở màn ${level}/10 (${score} điểm).`}`,
      mode !== 'work' ? 'PHỤC THÙ' : lives > 0 ? `CHƠI LẠI (${lives}❤️)` : 'ĐÁNH TỪ MÀN 1');
    hud();
  }

  function brickColor(hp) {
    if (hp <= 2) return ['#38bdf8', '#0284c7'];
    if (hp <= 4) return ['#34d399', '#059669'];
    if (hp <= 6) return ['#facc15', '#ca8a04'];
    if (hp <= 9) return ['#fb923c', '#ea580c'];
    return ['#fb7185', '#e11d48'];
  }

  function dmgBrick(b, d) {
    if (b.hp <= 0) return;
    d = Math.min(d, b.hp);
    b.hp -= d; b.flash = 0.1; score += 10 * d;
    if (b.hp <= 0) {
      score += 25;
      for (let i = 0; i < 6; i++) particles.push({ x: b.x, y: b.y, vx: rndF(-110, 110), vy: rndF(-110, 110), r: 3, color: '#38bdf8', life: 0.35 });
      const word = { 5: 'Ngon! x5', 12: 'Quá đã! x12', 20: 'HỦY DIỆT! x20', 30: 'THẦN THÁNH! x30' }[++turnKills];
      if (word) texts.push({ x: W / 2, y: H * 0.6, t: word, life: 1 });
      if (b.boom) {
        texts.push({ x: b.x, y: b.y, t: '💥', life: 0.5 });
        bricks.forEach(n => { if (n !== b && Math.abs(n.x - b.x) < cellW * 1.6 && Math.abs(n.y - b.y) < cellH * 1.6) dmgBrick(n, 4); });
      }
    }
  }

  function update(dt) {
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
        queued--; fireTimer = 0.06;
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
      const sub = 3;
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
              it.used = true;
              bricks.forEach(b => { if (Math.hypot(b.x - it.x, b.y - it.y) < cellW * 2.2) dmgBrick(b, 2); });
            }
          }
          for (const b of bricks) {
            if (b.hp <= 0) continue;
            const cx = Math.max(b.x - b.w / 2, Math.min(ball.x, b.x + b.w / 2));
            const cy = Math.max(b.y - b.h / 2, Math.min(ball.y, b.y + b.h / 2));
            const dx = ball.x - cx, dy = ball.y - cy;
            if (dx * dx + dy * dy < ball.r * ball.r) {
              if (Math.abs(dx) > Math.abs(dy)) ball.vx = -ball.vx; else ball.vy = -ball.vy;
              dmgBrick(b, 1); break;
            }
          }
        }
        if (rm) balls.splice(i, 1);
      }
      bricks = bricks.filter(b => b.hp > 0);
      items = items.filter(it => !it.used);
      if (queued === 0 && balls.length === 0) state = 'aim';
    }
    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);
    bricks.forEach(b => { if (b.flash > 0) b.flash -= dt; });
    bricks = bricks.filter(b => b.hp > 0);
    if (mode === 'score') {
      if (score >= TARGET) winLv();
      else if (!bricks.length) wave();
    } else if (mode === 'boss' ? !bricks.some(b => b.boss) : mode !== 'def' && !bricks.length) winLv();
    if (inTurn && state === 'aim') { inTurn = false; endTurn(); }
    if (timed() ? timeLeft <= 0 : mode !== 'def' && state === 'aim' && movesLeft <= 0) loseLv();
    hud();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    bricks.forEach(b => {
      const [c1, c2] = brickColor(b.hp);
      ctx.fillStyle = b.flash > 0 ? '#fff' : c1;
      const rx = b.x - b.w / 2, ry = b.y - b.h / 2, rr = Math.min(5, b.w / 2, b.h / 2); ctx.beginPath(); ctx.moveTo(rx + rr, ry); ctx.arcTo(rx + b.w, ry, rx + b.w, ry + b.h, rr); ctx.arcTo(rx + b.w, ry + b.h, rx, ry + b.h, rr); ctx.arcTo(rx, ry + b.h, rx, ry, rr); ctx.arcTo(rx, ry, rx + b.w, ry, rr); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c2; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.boss ? `👹 ${Math.ceil(b.hp)}` : b.boom ? `💣${b.hp}` : b.hp, b.x, b.y + 0.5);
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
    balls.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(shooter.x, shooter.y, 10, 0, Math.PI * 2); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    particles.forEach(p => { ctx.globalAlpha = Math.max(0, p.life / 0.35); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    ctx.font = '900 17px sans-serif'; ctx.textAlign = 'center';
    texts.forEach(t => { ctx.globalAlpha = Math.min(1, t.life * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.strokeText(t.t, t.x, t.y); ctx.fillStyle = '#7c3aed'; ctx.fillText(t.t, t.x, t.y); });
    ctx.globalAlpha = 1;
  }

  function loop(ts) {
    if (!bbRunning || !document.getElementById('bb-canvas')) { bbStop(); return; }
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.033, (ts - lastTime) / 1000); lastTime = ts;
    update(dt); draw();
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
    if (canShoot()) { if (!timed()) movesLeft--; state = 'firing'; queued = playerBalls; fireTimer = 0; turnKills = 0; inTurn = true; started = true; hud(); }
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
  esubEl.onclick = e => {
    const k = e.target.closest('[data-mode]')?.dataset.mode;
    if (!k) return;
    if (k === 'menu') return showMenu();
    mode = k; level = 1; lives = BB_MAX_LIVES; score = 0; playerBalls = BB_START_BALLS;
    nextBtn.style.display = ''; genLevel(1);
  };
  document.getElementById('bb-menu').onclick = showMenu;
  nextBtn.onclick = () => {
    if (mode !== 'work') { score = 0; return genLevel(1); }
    if (state === 'win') { if (level >= BB_MAX_LV) { level = 1; lives = BB_MAX_LIVES; score = 0; playerBalls = BB_START_BALLS; } else { level++; playerBalls++; } }
    else if (state === 'lose' && lives <= 0) { level = 1; lives = BB_MAX_LIVES; score = 0; playerBalls = BB_START_BALLS; }
    genLevel(level);
  };

  bbRunning = true; showMenu();
  bbRaf = requestAnimationFrame(loop);
}
