/* BẮN BÓNG SẮC MÀU: chơi đơn 10 màn, nhận vàng theo màn */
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
      bricks.forEach(b => { b.x = gridLeft + (b.x - gridLeft) * sx; b.y = gridTop + (b.y - gridTop) * sy; b.w = cellW - 3; b.h = cellH - 3; });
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
  const MAPS = [
    ['0110000110','1111001111','1111111111','1100110011','1111001111','0111111110','0011111100'],
    ['0011001100','0111111110','1110000111','1100000011','1110000111','0111001110','0011001100'],
    ['1100000011','1111111111','1110110111','1111111111','0111001110','0111111110','0011001100'],
    ['0001111000','0011001100','0110000110','1111111111','1100000011','1100000011','1100000011'],
    ['0111111110','1100000011','0111111000','0000111110','1100000011','0111111110','0000000000'],
  ];

  let level = 1, lives = BB_MAX_LIVES, score = 0, playerBalls = BB_START_BALLS;
  let movesLeft = 10, state = 'aim', balls = [], particles = [], texts = [];
  let queued = 0, fireTimer = 0, recalling = false, isDrag = false, aimAngle = -Math.PI / 2, lastTime = 0;

  const rndF = (a, b) => Math.random() * (b - a) + a;
  const pickF = a => a[Math.floor(Math.random() * a.length)];

  function hud() {
    $('#bb-lv').textContent = `${level}/${BB_MAX_LV}`;
    $('#bb-goal').textContent = bricks.length;
    $('#bb-limit').textContent = movesLeft;
    $('#bb-score').textContent = score;
    $('#bb-bcount').textContent = playerBalls;
    $('#bb-lives').textContent = lives > 0 ? '❤️'.repeat(lives) + '🖤'.repeat(BB_MAX_LIVES - lives) : '🖤🖤🖤';
    recallBtn.disabled = !(state === 'firing' && balls.length > 0 && !recalling);
  }

  function genLevel(lv) {
    bricks = []; items = []; balls = []; particles = []; texts = [];
    queued = 0; recalling = false; endEl.style.display = 'none';
    const grid = MAPS[(lv - 1) % MAPS.length];
    const baseHp = Math.max(2, Math.floor(1 + lv * 1.4));
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === '1') {
          bricks.push({
            x: gridLeft + c * cellW + cellW / 2, y: gridTop + (r + 1) * cellH + cellH / 2,
            w: cellW - 3, h: cellH - 3, hp: baseHp + (r === 0 ? 1 : 0), flash: 0
          });
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      const info = pickF(ITEMS);
      items.push({ x: gridLeft + rndF(1.5, COLS - 1.5) * cellW, y: gridTop + (grid.length + 0.5) * cellH, r: 12, ...info, used: false });
    }
    movesLeft = Math.max(9, Math.floor(8 + bricks.length * 0.28 + lv * 0.4));
    state = 'aim'; hud();
  }

  function addGold(g) {
    money = Math.max(0, money + g);
    wallet();
    if (typeof recordLeaderboardWin === 'function') recordLeaderboardWin(tab, g);
  }

  function winLv() {
    if (state === 'win') return;
    state = 'win'; balls = []; recalling = false;
    const g = BB_GOLD[level - 1] || 10;
    addGold(g);
    endEl.style.display = 'flex';
    if (level >= BB_MAX_LV) {
      etitleEl.textContent = 'PHÁ ĐẢO 10/10! 🏆';
      esubEl.innerHTML = `Thưởng: <b style="color:#d97706">+${g.toLocaleString('vi-VN')} vàng</b><br>Tổng điểm: ${score}`;
      nextBtn.textContent = 'CHƠI LẠI TỪ MÀN 1';
    } else {
      etitleEl.textContent = `QUA MÀN ${level}! 🎉`;
      esubEl.innerHTML = `Thưởng: <b style="color:#d97706">+${g.toLocaleString('vi-VN')} vàng</b><br>Thưởng +1 bóng màn sau!`;
      nextBtn.textContent = `VÀO MÀN ${level + 1} ➔`;
    }
    hud();
  }

  function loseLv() {
    if (state === 'lose') return;
    lives--; state = 'lose'; balls = []; recalling = false;
    endEl.style.display = 'flex'; hud();
    if (lives <= 0) {
      etitleEl.textContent = 'HẾT 3 LƯỢT THỬ! 💀';
      esubEl.textContent = `Bạn dừng ở Màn ${level}/10 (${score} điểm).`;
      nextBtn.textContent = 'ĐÁNH TỪ MÀN 1';
    } else {
      etitleEl.textContent = 'HẾT LƯỢT RỒI! 💥';
      esubEl.textContent = `Còn ${lives}/3 lượt thử. Thử lại màn này nhé!`;
      nextBtn.textContent = `CHƠI LẠI (${lives}❤️)`;
    }
  }

  function brickColor(hp) {
    if (hp <= 2) return ['#38bdf8', '#0284c7'];
    if (hp <= 4) return ['#34d399', '#059669'];
    if (hp <= 6) return ['#facc15', '#ca8a04'];
    if (hp <= 9) return ['#fb923c', '#ea580c'];
    return ['#fb7185', '#e11d48'];
  }

  function dmgBrick(b, d) {
    b.hp -= d; b.flash = 0.1; score += 10 * d;
    if (b.hp <= 0) {
      score += 25;
      for (let i = 0; i < 6; i++) particles.push({ x: b.x, y: b.y, vx: rndF(-110, 110), vy: rndF(-110, 110), r: 3, color: '#38bdf8', life: 0.35 });
    }
  }

  function update(dt) {
    if (state === 'firing' && queued > 0 && !recalling) {
      fireTimer -= dt;
      if (fireTimer <= 0) {
        const sp = 540 + level * 15;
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
    if (bricks.length === 0 && state !== 'win') winLv();
    else if (state === 'aim' && movesLeft <= 0 && bricks.length > 0) loseLv();
    hud();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    bricks.forEach(b => {
      const [c1, c2] = brickColor(b.hp);
      ctx.fillStyle = b.flash > 0 ? '#fff' : c1;
      const rx = b.x - b.w / 2, ry = b.y - b.h / 2, rr = Math.min(5, b.w / 2, b.h / 2); ctx.beginPath(); ctx.moveTo(rx + rr, ry); ctx.arcTo(rx + b.w, ry, rx + b.w, ry + b.h, rr); ctx.arcTo(rx + b.w, ry + b.h, rx, ry + b.h, rr); ctx.arcTo(rx, ry + b.h, rx, ry, rr); ctx.arcTo(rx, ry, rx + b.w, ry, rr); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c2; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.hp, b.x, b.y + 0.5);
    });
    items.forEach(it => {
      ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2); ctx.fillStyle = it.bg; ctx.fill();
      ctx.strokeStyle = it.color; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.icon, it.x, it.y + 1);
    });
    if (state === 'aim' && isDrag) {
      ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(37,99,235,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(shooter.x, shooter.y);
      ctx.lineTo(shooter.x + Math.cos(aimAngle) * 200, shooter.y + Math.sin(aimAngle) * 200);
      ctx.stroke(); ctx.restore();
    }
    balls.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(shooter.x, shooter.y, 10, 0, Math.PI * 2); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    particles.forEach(p => { ctx.globalAlpha = Math.max(0, p.life / 0.35); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); });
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
    if (state !== 'aim') return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    isDrag = true;
    aimAngle = getAng(e);
  };
  const onMove = e => {
    if (!isDrag || state !== 'aim') return;
    e.preventDefault();
    aimAngle = getAng(e);
  };
  const onUp = () => {
    if (!isDrag) return; isDrag = false;
    if (state === 'aim' && movesLeft > 0) { movesLeft--; state = 'firing'; queued = playerBalls; fireTimer = 0; hud(); }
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
    if (state === 'win') { if (level >= BB_MAX_LV) { level = 1; lives = BB_MAX_LIVES; score = 0; playerBalls = BB_START_BALLS; } else { level++; playerBalls++; } }
    else if (state === 'lose' && lives <= 0) { level = 1; lives = BB_MAX_LIVES; score = 0; playerBalls = BB_START_BALLS; }
    genLevel(level);
  };

  bbRunning = true; genLevel(1);
  bbRaf = requestAnimationFrame(loop);
}
