// 《镜湖茶馆》主程序：选关、双图对照、计时/连击/提示/放大镜、胜负结算。
// 逻辑画布 1280×720，按窗口等比缩放居中；两幅画各 560×430 并排对照。

import { LEVELS, PANEL_W, PANEL_H, SCORE, MAX_MISTAKES, HINTS_PER_LEVEL } from './config.js';
import { paintScene } from './scenes.js';
import { sndFind, sndMiss, sndHint, sndWin, sndLose, sndClick, sndTick, setMuted, isMuted } from './audio.js';

const W = 1280;
const H = 720;
const LEFT = { x: 36, y: 118 };
const RIGHT = { x: 684, y: 118 };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const G = {
  screen: 'menu', // menu | play | win | lose | clear
  level: 0,
  found: new Set(),
  mistakes: 0,
  hints: HINTS_PER_LEVEL,
  hintId: null,
  hintUntil: 0,
  timeLeft: 0,
  score: 0,
  combo: 0,
  bestCombo: 0,
  magnifier: false,
  mouse: { x: -99, y: -99 },
  marks: [], // {x,y,panel,t} 找对时的扩散圈
  crosses: [], // {x,y,panel,t} 点错的红叉
  floaters: [], // {x,y,text,t,color} 飘分
  particles: [],
  message: '',
  messageUntil: 0,
  stars: loadStars(),
  totalScore: 0,
  lastTickSec: -1,
  startedAt: 0,
};

function loadStars() {
  try {
    const raw = localStorage.getItem('mirror-lake-stars');
    if (raw) return JSON.parse(raw);
  } catch { /* file:// 下可能不可用，忽略 */ }
  return {};
}

function saveStars() {
  try {
    localStorage.setItem('mirror-lake-stars', JSON.stringify(G.stars));
  } catch { /* 忽略 */ }
}

function level() {
  return LEVELS[G.level];
}

function announce(s) {
  statusEl.textContent = s;
}

function startLevel(idx) {
  G.level = idx;
  G.screen = 'play';
  G.found = new Set();
  G.mistakes = 0;
  G.hints = HINTS_PER_LEVEL;
  G.hintId = null;
  G.timeLeft = params.get('fast') ? 9 : level().time;
  G.score = 0;
  G.combo = 0;
  G.bestCombo = 0;
  G.marks = [];
  G.crosses = [];
  G.floaters = [];
  G.particles = [];
  G.message = '';
  G.lastTickSec = -1;
  G.startedAt = performance.now();
  announce(`第 ${idx + 1} 关 ${level().name}：找出 ${level().diffs.length} 处不同`);
}

function remaining() {
  return level().diffs.length - G.found.size;
}

function burst(x, y, color) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 60 + Math.random() * 130;
    G.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 40,
      t: 0,
      life: 0.7 + Math.random() * 0.5,
      color,
      r: 2.5 + Math.random() * 3,
    });
  }
}

function floater(x, y, text, color) {
  G.floaters.push({ x, y, text, color, t: 0 });
}

function say(s, secs = 2.2) {
  G.message = s;
  G.messageUntil = performance.now() + secs * 1000;
}

