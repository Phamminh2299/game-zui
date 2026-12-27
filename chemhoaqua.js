/* CHÉM HOA QUẢ: chơi đơn 10 màn, quả dừa xanh 2 máu, trái tim hiếm khi còn 1 mạng */
let chqRunning = false, chqState = 'idle', chqLevel = 1, chqLives = 3, chqMissed = 0;
let chqScore = 0, chqLevelScore = 0, chqSliced = 0, chqTime = 30, chqRaf = null, chqCleanup = null;
const CHQ_GOLD = [10, 20, 30, 40, 50, 60, 200, 400, 600, 1000];
const CHQ_MAX_LV = 10, CHQ_MAX_LIVES = 3, CHQ_MAX_MISS = 3;

const CHQ_FRUITS = [
  { icon: '🍉', color: '#ef4444', juice: '#f87171', pts: 15 },
  { icon: '🍊', color: '#f97316', juice: '#fb923c', pts: 10 },
  { icon: '🍎', color: '#dc2626', juice: '#fca5a5', pts: 10 },
  { icon: '🍓', color: '#e11d48', juice: '#fb7185', pts: 12 },
  { icon: '🍋', color: '#eab308', juice: '#fde047', pts: 10 },
  { icon: '🍇', color: '#9333ea', juice: '#c084fc', pts: 14 },
  { icon: '🍍', color: '#d97706', juice: '#fcd34d', pts: 18 },
  { icon: '🥝', color: '#16a34a', juice: '#86efac', pts: 12 },
];

const CHQ_CFGS = [
  { mode: 'count', target: 12, time: 30, spawnMin: 0.9, spawnMax: 1.35, bombProb: 0.1, cocoProb: 0.12, desc: 'Chém đủ 12 hoa quả — làm quen với quả Dừa xanh 2 máu' },
  { mode: 'score', target: 220, time: 32, spawnMin: 0.85, spawnMax: 1.25, bombProb: 0.14, cocoProb: 0.15, desc: 'Đạt 220 điểm trong 32 giây (đừng để lọt 3 quả!)' },
  { mode: 'count', target: 18, time: 32, spawnMin: 0.75, spawnMax: 1.15, bombProb: 0.16, cocoProb: 0.16, desc: 'Chém đủ 18 hoa quả trong 32 giây' },
  { mode: 'score', target: 360, time: 35, spawnMin: 0.7, spawnMax: 1.1, bombProb: 0.18, cocoProb: 0.18, desc: 'Đạt 360 điểm trong 35 giây' },
  { mode: 'count', target: 25, time: 34, spawnMin: 0.65, spawnMax: 1.0, bombProb: 0.2, cocoProb: 0.2, desc: 'Chém đủ 25 hoa quả trong 34 giây' },
  { mode: 'score', target: 500, time: 36, spawnMin: 0.6, spawnMax: 0.95, bombProb: 0.22, cocoProb: 0.22, desc: 'Đạt 500 điểm trong 36 giây' },
  { mode: 'count', target: 32, time: 36, spawnMin: 0.55, spawnMax: 0.88, bombProb: 0.24, cocoProb: 0.22, desc: 'Chém đủ 32 hoa quả trong 36 giây' },
  { mode: 'score', target: 680, time: 38, spawnMin: 0.5, spawnMax: 0.82, bombProb: 0.26, cocoProb: 0.24, desc: 'Đạt 680 điểm trong 38 giây' },
  { mode: 'count', target: 38, time: 38, spawnMin: 0.48, spawnMax: 0.75, bombProb: 0.28, cocoProb: 0.25, desc: 'Chém đủ 38 hoa quả trong 38 giây' },
  { mode: 'score', target: 900, time: 42, spawnMin: 0.42, spawnMax: 0.68, bombProb: 0.3, cocoProb: 0.28, desc: 'TRÙM CUỐI: Đạt 900 điểm — mưa bom & dừa xanh!' },
];

function chqStop() {
  chqRunning = false;
  if (chqRaf) { cancelAnimationFrame(chqRaf); chqRaf = null; }
  if (chqCleanup) { chqCleanup(); chqCleanup = null; }
}