// 点击某一幅画：panel 为 LEFT/RIGHT，lx/ly 为画内坐标。
function clickPanel(panel, lx, ly) {
  if (G.screen !== 'play') return;
  const sx = panel.x + lx;
  const sy = panel.y + ly;
  let best = null;
  let bestDist = Infinity;
  for (const d of level().diffs) {
    if (G.found.has(d.id)) continue;
    const dist = Math.hypot(lx - d.x, ly - d.y);
    if (dist <= d.r + 8 && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  if (best) {
    G.found.add(best.id);
    G.combo += 1;
    G.bestCombo = Math.max(G.bestCombo, G.combo);
    const gain = SCORE.find + (G.combo - 1) * SCORE.comboStep;
    G.score += gain;
    G.marks.push({ x: best.x, y: best.y, t: 0 });
    burst(sx, sy, '#ffd166');
    floater(sx, sy - 26, `+${gain}`, '#ffe9a8');
    say(`找到了：${best.label}（还剩 ${remaining()} 处）`);
    announce(`找到一处：${best.label}，还剩 ${remaining()} 处`);
    sndFind(G.combo);
    if (G.hintId === best.id) G.hintId = null;
    if (remaining() === 0) winLevel();
  } else {
    // 点到已找到的位置不算错
    const already = level().diffs.some(
      (d) => G.found.has(d.id) && Math.hypot(lx - d.x, ly - d.y) <= d.r + 8,
    );
    if (already) return;
    G.mistakes += 1;
    G.combo = 0;
    G.score = Math.max(0, G.score + SCORE.mistake);
    G.crosses.push({ x: lx, y: ly, panel, t: 0 });
    floater(sx, sy - 22, `${SCORE.mistake}`, '#ff9d8a');
    say(`这里没有不同（失误 ${G.mistakes}/${MAX_MISTAKES}）`);
    sndMiss();
    if (G.mistakes >= MAX_MISTAKES) loseLevel('失误太多次啦');
  }
}

function useHint() {
  if (G.screen !== 'play' || G.hints <= 0) return;
  const left = level().diffs.filter((d) => !G.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  G.hints -= 1;
  G.hintId = pick.id;
  G.hintUntil = performance.now() + 2800;
  G.score = Math.max(0, G.score + SCORE.hint);
  say(`提示：看看发光圈住的地方（${SCORE.hint} 分）`);
  sndHint();
}

function winLevel() {
  const bonus = Math.ceil(G.timeLeft) * SCORE.timeBonusPerSec;
  G.score += bonus;
  G.totalScore += G.score;
  const stars = G.mistakes === 0 && G.hints === HINTS_PER_LEVEL ? 3
    : G.mistakes <= 1 ? 2 : 1;
  G.earnedStars = stars;
  G.timeBonus = bonus;
  if ((G.stars[level().id] || 0) < stars) {
    G.stars[level().id] = stars;
    saveStars();
  }
  const allDone = LEVELS.every((l) => G.stars[l.id]);
  G.screen = allDone && G.level === LEVELS.length - 1 ? 'clear' : 'win';
  burst(W / 2, 300, '#ffd166');
  burst(W / 2 - 220, 340, '#7fd1ae');
  burst(W / 2 + 220, 340, '#f2a7c3');
  announce(`过关！得分 ${G.score}`);
  sndWin();
}

function loseLevel(reason) {
  G.screen = 'lose';
  G.loseReason = reason;
  announce(`失败：${reason}`);
  sndLose();
}

// ---------- 绘制 ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function txt(s, x, y, size, fill, align = 'center', weight = 'bold') {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px "PingFang SC","Microsoft YaHei",sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

let buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(x, y, w, h, 12);
  ctx.fillStyle = opts.disabled ? 'rgba(120,130,125,.35)'
    : hover ? (opts.fillHover || '#2e7d5b') : (opts.fill || '#256b4e');
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(label, x + w / 2, y + h / 2 + 1, opts.size || 20, opts.disabled ? '#c9d2cc' : '#fff8ea');
  if (!opts.disabled) buttons.push({ id, x, y, w, h });
}

function drawPanel(panel, variant, now) {
  ctx.save();
  rr(panel.x - 6, panel.y - 6, PANEL_W + 12, PANEL_H + 12, 14);
  ctx.fillStyle = '#f3e2c2';
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, PANEL_W, PANEL_H);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  paintScene(ctx, level().id, variant);
  // 已找到的标记：双幅同步画圈
  for (const d of level().diffs) {
    if (!G.found.has(d.id)) continue;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffcf3f';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82 + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(192,57,43,.85)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // 对勾小徽标
    ctx.beginPath();
    ctx.arc(d.x + d.r * 0.62, d.y - d.r * 0.62, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#2e9e5b';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(d.x + d.r * 0.62 - 5, d.y - d.r * 0.62);
    ctx.lineTo(d.x + d.r * 0.62 - 1, d.y - d.r * 0.62 + 4);
    ctx.lineTo(d.x + d.r * 0.62 + 6, d.y - d.r * 0.62 - 5);
    ctx.stroke();
  }
  // 提示圈
  if (G.hintId && now < G.hintUntil) {
    const d = level().diffs.find((v) => v.id === G.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 160) * 0.16;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 1.25 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#4dd8ff';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

function drawHeader(now) {
  txt('镜湖茶馆', 40, 46, 40, '#ffe9a8', 'left');
  txt('MIRROR LAKE TEAHOUSE · SPOT THE DIFFERENCE', 42, 80, 14, '#9fc5b2', 'left', 'normal');
  const lv = level();
  txt(`第 ${G.level + 1} / ${LEVELS.length} 关 · ${lv.name}`, W / 2, 38, 27, '#fff8ea');
  txt(`${lv.en} — find ${lv.diffs.length} differences`, W / 2, 70, 15, '#9fc5b2', 'center', 'normal');
  // 右侧状态牌
  const secs = Math.max(0, Math.ceil(G.timeLeft));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const urgent = G.screen === 'play' && secs <= 15;
  rr(980, 16, 264, 78, 14);
  ctx.fillStyle = urgent ? 'rgba(160,50,35,.85)' : 'rgba(20,48,40,.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(`⏱ ${mm}:${ss}`, 1048, 40, 30, urgent ? '#ffe1d6' : '#fff8ea');
  txt(`还剩 ${remaining()} 处`, 1180, 40, 24, '#ffd166');
  txt(`得分 ${G.score}   连击 ×${G.combo}   失误 ${G.mistakes}/${MAX_MISTAKES}`, 1112, 74, 16, '#cfe6da', 'center', 'normal');
  // 时间条
  const frac = Math.max(0, Math.min(1, G.timeLeft / lv.time));
  rr(36, 100, W - 72, 8, 4);
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fill();
  rr(36, 100, (W - 72) * frac, 8, 4);
  ctx.fillStyle = urgent ? '#ff7a5c' : '#ffd166';
  ctx.fill();
  void now;
}

function drawFooter(now) {
  // 进度圆点 + 已找到清单
  const lv = level();
  lv.diffs.forEach((d, i) => {
    const x = 70 + i * 46;
    ctx.beginPath();
    ctx.arc(x, 586, 16, 0, Math.PI * 2);
    ctx.fillStyle = G.found.has(d.id) ? '#2e9e5b' : 'rgba(255,255,255,.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,168,.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(G.found.has(d.id) ? '✓' : '?', x, 587, 17, '#fff8ea');
  });
  txt(`已找到 ${G.found.size} / ${lv.diffs.length}`, 70 + lv.diffs.length * 46 + 8, 586, 19, '#ffe9a8', 'left');
  if (G.message && now < G.messageUntil) {
    txt(G.message, 40, 632, 21, '#eaf6ef', 'left', 'normal');
  } else {
    txt('点任意一幅画里的不同之处 · 错点 3 次或时间到就失败', 40, 632, 19, '#9fc5b2', 'left', 'normal');
  }
  txt('H 提示 · G 放大镜 · R 重开 · M 静音 · Esc 选关', 40, 668, 16, '#7fa392', 'left', 'normal');
  button('hint', 880, 600, 168, 56, `💡 提示 ×${G.hints}`, { disabled: G.hints <= 0 || G.screen !== 'play' });
  button('lens', 1064, 600, 168, 56, G.magnifier ? '🔍 放大镜开' : '🔍 放大镜', {
    fill: G.magnifier ? '#8a6d1f' : '#256b4e',
  });
  button('restart', 880, 560, 168, 34, '↻ 重开本关', { size: 16, fill: '#3a5a4c' });
  button('menu', 1064, 560, 168, 34, '☰ 选关', { size: 16, fill: '#3a5a4c' });
}

function drawMenu(now) {
  txt('镜 湖 茶 馆', W / 2, 92, 68, '#ffe9a8');
  txt('MIRROR LAKE TEAHOUSE — SPOT THE DIFFERENCE', W / 2, 140, 19, '#9fc5b2', 'center', 'normal');
  txt('六个场景 · 每关八处不同 · 共四十八处等你找出来', W / 2, 176, 23, '#eaf6ef');
  txt('左右两幅画几乎一模一样，点出所有不同之处；连击加分，错点三次或时间到就失败。', W / 2, 210, 18, '#b9d8c8', 'center', 'normal');
  LEVELS.forEach((lv, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 70 + col * 396;
    const y = 244 + row * 206;
    const hover = G.mouse.x >= x && G.mouse.x <= x + 372 && G.mouse.y >= y && G.mouse.y <= y + 184;
    rr(x, y, 372, 184, 16);
    ctx.fillStyle = hover ? '#1f4436' : '#18382c';
    ctx.fill();
    ctx.strokeStyle = hover ? '#ffd166' : 'rgba(255,233,168,.45)';
    ctx.lineWidth = hover ? 3.5 : 2;
    ctx.stroke();
    // 场景小预览（真渲染本关左图）
    ctx.save();
    rr(x + 14, y + 14, 200, 128, 10);
    ctx.clip();
    ctx.translate(x + 14, y + 14);
    ctx.scale(200 / PANEL_W, 128 / PANEL_H);
    paintScene(ctx, lv.id, new Set());
    ctx.restore();
    txt(`第 ${i + 1} 关`, x + 232, y + 42, 17, '#9fc5b2', 'left', 'normal');
    txt(lv.name, x + 232, y + 76, 30, '#fff8ea', 'left');
    txt(lv.en, x + 232, y + 106, 15, '#9fc5b2', 'left', 'normal');
    const stars = G.stars[lv.id] || 0;
    txt('★'.repeat(stars) + '☆'.repeat(3 - stars), x + 232, y + 136, 24, '#ffd166', 'left');
    txt(`8 处不同 · ${lv.time} 秒`, x + 16, y + 164, 16, '#b9d8c8', 'left', 'normal');
    buttons.push({ id: `level-${i}`, x, y, w: 372, h: 184 });
  });
  txt('点击任意关卡开始 · 提示每关 3 次 · 放大镜按 G', W / 2, 684, 17, '#7fa392', 'center', 'normal');
  void now;
}

function drawOverlay(now) {
  ctx.fillStyle = 'rgba(10,24,20,.62)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 300;
  const y = 168;
  rr(x, y, 600, 384, 22);
  ctx.fillStyle = '#fdf6e3';
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.stroke();
  if (G.screen === 'lose') {
    txt('😿 就差一点', W / 2, y + 66, 44, '#8a3b2a');
    txt(G.loseReason || '时间到啦', W / 2, y + 118, 24, '#5a6b62', 'center', 'normal');
    txt(`找到 ${G.found.size} / ${level().diffs.length} 处 · 得分 ${G.score}`, W / 2, y + 166, 23, '#33413a');
    const left = level().diffs.filter((d) => !G.found.has(d.id));
    txt(`还没找到：${left.map((d) => d.label).join('、')}`, W / 2, y + 212, 17, '#7a8a80', 'center', 'normal');
    button('retry', W / 2 - 250, y + 262, 236, 62, '↻ 再试一次', { size: 23 });
    button('menu', W / 2 + 14, y + 262, 236, 62, '☰ 回选关', { size: 23, fill: '#3a5a4c' });
    return;
  }
  const clear = G.screen === 'clear';
  txt(clear ? '🏆 全部通关！' : '🎉 过关啦！', W / 2, y + 62, 46, '#256b4e');
  const stars = G.earnedStars || 1;
  for (let i = 0; i < 3; i++) {
    const sx = W / 2 + (i - 1) * 92;
    const pop = 1 + Math.max(0, Math.sin(now / 300 + i)) * 0.06;
    txt(i < stars ? '★' : '☆', sx, y + 130, 64 * pop, i < stars ? '#f2b544' : '#c9c2ae');
  }
  txt(`${level().name} · 8 处不同全部找到`, W / 2, y + 186, 23, '#33413a');
  txt(`剩余时间奖励 +${G.timeBonus || 0} · 最高连击 ×${G.bestCombo} · 失误 ${G.mistakes} 次`, W / 2, y + 224, 19, '#5a6b62', 'center', 'normal');
  txt(`本关得分 ${G.score}`, W / 2, y + 262, 30, '#8a5a2b');
  if (!clear && G.level < LEVELS.length - 1) {
    button('next', W / 2 - 250, y + 296, 236, 62, '下一关 ▶', { size: 23 });
  } else {
    button('menu', W / 2 - 250, y + 296, 236, 62, '☰ 回选关', { size: 23 });
  }
  button('retry', W / 2 + 14, y + 296, 236, 62, '↻ 再玩一次', { size: 23, fill: '#3a5a4c' });
}

// 放大镜：光标处圆形透镜，放大 1.9 倍看细节。
function drawLens() {
  if (!G.magnifier || G.screen !== 'play') return;
  const { x, y } = G.mouse;
  for (const panel of [LEFT, RIGHT]) {
    const lx = x - panel.x;
    const ly = y - panel.y;
    if (lx < 0 || ly < 0 || lx > PANEL_W || ly > PANEL_H) continue;
    const R = 96;
    const zoom = 1.9;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#f3e2c2';
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
    ctx.translate(x, y);
    ctx.scale(zoom, zoom);
    ctx.translate(-lx, -ly);
    paintScene(ctx, level().id, panel === RIGHT ? new Set(level().diffs.map((d) => d.id)) : new Set());
    for (const d of level().diffs) {
      if (!G.found.has(d.id)) continue;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffcf3f';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    ctx.stroke();
    line2(x + R * 0.72, y + R * 0.72, x + R * 1.18, y + R * 1.18, '#8a5a2b', 13);
  }
}

function line2(x1, y1, x2, y2, stroke, w) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawFx(dt) {
  for (const m of G.marks) {
    m.t += dt;
    for (const panel of [LEFT, RIGHT]) {
      ctx.beginPath();
      ctx.arc(panel.x + m.x, panel.y + m.y, 14 + m.t * 90, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${Math.max(0, 0.9 - m.t * 1.4)})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  G.marks = G.marks.filter((m) => m.t < 0.7);
  for (const cr of G.crosses) {
    cr.t += dt;
    const x = cr.panel.x + cr.x;
    const y = cr.panel.y + cr.y;
    const a = Math.max(0, 1 - cr.t * 1.1);
    line2(x - 15, y - 15, x + 15, y + 15, `rgba(230,70,50,${a})`, 6);
    line2(x + 15, y - 15, x - 15, y + 15, `rgba(230,70,50,${a})`, 6);
  }
  G.crosses = G.crosses.filter((cr) => cr.t < 0.95);
  for (const p of G.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  G.particles = G.particles.filter((p) => p.t < p.life);
  for (const f of G.floaters) {
    f.t += dt;
    txt(f.text, f.x, f.y - f.t * 46, 26, f.color);
  }
  G.floaters = G.floaters.filter((f) => f.t < 1.05);
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (G.screen === 'play' && !shotMode) {
    G.timeLeft -= dt;
    const secs = Math.ceil(G.timeLeft);
    if (secs <= 5 && secs >= 1 && secs !== G.lastTickSec) {
      G.lastTickSec = secs;
      sndTick();
    }
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      loseLevel('时间到啦');
    }
  }
  // 背景
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#17352a');
  bg.addColorStop(1, '#0f2620');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  buttons = [];
  if (G.screen === 'menu') {
    drawMenu(now);
  } else {
    drawHeader(now);
    drawPanel(LEFT, new Set(), now);
    drawPanel(RIGHT, new Set(level().diffs.map((d) => d.id)), now);
    for (const [panel, tag] of [[LEFT, '原图'], [RIGHT, '找不同']]) {
      rr(panel.x + 10, panel.y + PANEL_H - 34, 64, 26, 8);
      ctx.fillStyle = 'rgba(15,38,32,.72)';
      ctx.fill();
      txt(tag, panel.x + 42, panel.y + PANEL_H - 20, 15, '#ffe9a8');
    }
    drawFooter(now);
    drawLens();
    if (G.screen === 'win' || G.screen === 'lose' || G.screen === 'clear') drawOverlay(now);
  }
  drawFx(dt);
  requestAnimationFrame(frame);
}

// ---------- 输入 ----------
function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (ev.clientX - rect.left - ox) / scale,
    y: (ev.clientY - rect.top - oy) / scale,
  };
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
}

function pressButton(id) {
  sndClick();
  if (id.startsWith('level-')) startLevel(Number(id.slice(6)));
  else if (id === 'hint') useHint();
  else if (id === 'lens') G.magnifier = !G.magnifier;
  else if (id === 'restart' || id === 'retry') startLevel(G.level);
  else if (id === 'menu') G.screen = 'menu';
  else if (id === 'next') startLevel(Math.min(LEVELS.length - 1, G.level + 1));
}

canvas.addEventListener('pointermove', (ev) => {
  G.mouse = toLogical(ev);
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toLogical(ev);
  G.mouse = p;
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (G.screen !== 'play') return;
  for (const panel of [LEFT, RIGHT]) {
    const lx = p.x - panel.x;
    const ly = p.y - panel.y;
    if (lx >= 0 && ly >= 0 && lx <= PANEL_W && ly <= PANEL_H) {
      clickPanel(panel, lx, ly);
      return;
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') setMuted(!isMuted());
  else if (k === 'h') useHint();
  else if (k === 'g') G.magnifier = !G.magnifier;
  else if (k === 'r' && G.screen !== 'menu') startLevel(G.level);
  else if (k === 'escape') G.screen = 'menu';
  else if (G.screen === 'menu' && k >= '1' && k <= '6') startLevel(Number(k) - 1);
});

window.addEventListener('resize', resize);
resize();

// ---------- 截图摆拍（?shot=... 时定格在代表性局面） ----------
function setupShot() {
  if (!shotMode) return;
  if (shotMode === 'cover') {
    startLevel(0);
    for (const id of ['lantern', 'cat', 'cups']) G.found.add(id);
    G.score = 350;
    G.combo = 3;
    G.timeLeft = 118;
    say('找到了：桌上多了一只茶杯（还剩 5 处）', 999);
  } else if (shotMode === 'market') {
    startLevel(2);
    for (const id of ['sign', 'moon', 'umbrella', 'cat']) G.found.add(id);
    G.score = 520;
    G.combo = 4;
    G.timeLeft = 96;
    say('找到了：摊边的猫换了姿势（还剩 4 处）', 999);
  } else if (shotMode === 'hint') {
    startLevel(4);
    for (const id of ['crane', 'bell']) G.found.add(id);
    G.score = 225;
    G.combo = 2;
    G.hints = 2;
    G.hintId = 'pagoda';
    G.hintUntil = performance.now() + 60000;
    G.magnifier = true;
    G.mouse = { x: RIGHT.x + 420, y: RIGHT.y + 150 };
    G.timeLeft = 141;
    say('提示：看看发光圈住的地方（-60 分）', 999);
  } else if (shotMode === 'win') {
    startLevel(0);
    for (const d of level().diffs) G.found.add(d.id);
    G.score = 1450;
    G.combo = 8;
    G.timeLeft = 64;
    G.bestCombo = 8;
    winLevel();
  } else if (shotMode === 'menu') {
    G.screen = 'menu';
    G.stars = { teahouse: 3, pond: 2, market: 3 };
  }
}
setupShot();

// 给自动化实测留的状态口（只读快照 + 差异屏幕坐标）。
window.__spot = {
  get state() {
    return {
      screen: G.screen,
      level: G.level,
      found: [...G.found],
      remaining: G.screen === 'menu' ? null : remaining(),
      score: G.score,
      mistakes: G.mistakes,
      hints: G.hints,
      timeLeft: Math.round(G.timeLeft),
      diffs: level().diffs.map((d) => ({
        id: d.id,
        left: { x: LEFT.x + d.x, y: LEFT.y + d.y },
        right: { x: RIGHT.x + d.x, y: RIGHT.y + d.y },
      })),
      buttons: buttons.map((b) => ({ id: b.id, x: b.x + b.w / 2, y: b.y + b.h / 2 })),
    };
  },
};

requestAnimationFrame(frame);