function chemhoaqua() {
  chqStop();
  dl = 0; clearTimeout(timer);
  $('#res').innerHTML = '';
  $('#app').innerHTML = `
    <div id="chq-wrap" style="position:relative;width:100%;max-width:390px;height:520px;margin:0 auto;background:linear-gradient(180deg,#fffbeb,#fef3c7);border:2px solid #f59e0b55;border-radius:18px;display:flex;flex-direction:column;overflow:hidden;color:#1e293b;box-shadow:0 10px 28px rgba(30,41,59,.18)">
      <div style="display:grid;grid-template-columns:1fr 1.3fr 1fr;align-items:center;padding:6px 10px;background:rgba(255,255,255,.94);border-bottom:1.5px solid #fde68a;font-size:11px;gap:4px">
        <div style="display:flex;flex-direction:column"><span style="font-size:9px;color:#64748b;font-weight:700">MÀN</span><b id="chq-lv" style="font-size:14px;color:#ea580c">1/10</b></div>
        <div style="display:flex;flex-direction:column;align-items:center"><span id="chq-glbl" style="font-size:9px;color:#64748b;font-weight:700">MỤC TIÊU</span><b id="chq-goal" style="font-size:14px;color:#d97706">0/12</b></div>
        <div style="display:flex;flex-direction:column;align-items:flex-end"><span style="font-size:9px;color:#64748b;font-weight:700">THỜI GIAN</span><b id="chq-time" style="font-size:14px;color:#e11d48">30.0</b></div>
      </div>
      <div id="chq-cwrap" style="position:relative;flex:1;min-height:0;width:100%;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;background:radial-gradient(circle at 20% 15%,rgba(255,255,255,.9) 0%,transparent 45%),linear-gradient(180deg,#fffdf5 0%,#fef3c7 100%)">
        <canvas id="chq-canvas" style="display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none"></canvas>
        <div id="chq-freeze" style="position:absolute;inset:0;background:rgba(56,189,248,.16);pointer-events:none;opacity:0;transition:opacity .25s"></div>
        <div id="chq-end" style="position:absolute;inset:0;background:rgba(255,251,235,.93);backdrop-filter:blur(6px);display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;z-index:20">
          <div id="chq-etitle" style="font-size:24px;font-weight:900;color:#ea580c;margin-bottom:8px">THẮNG MÀN!</div>
          <div id="chq-esub" style="font-size:13px;color:#334155;font-weight:700;line-height:1.5;margin-bottom:14px"></div>
          <button id="chq-next" class="on big" style="background:linear-gradient(135deg,#ea580c,#e11d48);color:#fff;border:none;padding:11px 28px;border-radius:99px;font-weight:900;cursor:pointer">MÀN TIẾP</button>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 12px;background:rgba(255,255,255,.95);border-top:1.5px solid #fde68a;font-size:11px;font-weight:700">
        <span><span id="chq-lives">❤️❤️❤️</span> | <b style="color:#e11d48">Lỡ: <span id="chq-miss">0</span>/3</b></span>
        <span><b id="chq-score" style="color:#ea580c">0</b>đ | Combo: <b id="chq-combo" style="color:#0284c7">0</b></span>
      </div>
    </div>
  `;

  const canvas = document.getElementById('chq-canvas');
  const ctx = canvas.getContext('2d');
  const cwrap = document.getElementById('chq-cwrap');
  const freezeEl = document.getElementById('chq-freeze');
  const endEl = document.getElementById('chq-end');
  const etitleEl = document.getElementById('chq-etitle');
  const esubEl = document.getElementById('chq-esub');
  const nextBtn = document.getElementById('chq-next');

  let W = 360, H = 430;
  function resize() {
    const r = cwrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(200, r.width || 360); H = Math.max(240, r.height || 430);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let entities = [], halves = [], particles = [], texts = [], trail = [];
  let isSlicing = false, spawnTimer = 0.25, freezeTimer = 0, comboCount = 0, comboTimer = 0;
  let shake = 0, lastTime = 0, boomData = null;
  const rndF = (a, b) => Math.random() * (b - a) + a;
  const pickF = a => a[Math.floor(Math.random() * a.length)];

  chqLevel = 1; chqLives = CHQ_MAX_LIVES; chqScore = 0; chqRunning = true;

  function hud() {
    const cfg = CHQ_CFGS[chqLevel - 1];
    $('#chq-lv').textContent = `${chqLevel}/${CHQ_MAX_LV}`;
    $('#chq-score').textContent = chqScore;
    $('#chq-combo').textContent = comboCount;
    $('#chq-miss').textContent = chqMissed;
    $('#chq-lives').textContent = chqLives > 0 ? '❤️'.repeat(chqLives) + '🖤'.repeat(CHQ_MAX_LIVES - chqLives) : '🖤🖤🖤';
    $('#chq-time').textContent = Math.max(0, chqTime).toFixed(1);
    if (cfg.mode === 'count') {
      $('#chq-glbl').textContent = 'ĐÃ CHÉM';
      $('#chq-goal').textContent = `${chqSliced}/${cfg.target}`;
    } else {
      $('#chq-glbl').textContent = 'ĐIỂM MÀN';
      $('#chq-goal').textContent = `${chqLevelScore}/${cfg.target}`;
    }
  }

  function startLv(lv) {
    const cfg = CHQ_CFGS[lv - 1];
    chqLevel = lv; chqMissed = 0; chqLevelScore = 0; chqSliced = 0; chqTime = cfg.time;
    entities = []; halves = []; particles = []; texts = []; trail = [];
    spawnTimer = 0.25; freezeTimer = 0; comboCount = 0; comboTimer = 0; shake = 0; boomData = null;
    freezeEl.style.opacity = '0'; endEl.style.display = 'none'; chqState = 'play';
    hud();
  }

  function spawnText(x, y, txt, color = '#0f172a', size = 15, rot = 0) {
    texts.push({ x, y, txt, color, size, rot, life: 0.85, maxLife: 0.85, vy: -52 });
  }
  function spawnJuice(x, y, color, count = 12, speedMax = 210) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = rndF(70, speedMax);
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, r: rndF(2.8, 5.5), color, life: rndF(0.32, 0.7), maxLife: 0.7 });
    }
  }
  function spawnWave() {
    const cfg = CHQ_CFGS[chqLevel - 1];
    const count = Math.random() < 0.35 + chqLevel * 0.04 ? (Math.random() < 0.35 ? 3 : 2) : 1;
    for (let i = 0; i < count; i++) {
      const x = rndF(40, W - 40), y = H + 26;
      const vx = (W / 2 - x) * rndF(0.25, 0.65) + rndF(-32, 32);
      const vy = -rndF(H * 1.15, H * 1.38);
      const roll = Math.random();
      let type = 'fruit', hp = 1, info = pickF(CHQ_FRUITS);
      const heartProb = (chqLives === 1) ? 0.04 : 0;
      if (roll < cfg.bombProb) { type = 'bomb'; info = { icon: '💣', color: '#1e293b', juice: '#64748b', pts: 0 }; }
      else if (roll < cfg.bombProb + cfg.cocoProb) { type = 'coconut'; hp = 2; info = { icon: 'coconut', color: '#15803d', juice: '#f8fafc', pts: 25 }; }
      else if (roll < cfg.bombProb + cfg.cocoProb + 0.06) { type = 'freeze'; info = { icon: '❄️', color: '#0284c7', juice: '#7dd3fc', pts: 15 }; }
      else if (heartProb > 0 && roll < cfg.bombProb + cfg.cocoProb + 0.06 + heartProb) { type = 'heart'; info = { icon: '❤️', color: '#e11d48', juice: '#fda4af', pts: 0 }; }
      entities.push({ x, y, vx, vy, r: type === 'bomb' ? 23 : 26, rot: rndF(0, Math.PI * 2), vrot: rndF(-2.8, 2.8), type, hp, hitCooldown: 0, ...info, sliced: false });
    }
  }

  function addGold(g) {
    money = Math.max(0, money + g);
    wallet();
    if (typeof recordLeaderboardWin === 'function') recordLeaderboardWin(tab, g);
  }

  function winLv() {
    if (chqState !== 'play') return;
    chqState = 'win'; freezeEl.style.opacity = '0';
    const g = CHQ_GOLD[chqLevel - 1] || 10;
    addGold(g);
    endEl.style.display = 'flex';
    if (chqLevel >= CHQ_MAX_LV) {
      etitleEl.textContent = 'PHÁ ĐẢO 10/10! 🏆';
      esubEl.innerHTML = `Thưởng: <b style="color:#d97706">+${g.toLocaleString('vi-VN')} vàng</b><br>Tổng điểm: ${chqScore}`;
      nextBtn.textContent = 'CHƠI LẠI TỪ MÀN 1';
    } else {
      etitleEl.textContent = `QUA MÀN ${chqLevel}! 🎉`;
      esubEl.innerHTML = `Thưởng: <b style="color:#d97706">+${g.toLocaleString('vi-VN')} vàng</b><br>Màn ${chqLevel + 1}: ${CHQ_CFGS[chqLevel].desc}`;
      nextBtn.textContent = `VÀO MÀN ${chqLevel + 1} ➔`;
    }
  }

  function loseLv(msg) {
    if (chqState !== 'play' && chqState !== 'exploding') return;
    chqLives--; chqState = 'lose'; freezeEl.style.opacity = '0';
    endEl.style.display = 'flex'; hud();
    if (chqLives <= 0) {
      etitleEl.textContent = 'HẾT 3 LƯỢT THỬ! 💀';
      esubEl.textContent = `${msg || 'Hết giờ rồi!'} Dừng ở Màn ${chqLevel}/10.`;
      nextBtn.textContent = 'ĐÁNH TỪ MÀN 1';
    } else {
      etitleEl.textContent = 'THUA MÀN RỒI! 💥';
      esubEl.textContent = `${msg || 'Hết giờ rồi!'} Còn ${chqLives}/3 lượt thử.`;
      nextBtn.textContent = `CHƠI LẠI (${chqLives}❤️)`;
    }
  }

  function sliceEntity(e, angle) {
    if (e.hitCooldown > 0) return;
    if (e.type === 'bomb') {
      e.sliced = true; chqState = 'exploding'; isSlicing = false;
      boomData = { x: e.x, y: e.y, t: 0, exploded: false, flash: 0 };
      return;
    }
    if (e.type === 'coconut' && e.hp > 1) {
      e.hp -= 1; e.hitCooldown = 0.24; e.vy = Math.min(e.vy, -H * 0.44);
      spawnJuice(e.x, e.y, '#e2e8f0', 8, 150);
      spawnText(e.x, e.y - 26, 'NỨT! (1)', '#15803d', 15);
      return;
    }
    e.sliced = true;
    if (e.type === 'freeze') {
      freezeTimer = 4.0; freezeEl.style.opacity = '1';
      spawnJuice(e.x, e.y, '#38bdf8', 16);
      spawnText(e.x, e.y - 10, 'ĐÓNG BĂNG! ❄️', '#0284c7', 15);
    } else if (e.type === 'heart') {
      if (chqLives < CHQ_MAX_LIVES) chqLives++;
      spawnJuice(e.x, e.y, '#fb7185', 18);
      spawnText(e.x, e.y - 12, '+1 MẠNG! ❤️', '#e11d48', 18);
      hud(); return;
    } else spawnJuice(e.x, e.y, e.juice, 12);

    comboCount++; comboTimer = 0.85;
    let pts = e.pts + (comboCount >= 2 ? comboCount * 4 : 0);
    if (comboCount >= 2) spawnText(Math.max(55, Math.min(W - 55, e.x)), Math.max(36, e.y - 22), `COMBO x${comboCount}!`, '#e11d48', 15);
    chqScore += pts; chqLevelScore += pts; chqSliced++;

    const perp = angle + Math.PI / 2;
    [-1, 1].forEach(dir => halves.push({
      x: e.x + Math.cos(perp) * dir * 6, y: e.y + Math.sin(perp) * dir * 6,
      vx: e.vx * 0.4 + Math.cos(perp) * dir * rndF(85, 135), vy: e.vy * 0.35 - rndF(30, 80),
      rot: e.rot, vrot: dir * rndF(4, 7), icon: e.icon, type: e.type, dir, life: 0.85
    }));
    hud();
    const cfg = CHQ_CFGS[chqLevel - 1];
    if ((cfg.mode === 'count' && chqSliced >= cfg.target) || (cfg.mode === 'score' && chqLevelScore >= cfg.target)) winLv();
  }

  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy;
    let t = len ? ((px - x1) * dx + (py - y1) * dy) / len : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function drawGreenCoconut(cracked) {
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(3, -28, 7, -30); ctx.stroke();
    const grad = ctx.createRadialGradient(-7, -6, 3, 0, 2, 26);
    grad.addColorStop(0, '#86efac'); grad.addColorStop(0.45, '#22c55e'); grad.addColorStop(1, '#15803d');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.ellipse(0, 2, 20, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#14532d'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.32)'; ctx.beginPath(); ctx.ellipse(-7, -6, 4.5, 9, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#166534'; ctx.beginPath();
    ctx.moveTo(-10, -16); ctx.lineTo(-4, -21); ctx.lineTo(0, -17); ctx.lineTo(4, -21); ctx.lineTo(10, -16); ctx.lineTo(6, -12); ctx.lineTo(-6, -12); ctx.closePath(); ctx.fill();
    if (cracked) {
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.4; ctx.beginPath();
      ctx.moveTo(-11, -3); ctx.lineTo(-3, 2); ctx.lineTo(4, -4); ctx.lineTo(12, 3); ctx.stroke();
    }
  }

  function update(dt) {
    if (chqState === 'exploding' && boomData) {
      boomData.t += dt;
      if (!boomData.exploded && boomData.t >= 0.4) {
        boomData.exploded = true; boomData.flash = 1; shake = 16;
        spawnJuice(boomData.x, boomData.y, '#ef4444', 28, 300);
        spawnJuice(boomData.x, boomData.y, '#f97316', 20, 240);
        spawnText(boomData.x, boomData.y - 10, 'BÙM!! 💥', '#dc2626', 34);
      }
      if (boomData.flash > 0) boomData.flash = Math.max(0, boomData.flash - dt * 2.5);
      if (shake > 0) shake = Math.max(0, shake - dt * 24);
      particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt; });
      particles = particles.filter(p => p.life > 0);
      texts.forEach(t => { t.y += t.vy * dt * 0.4; t.life -= dt * 0.7; });
      texts = texts.filter(t => t.life > 0);
      if (boomData.t >= 1.15) loseLv('Chém trúng bom rồi! 💣');
      return;
    }
    if (chqState !== 'play') return;
    const slow = freezeTimer > 0 ? 0.45 : 1;
    if (freezeTimer > 0) { freezeTimer -= dt; if (freezeTimer <= 0) { freezeTimer = 0; freezeEl.style.opacity = '0'; } }
    chqTime -= dt;
    if (chqTime <= 0) { chqTime = 0; loseLv('Hết giờ rồi!'); return; }
    if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) comboCount = 0; }
    spawnTimer -= dt * (freezeTimer > 0 ? 0.65 : 1);
    if (spawnTimer <= 0) { spawnWave(); const cfg = CHQ_CFGS[chqLevel - 1]; spawnTimer = rndF(cfg.spawnMin, cfg.spawnMax); }
    const g = H * 1.45;
    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      if (e.hitCooldown > 0) e.hitCooldown -= dt;
      e.x += e.vx * dt * slow; e.y += e.vy * dt * slow; e.vy += g * dt * slow; e.rot += e.vrot * dt * slow;
      if (e.sliced) entities.splice(i, 1);
      else if (e.vy > 0 && e.y > H + 52) {
        if (e.type === 'fruit' || e.type === 'coconut') {
          chqMissed++; spawnText(Math.max(40, Math.min(W - 40, e.x)), H - 22, 'LỠ! ❌', '#dc2626', 13);
          if (chqMissed >= CHQ_MAX_MISS) { entities.splice(i, 1); loseLv('Để lọt 3 quả rồi!'); return; }
        }
        entities.splice(i, 1);
      }
    }
    halves.forEach(h => { h.x += h.vx * dt; h.y += h.vy * dt; h.vy += g * 0.9 * dt; h.rot += h.vrot * dt; h.life -= dt; });
    halves = halves.filter(h => h.life > 0);
    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 380 * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);
    texts.forEach(t => { t.y += t.vy * dt; t.life -= dt; });
    texts = texts.filter(t => t.life > 0);
    trail.forEach(t => t.life -= dt);
    trail = trail.filter(t => t.life > 0);
    if (shake > 0) shake = Math.max(0, shake - dt * 28);
    hud();
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate(rndF(-shake, shake), rndF(-shake, shake));
    ctx.clearRect(-25, -25, W + 50, H + 50);
    halves.forEach(h => {
      ctx.save(); ctx.globalAlpha = Math.max(0, h.life / 0.85); ctx.translate(h.x, h.y); ctx.rotate(h.rot);
      ctx.beginPath(); if (h.dir < 0) ctx.rect(-32, -32, 32, 64); else ctx.rect(0, -32, 32, 64); ctx.clip();
      if (h.type === 'coconut') { drawGreenCoconut(false); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(0, 2, 12, 14, 0, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.font = '42px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h.icon, 0, 2); }
      ctx.restore();
    });
    entities.forEach(e => {
      ctx.save(); ctx.translate(e.x, e.y); ctx.save(); ctx.rotate(e.rot);
      if (e.type === 'heart' || e.type === 'freeze') {
        ctx.beginPath(); ctx.arc(0, 0, e.r + 3, 0, Math.PI * 2);
        ctx.fillStyle = e.type === 'heart' ? 'rgba(244,63,94,.28)' : 'rgba(56,189,248,.3)'; ctx.fill();
      }
      if (e.type === 'coconut') drawGreenCoconut(e.hp === 1);
      else { ctx.font = e.type === 'bomb' ? '38px sans-serif' : '42px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.icon, 0, 2); }
      ctx.restore();
      if (e.type === 'coconut') {
        ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.fillStyle = e.hp === 2 ? '#15803d' : '#dc2626'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.hp, 0, 2.5);
      }
      ctx.restore();
    });
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i], r = b.life / 0.16;
        ctx.save(); ctx.strokeStyle = `rgba(234,88,12,${r * .85})`; ctx.lineWidth = r * 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${r})`; ctx.lineWidth = r * 3; ctx.stroke(); ctx.restore();
      }
    }
    particles.forEach(p => { ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    texts.forEach(t => {
      ctx.save(); ctx.globalAlpha = Math.max(0, t.life / t.maxLife); ctx.translate(t.x, t.y);
      ctx.font = `900 ${t.size}px sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeText(t.txt, 0, 0); ctx.fillStyle = t.color; ctx.fillText(t.txt, 0, 0); ctx.restore();
    });
    ctx.restore();
  }

  function loop(ts) {
    if (!chqRunning || !document.getElementById('chq-canvas')) { chqStop(); return; }
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.033, (ts - lastTime) / 1000); lastTime = ts;
    update(dt); draw();
    chqRaf = requestAnimationFrame(loop);
  }
  const getPos = e => {
    const r = canvas.getBoundingClientRect();
    const cx = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
    const cy = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY;
    return { x: cx - r.left, y: cy - r.top };
  };
  const onDown = e => {
    if (chqState !== 'play') return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    isSlicing = true;
    trail = [{ ...getPos(e), life: 0.16 }];
  };
  const onMove = e => {
    if (!isSlicing || chqState !== 'play') return;
    e.preventDefault();
    const p = getPos(e), prev = trail[trail.length - 1];
    if (prev) {
      const ang = Math.atan2(p.y - prev.y, p.x - prev.x);
      for (const en of entities) {
        if (chqState !== 'play') break;
        if (!en.sliced && en.hitCooldown <= 0 && distSeg(en.x, en.y, prev.x, prev.y, p.x, p.y) <= en.r + 5) sliceEntity(en, ang);
      }
    }
    trail.push({ ...p, life: 0.16 });
  };
  const onUp = () => { isSlicing = false; };
  const onResize = () => { if (chqRunning && document.getElementById('chq-canvas')) resize(); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('resize', onResize);
  chqCleanup = () => {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('resize', onResize);
  };

  nextBtn.onclick = () => {
    if (chqState === 'win') { if (chqLevel >= CHQ_MAX_LV) { chqLevel = 1; chqLives = CHQ_MAX_LIVES; chqScore = 0; } else chqLevel++; }
    else if (chqState === 'lose' && chqLives <= 0) { chqLevel = 1; chqLives = CHQ_MAX_LIVES; chqScore = 0; }
    startLv(chqLevel);
  };

  startLv(1);
  chqRaf = requestAnimationFrame(loop);
}
