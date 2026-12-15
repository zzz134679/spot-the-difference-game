// 六个场景的画法：全部用 canvas 基本图形手绘，零图片素材。
// 每幅画接收一个 Set，里面是“右图变体”生效的差异 id；左图传空集，
// 右图传全部 id。同一套画法、只在差异处分叉，保证两图其余部分像素一致。

import { PANEL_W, PANEL_H } from './config.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x3, y3);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}

function text(c, s, x, y, size, fill, align = 'center', weight = 'bold') {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px "PingFang SC","Microsoft YaHei",sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

function skyGrad(c, top, bottom) {
  const g = c.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, PANEL_W, PANEL_H);
}

// 一只坐着的猫：body 色、tail 方向可调，夜市那关靠姿势区分。
function cat(c, x, y, s, body, stripe, flip = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  ell(c, 0, 10, 26, 20, body); // 身子
  circ(c, 16, -12, 15, body); // 头
  tri(c, 6, -22, 10, -36, 16, -24, body); // 左耳
  tri(c, 18, -25, 26, -36, 28, -20, body); // 右耳
  c.beginPath(); // 尾巴
  c.moveTo(-22, 18);
  c.quadraticCurveTo(-44, 8, -38, -14);
  c.strokeStyle = body;
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.stroke();
  line(c, -6, -4, -6, 8, stripe, 4);
  line(c, 4, -6, 4, 8, stripe, 4);
  circ(c, 21, -14, 2.4, '#26302b'); // 眼睛
  line(c, 28, -6, 38, -8, '#26302b', 1.6); // 胡须
  line(c, 28, -3, 38, -1, '#26302b', 1.6);
  ell(c, 14, 27, 12, 5, body); // 前爪
  c.restore();
}

function lantern(c, x, y, s, body, glow) {
  line(c, x, y - 44 * s, x, y - 20 * s, '#6b4a2f', 3);
  ell(c, x, y, 26 * s, 21 * s, body);
  c.strokeStyle = 'rgba(90,40,20,.45)';
  c.lineWidth = 1.6;
  for (const dx of [-16, -8, 0, 8, 16]) {
    c.beginPath();
    c.ellipse(x + dx * s, y, 5 * s, 20 * s, 0, 0, Math.PI * 2);
    c.stroke();
  }
  rr(c, x - 9 * s, y - 25 * s, 18 * s, 6 * s, 2);
  c.fillStyle = '#8a5a2b';
  c.fill();
  rr(c, x - 9 * s, y + 19 * s, 18 * s, 6 * s, 2);
  c.fill();
  line(c, x, y + 25 * s, x, y + 40 * s, '#c0392b', 3);
  if (glow) {
    const g = c.createRadialGradient(x, y, 4, x, y, 58 * s);
    g.addColorStop(0, 'rgba(255,214,120,.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g;
    c.fillRect(x - 60 * s, y - 60 * s, 120 * s, 120 * s);
  }
}

function pine(c, x, y, s, snow) {
  rr(c, x - 6 * s, y - 46 * s, 12 * s, 50 * s, 4);
  c.fillStyle = '#5d4030';
  c.fill();
  const tiers = [[64, -52], [50, -92], [36, -128]];
  for (const [w, dy] of tiers) {
    tri(c, x - w * s, y + dy * s + 34 * s, x + w * s, y + dy * s + 34 * s, x, y + dy * s - 26 * s, '#2e5d4b');
    if (snow) {
      tri(c, x - w * 0.55 * s, y + dy * s + 16 * s, x + w * 0.55 * s, y + dy * s + 16 * s, x, y + dy * s - 22 * s, 'rgba(240,248,255,.9)');
    }
  }
}

// ---------- 第一关：镜湖茶馆（室内） ----------
function teahouse(c, on) {
  skyGrad(c, '#f7e3c3', '#efd3ac');
  // 地板
  c.fillStyle = '#b98a5a';
  c.fillRect(0, 372, PANEL_W, 58);
  c.strokeStyle = 'rgba(90,55,25,.35)';
  c.lineWidth = 2;
  for (let x = 30; x < PANEL_W; x += 62) line(c, x, 372, x - 18, 430, 'rgba(90,55,25,.35)', 2);
  line(c, 0, 372, PANEL_W, 372, '#8a5a2b', 4);
  // 窗户（左）：窗外湖山
  rr(c, 52, 96, 152, 128, 8);
  c.fillStyle = '#bfe0e8';
  c.fill();
  tri(c, 52, 224, 118, 150, 170, 224, '#7fae9b');
  tri(c, 118, 224, 168, 168, 204, 224, '#5d927c');
  c.fillStyle = '#8fc3d4';
  c.fillRect(52, 206, 152, 18);
  if (on.has('bird')) {
    // 右图窗外多一只鸟
    ell(c, 128, 152, 13, 8, '#e07a4a', -0.3);
    circ(c, 140, 146, 6, '#e07a4a');
    tri(c, 145, 146, 154, 149, 145, 151, '#f2b544');
    tri(c, 116, 150, 102, 140, 118, 160, '#c25e35');
    circ(c, 142, 144, 1.8, '#26302b');
  }
  c.strokeStyle = '#7a4a24';
  c.lineWidth = 7;
  rr(c, 52, 96, 152, 128, 8);
  c.stroke();
  line(c, 128, 96, 128, 224, '#7a4a24', 5);
  line(c, 52, 160, 204, 160, '#7a4a24', 5);
  // 灯笼（差异：颜色）
  lantern(c, 92, 74, 0.95, on.has('lantern') ? '#2a9d8f' : '#d94f3d', true);
  lantern(c, 500, 64, 0.8, '#d94f3d', true);
  // 挂钟（差异：时间）
  circ(c, 282, 82, 30, '#fff8ea');
  c.beginPath();
  c.arc(282, 82, 30, 0, Math.PI * 2);
  c.strokeStyle = '#7a4a24';
  c.lineWidth = 6;
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(c, 282 + Math.sin(a) * 23, 82 - Math.cos(a) * 23, 2, '#7a4a24');
  }
  const hourA = on.has('clock') ? 5.2 : 2.1;
  line(c, 282, 82, 282 + Math.sin(hourA) * 15, 82 - Math.cos(hourA) * 15, '#26302b', 4);
  line(c, 282, 82, 282 + Math.sin(0.6) * 21, 82 - Math.cos(0.6) * 21, '#26302b', 3);
  circ(c, 282, 82, 3.5, '#c0392b');
  // 字画（差异：茶/酒）
  rr(c, 428, 62, 80, 112, 4);
  c.fillStyle = '#fdf6e3';
  c.fill();
  c.strokeStyle = '#8a5a2b';
  c.lineWidth = 4;
  c.stroke();
  text(c, on.has('scroll') ? '酒' : '茶', 468, 112, 52, '#33413a');
  circ(c, 492, 152, 9, '#c0392b');
  text(c, '印', 492, 153, 11, '#fff');
  // 柜台与货架
  c.fillStyle = '#8a5a2b';
  c.fillRect(356, 238, 188, 14);
  c.fillRect(368, 252, 164, 120);
  c.fillStyle = '#a06a35';
  for (let i = 0; i < 3; i++) c.fillRect(380 + i * 52, 268, 40, 88);
  // 货架茶罐（差异：少一个）
  c.fillStyle = '#7a4a24';
  c.fillRect(352, 214, 196, 9);
  const jars = on.has('jar') ? [372, 452, 500] : [372, 412, 452, 500];
  const jarCols = ['#2a9d8f', '#e9c46a', '#d94f3d', '#457b9d'];
  jars.forEach((x, i) => {
    rr(c, x - 15, 182, 30, 32, 7);
    c.fillStyle = jarCols[i % 4];
    c.fill();
    rr(c, x - 10, 174, 20, 9, 3);
    c.fillStyle = '#6b4a2f';
    c.fill();
    text(c, '茶', x, 199, 15, 'rgba(255,255,255,.92)');
  });
  // 茶桌、茶壶、茶杯（差异：多一只杯）
  ell(c, 322, 318, 96, 16, '#7a4a24');
  c.fillStyle = '#8a5a2b';
  c.fillRect(310, 318, 24, 54);
  ell(c, 322, 374, 44, 8, '#7a4a24');
  ell(c, 292, 296, 24, 17, '#457b9d'); // 茶壶
  tri(c, 312, 290, 330, 282, 314, 300, '#457b9d');
  c.beginPath();
  c.arc(272, 294, 10, Math.PI * 0.6, Math.PI * 1.7);
  c.strokeStyle = '#457b9d';
  c.lineWidth = 5;
  c.stroke();
  circ(c, 292, 278, 5, '#2f5d7a');
  const cups = on.has('cups') ? [338, 366, 394] : [338, 366];
  for (const x of cups) {
    rr(c, x - 11, 296, 22, 13, 4);
    c.fillStyle = '#fdf6e3';
    c.fill();
    ell(c, x, 297, 11, 3.5, '#d9a441');
  }
  // 蒸汽
  c.strokeStyle = 'rgba(120,130,125,.55)';
  c.lineWidth = 3;
  for (const dx of [-8, 6]) {
    c.beginPath();
    c.moveTo(292 + dx, 268);
    c.quadraticCurveTo(286 + dx, 252, 294 + dx, 240);
    c.stroke();
  }
  // 猫（差异：不见了）
  if (!on.has('cat')) cat(c, 148, 348, 1.05, '#e8a04c', '#b96f26');
  ell(c, 148, 384, 52, 10, '#c95f4a'); // 猫垫
  ell(c, 148, 381, 44, 8, '#e07a5f');
  // 盆栽（差异：花色）
  tri(c, 478, 372, 526, 372, 516, 332, '#b5533c');
  c.fillStyle = '#c95f4a';
  c.fillRect(476, 326, 52, 10);
  line(c, 502, 330, 502, 296, '#2e7d5b', 5);
  for (const [dx, dy] of [[-22, -18], [22, -20], [-12, -34], [14, -36], [0, -46]]) {
    ell(c, 502 + dx, 330 + dy, 15, 8, '#3f9d74', dx * 0.02);
  }
  const bloom = on.has('flower') ? '#7b5ea7' : '#e85d8a';
  for (const [dx, dy] of [[-24, -30], [24, -32], [0, -52]]) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circ(c, 502 + dx + Math.cos(a) * 7, 330 + dy + Math.sin(a) * 7, 6, bloom);
    }
    circ(c, 502 + dx, 330 + dy, 4.5, '#f6c453');
  }
  // 屏风与挂画小物
  rr(c, 228, 150, 92, 120, 6);
  c.fillStyle = '#f3e2c2';
  c.fill();
  c.strokeStyle = '#8a5a2b';
  c.lineWidth = 4;
  c.stroke();
  tri(c, 236, 262, 274, 196, 300, 262, '#9db8a4');
  tri(c, 272, 262, 300, 214, 314, 262, '#7fae9b');
  circ(c, 252, 178, 10, '#e9a13b');
}

// ---------- 第二关：荷塘月色 ----------
function pond(c, on) {
  skyGrad(c, '#cfe8dd', '#a8d3c0');
  circ(c, 496, 58, 26, '#fdf3d8'); // 月亮
  circ(c, 486, 50, 22, '#cfe8dd');
  // 远山
  tri(c, -20, 210, 130, 96, 280, 210, '#8fbcab');
  tri(c, 200, 210, 360, 110, 520, 210, '#7cab98');
  tri(c, 400, 210, 520, 128, 590, 210, '#8fbcab');
  // 湖面
  const g = c.createLinearGradient(0, 210, 0, PANEL_H);
  g.addColorStop(0, '#7fc4b5');
  g.addColorStop(1, '#4f9a8c');
  c.fillStyle = g;
  c.fillRect(0, 210, PANEL_W, PANEL_H - 210);
  c.strokeStyle = 'rgba(255,255,255,.4)';
  c.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) {
    const y = 232 + i * 14;
    const x = (i * 97) % 480;
    line(c, x, y, x + 44, y, 'rgba(255,255,255,.35)', 2.5);
  }
  // 柳树（差异：风筝）
  c.beginPath();
  c.moveTo(66, 252);
  c.quadraticCurveTo(58, 170, 84, 108);
  c.strokeStyle = '#6b4a2f';
  c.lineWidth = 17;
  c.lineCap = 'round';
  c.stroke();
  for (let i = 0; i < 9; i++) {
    const x = 34 + i * 14;
    c.beginPath();
    c.moveTo(x + 22, 84);
    c.quadraticCurveTo(x + 6, 150, x + 16, 216 - (i % 3) * 18);
    c.strokeStyle = i % 2 ? '#4e9a6d' : '#63b57f';
    c.lineWidth = 6;
    c.stroke();
  }
  ell(c, 88, 82, 74, 34, '#5cab7c');
  if (on.has('willow')) {
    tri(c, 84, 96, 108, 120, 84, 144, '#e85d8a');
    tri(c, 84, 96, 60, 120, 84, 144, '#f2b544');
    line(c, 84, 144, 74, 176, '#c0392b', 2.5);
    tri(c, 74, 162, 86, 168, 72, 174, '#457b9d');
  }
  // 凉亭（差异：瓦色）
  c.fillStyle = '#8a5a2b';
  for (const x of [414, 452, 490]) c.fillRect(x - 5, 158, 10, 66);
  c.fillStyle = '#a06a35';
  c.fillRect(404, 216, 104, 10);
  tri(c, 392, 160, 516, 160, 454, 104, on.has('pavilion') ? '#7b5ea7' : '#38618c');
  tri(c, 420, 132, 488, 132, 454, 96, on.has('pavilion') ? '#9378bd' : '#4a7bab');
  circ(c, 454, 92, 6, '#e9c46a');
  lantern(c, 454, 188, 0.62, '#d94f3d', true);
  // 石拱桥（差异：栏柱）
  c.beginPath();
  c.moveTo(150, 292);
  c.quadraticCurveTo(280, 206, 410, 292);
  c.lineTo(410, 308);
  c.quadraticCurveTo(280, 232, 150, 308);
  c.closePath();
  c.fillStyle = '#cfd4cd';
  c.fill();
  c.beginPath();
  c.arc(280, 306, 44, Math.PI, 0);
  c.fillStyle = '#5da894';
  c.fill();
  const posts = on.has('bridge') ? [176, 232, 328, 384] : [176, 232, 280, 328, 384];
  for (const x of posts) {
    const y = 292 - Math.sin(((x - 150) / 260) * Math.PI) * 40;
    rr(c, x - 5, y - 30, 10, 30, 3);
    c.fillStyle = '#aeb6ad';
    c.fill();
    circ(c, x, y - 34, 7, '#98a29a');
  }
  c.beginPath();
  c.moveTo(160, 272);
  c.quadraticCurveTo(280, 196, 400, 272);
  c.strokeStyle = '#98a29a';
  c.lineWidth = 6;
  c.stroke();
  // 蜻蜓（差异：飞走）
  if (!on.has('dragonfly')) {
    ell(c, 222, 168, 17, 4.5, '#2a9d8f', 0.5);
    ell(c, 210, 154, 15, 5, 'rgba(220,240,255,.85)', -0.7);
    ell(c, 232, 154, 15, 5, 'rgba(220,240,255,.85)', 0.7);
    circ(c, 236, 176, 5, '#1d6f63');
  }
  // 荷叶与荷花（差异：莲蓬）
  for (const [x, y, r] of [[96, 300, 34], [430, 386, 40], [196, 392, 30], [512, 348, 30]]) {
    ell(c, x, y, r, r * 0.36, '#3f9d74');
    tri(c, x, y, x + r, y - 4, x + r * 0.4, y + r * 0.3, '#4f9a8c');
  }
  if (on.has('lotus')) {
    line(c, 478, 318, 478, 292, '#2e7d5b', 5);
    tri(c, 462, 292, 494, 292, 478, 262, '#7fae5a');
    for (const dx of [-9, 0, 9]) circ(c, 478 + dx, 284, 4, '#4e7a3a');
  } else {
    line(c, 478, 318, 478, 300, '#2e7d5b', 5);
    for (const [dx, dy, rot] of [[-15, 4, -0.7], [15, 4, 0.7], [-7, -4, -0.35], [7, -4, 0.35], [0, -9, 0]]) {
      ell(c, 478 + dx, 292 + dy, 10, 17, '#f2a7c3', rot);
    }
    circ(c, 478, 290, 6, '#f6c453');
  }
  // 鸭子（差异：数量）
  const ducks = on.has('duck') ? [[132, 316]] : [[132, 316], [178, 332]];
  for (const [x, y] of ducks) {
    ell(c, x, y, 26, 15, '#fdf6e3');
    circ(c, x + 20, y - 13, 11, '#fdf6e3');
    tri(c, x + 29, y - 14, x + 42, y - 10, x + 29, y - 7, '#f2a03d');
    circ(c, x + 23, y - 16, 2.2, '#26302b');
    ell(c, x - 4, y - 2, 14, 8, '#e8dcc0', -0.3);
    tri(c, x - 24, y - 4, x - 38, y - 14, x - 22, y + 4, '#e8dcc0');
  }
  // 锦鲤（差异：颜色）
  const koi = on.has('koi') ? '#457b9d' : '#e85d3d';
  ell(c, 368, 352, 34, 13, koi, 0.25);
  tri(c, 336, 344, 314, 330, 318, 358, koi);
  circ(c, 388, 346, 3, '#26302b');
  ell(c, 362, 350, 12, 7, 'rgba(255,255,255,.75)', 0.25);
  ell(c, 300, 398, 26, 10, '#f2f2f2', -0.2);
  tri(c, 326, 392, 344, 382, 342, 404, '#f2f2f2');
  circ(c, 284, 394, 2.6, '#26302b');
  // 湖石与青蛙（差异：青蛙）
  ell(c, 66, 392, 46, 26, '#9aa5a0');
  ell(c, 52, 372, 30, 20, '#aeb8b2');
  if (on.has('stone')) {
    ell(c, 66, 378, 15, 11, '#5cab5c');
    circ(c, 58, 366, 6, '#5cab5c');
    circ(c, 74, 366, 6, '#5cab5c');
    circ(c, 58, 365, 2.6, '#26302b');
    circ(c, 74, 365, 2.6, '#26302b');
    c.beginPath();
    c.arc(66, 378, 7, 0.3, Math.PI - 0.3);
    c.strokeStyle = '#2e5d2e';
    c.lineWidth = 2;
    c.stroke();
  }
}

// ---------- 第三关：夜市灯火 ----------
function market(c, on) {
  skyGrad(c, '#2b2a55', '#4a3a6b');
  for (let i = 0; i < 46; i++) {
    circ(c, (i * 113) % 550 + 5, (i * 67) % 150 + 8, i % 5 === 0 ? 2.2 : 1.3, 'rgba(255,244,200,.85)');
  }
  // 月亮（差异：满月/弯月）
  circ(c, 492, 66, 27, '#f7e7b8');
  if (on.has('moon')) circ(c, 478, 58, 24, '#33315e');
  circ(c, 482, 58, 5, 'rgba(200,180,130,.5)');
  circ(c, 500, 76, 4, 'rgba(200,180,130,.5)');
  // 远处屋顶剪影
  c.fillStyle = '#232244';
  c.fillRect(0, 168, PANEL_W, 60);
  tri(c, -10, 172, 90, 128, 190, 172, '#1d1c3c');
  tri(c, 330, 172, 440, 124, 570, 172, '#1d1c3c');
  // 地面
  c.fillStyle = '#3a3358';
  c.fillRect(0, 368, PANEL_W, 62);
  line(c, 0, 368, PANEL_W, 368, '#57497e', 4);
  for (let i = 0; i < 10; i++) ell(c, 30 + i * 56, 396 + (i % 2) * 16, 22, 6, 'rgba(255,214,120,.14)');
  // 串灯（差异：一盏不亮）
  c.beginPath();
  c.moveTo(10, 58);
  c.quadraticCurveTo(280, 128, 550, 52);
  c.strokeStyle = 'rgba(20,18,40,.8)';
  c.lineWidth = 3;
  c.stroke();
  const lampCols = ['#e85d3d', '#f2b544', '#2a9d8f', '#e85d8a', '#457b9d', '#e85d3d', '#f2b544'];
  for (let i = 0; i < 7; i++) {
    const t = 0.08 + i * 0.14;
    const x = 10 + t * 540;
    const y = 58 + Math.sin(t * Math.PI) * 42 - t * 6;
    const dark = on.has('lamp') && i === 3;
    lantern(c, x, y + 22, 0.58, dark ? '#5a5570' : lampCols[i], !dark);
  }
  // 左摊：招牌（差异：字）+ 木箱西瓜（差异）
  c.fillStyle = '#6b4a2f';
  c.fillRect(52, 210, 12, 160);
  c.fillRect(238, 210, 12, 160);
  tri(c, 36, 214, 266, 214, 151, 168, '#c95f4a');
  tri(c, 66, 196, 236, 196, 151, 162, '#d9745c');
  rr(c, 96, 122, 108, 52, 8);
  c.fillStyle = '#fdf0d0';
  c.fill();
  c.strokeStyle = '#8a5a2b';
  c.lineWidth = 4;
  c.stroke();
  text(c, on.has('sign') ? '酒馆' : '面馆', 150, 149, 34, '#8a3b2a');
  c.fillStyle = '#8a5a2b';
  c.fillRect(58, 318, 196, 16);
  c.fillRect(70, 334, 172, 36);
  for (const x of [92, 140, 188]) {
    circ(c, x, 306, 17, '#3f9d74');
    c.strokeStyle = '#2e7d5b';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, 306, 11, 0, Math.PI * 2);
    c.stroke();
  }
  rr(c, 48, 322, 72, 48, 5);
  c.fillStyle = '#a06a35';
  c.fill();
  line(c, 48, 346, 120, 346, '#7a4a24', 4);
  if (on.has('crates')) {
    circ(c, 84, 312, 19, '#4caf6d');
    c.strokeStyle = '#2e7d5b';
    c.lineWidth = 3.5;
    for (const dx of [-10, 0, 10]) {
      c.beginPath();
      c.ellipse(84 + dx, 312, 5, 18, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }
  // 中摊：油纸伞（差异：颜色）+ 蒸笼包子（差异：数量）
  line(c, 282, 368, 282, 236, '#6b4a2f', 6);
  c.beginPath();
  c.moveTo(196, 238);
  c.quadraticCurveTo(282, 168, 368, 238);
  c.quadraticCurveTo(325, 220, 282, 238);
  c.quadraticCurveTo(239, 220, 196, 238);
  c.closePath();
  c.fillStyle = on.has('umbrella') ? '#2a9d8f' : '#e85d8a';
  c.fill();
  for (const dx of [-56, -28, 0, 28, 56]) {
    circ(c, 282 + dx, 214 - Math.abs(dx) * 0.28, 6, 'rgba(255,255,255,.75)');
  }
  c.fillStyle = '#8a5a2b';
  c.fillRect(252, 330, 150, 14);
  c.fillRect(262, 344, 130, 26);
  for (let i = 0; i < 3; i++) {
    rr(c, 292 + i * 4, 300 - i * 17, 76 - i * 8, 16, 6);
    c.fillStyle = '#d9b078';
    c.fill();
    line(c, 292 + i * 4, 308 - i * 17, 368 - i * 4, 308 - i * 17, '#b98a5a', 2.5);
  }
  const buns = on.has('buns') ? [[312, 284], [342, 284]] : [[302, 284], [328, 280], [352, 284]];
  for (const [x, y] of buns) {
    ell(c, x, y, 13, 10, '#fdf6e3');
    circ(c, x, y - 8, 3.5, '#e8dcc0');
  }
  c.strokeStyle = 'rgba(230,235,255,.6)';
  c.lineWidth = 3;
  for (const dx of [-14, 8]) {
    c.beginPath();
    c.moveTo(330 + dx, 226);
    c.quadraticCurveTo(322 + dx, 210, 332 + dx, 198);
    c.stroke();
  }
  // 右摊：气球（差异：数量）+ 猫（差异：姿势）
  c.fillStyle = '#6b4a2f';
  c.fillRect(428, 246, 12, 124);
  c.fillRect(524, 246, 12, 124);
  tri(c, 412, 250, 552, 250, 482, 208, '#38618c');
  c.fillStyle = '#8a5a2b';
  c.fillRect(424, 330, 116, 14);
  c.fillRect(434, 344, 96, 26);
  for (const x of [452, 482, 512]) {
    rr(c, x - 12, 302, 24, 28, 6);
    c.fillStyle = '#e9c46a';
    c.fill();
    text(c, '糖', x, 317, 15, '#8a3b2a');
  }
  const balloons = on.has('balloons')
    ? [[384, 150, '#e85d3d'], [428, 132, '#457b9d']]
    : [[384, 150, '#e85d3d'], [406, 122, '#f2b544'], [428, 132, '#457b9d']];
  for (const [x, y, col] of balloons) {
    line(c, x, y + 26, 410, 268, 'rgba(240,240,255,.7)', 1.8);
    ell(c, x, y, 21, 26, col);
    ell(c, x - 7, y - 9, 6, 10, 'rgba(255,255,255,.45)', -0.4);
    tri(c, x - 5, y + 25, x + 5, y + 25, x, y + 33, col);
  }
  cat(c, 492, 352, 0.95, '#8d8db0', '#5a5a78', on.has('cat') ? -1 : 1);
}

// ---------- 第四关：渔港清晨 ----------
function harbour(c, on) {
  skyGrad(c, '#f9d9a8', '#f2b8a0');
  // 太阳（差异：高度）
  const sunY = on.has('sun') ? 62 : 96;
  const sg = c.createRadialGradient(108, sunY, 6, 108, sunY, 74);
  sg.addColorStop(0, 'rgba(255,190,90,.8)');
  sg.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = sg;
  c.fillRect(24, sunY - 84, 168, 168);
  circ(c, 108, sunY, 30, '#ffb84d');
  circ(c, 108, sunY, 24, '#ffc978');
  for (const [x, y, s] of [[238, 70, 1], [420, 52, 0.8], [160, 140, 0.7]]) {
    ell(c, x, y, 42 * s, 15 * s, 'rgba(255,240,220,.9)');
    ell(c, x + 26 * s, y + 4 * s, 30 * s, 12 * s, 'rgba(255,240,220,.9)');
  }
  // 海鸥（差异：数量）
  const gulls = on.has('gulls') ? [[268, 92], [308, 78], [340, 100]] : [[268, 92], [308, 78]];
  for (const [x, y] of gulls) {
    c.beginPath();
    c.moveTo(x - 17, y);
    c.quadraticCurveTo(x - 6, y - 10, x, y);
    c.quadraticCurveTo(x + 6, y - 10, x + 17, y);
    c.strokeStyle = '#5a6b7a';
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.stroke();
  }
  // 海面
  const g = c.createLinearGradient(0, 252, 0, PANEL_H);
  g.addColorStop(0, '#5da8b8');
  g.addColorStop(1, '#35708c');
  c.fillStyle = g;
  c.fillRect(0, 252, PANEL_W, PANEL_H - 252);
  for (let i = 0; i < 16; i++) {
    const y = 268 + i * 10;
    const x = (i * 83) % 500;
    line(c, x, y, x + 38, y, 'rgba(255,230,190,.45)', 2.5);
  }
  // 灯塔（差异：条纹）
  tri(c, 430, 262, 528, 262, 500, 214, '#8a8f8c');
  ell(c, 478, 258, 56, 14, '#757b78');
  const stripe = on.has('lighthouse') ? '#2a9d8f' : '#d94f3d';
  for (let i = 0; i < 4; i++) {
    const y = 150 + i * 28;
    const w = 21 - i * -1.5;
    c.fillStyle = i % 2 ? '#fdf6e3' : stripe;
    c.beginPath();
    c.moveTo(478 - w, y);
    c.lineTo(478 + w, y);
    c.lineTo(478 + w + 2, y + 28);
    c.lineTo(478 - w - 2, y + 28);
    c.closePath();
    c.fill();
  }
  rr(c, 458, 128, 40, 24, 4);
  c.fillStyle = '#33413a';
  c.fill();
  circ(c, 478, 140, 9, '#ffe08a');
  tri(c, 452, 130, 504, 130, 478, 104, '#33413a');
  rr(c, 470, 222, 16, 26, 6);
  c.fillStyle = '#33413a';
  c.fill();
  // 大渔船：帆（差异：补丁）+ 旗（差异：颜色）
  line(c, 196, 300, 196, 176, '#6b4a2f', 7);
  tri(c, 202, 186, 202, 282, 272, 282, '#fdf0d0');
  tri(c, 190, 196, 190, 282, 138, 282, '#f3e2c2');
  if (on.has('sail')) {
    rr(c, 222, 224, 34, 28, 3);
    c.fillStyle = '#e85d8a';
    c.fill();
    c.strokeStyle = '#b23a68';
    c.lineWidth = 2;
    c.setLineDash([5, 4]);
    c.stroke();
    c.setLineDash([]);
  }
  const flag = on.has('flag') ? '#2a9d8f' : '#d94f3d';
  tri(c, 196, 176, 196, 196, 232, 186, flag);
  c.beginPath();
  c.moveTo(118, 292);
  c.lineTo(292, 292);
  c.lineTo(264, 330);
  c.lineTo(146, 330);
  c.closePath();
  c.fillStyle = '#8a5a2b';
  c.fill();
  c.fillStyle = '#6b4a2f';
  c.fillRect(118, 292, 174, 10);
  for (const x of [160, 200, 240]) circ(c, x, 312, 7, '#f3e2c2');
  // 小船
  line(c, 368, 306, 368, 222, '#6b4a2f', 6);
  tri(c, 374, 232, 374, 296, 424, 296, '#fdf0d0');
  c.beginPath();
  c.moveTo(318, 304);
  c.lineTo(436, 304);
  c.lineTo(414, 334);
  c.lineTo(340, 334);
  c.closePath();
  c.fillStyle = '#38618c';
  c.fill();
  // 码头与渔夫（差异：帽子）
  c.fillStyle = '#a06a35';
  c.fillRect(0, 340, 196, 14);
  for (const x of [24, 84, 144]) c.fillRect(x, 354, 12, 44);
  line(c, 92, 340, 92, 300, '#38618c', 13); // 腿
  line(c, 92, 306, 92, 272, '#e07a4a', 15); // 身子
  line(c, 92, 282, 128, 262, '#e07a4a', 9); // 手臂
  line(c, 128, 262, 196, 226, '#6b4a2f', 4); // 鱼竿
  line(c, 196, 226, 196, 292, 'rgba(255,255,255,.8)', 1.8);
  circ(c, 92, 258, 13, '#f2c49b');
  if (!on.has('fisherman')) {
    ell(c, 92, 248, 24, 7, '#e9c46a');
    ell(c, 92, 242, 13, 9, '#d9a441');
  }
  // 鱼筐（差异：大鱼）
  rr(c, 428, 340, 84, 44, 6);
  c.fillStyle = '#b98a5a';
  c.fill();
  for (let i = 0; i < 4; i++) line(c, 436 + i * 20, 340, 436 + i * 20, 384, '#8a5a2b', 3.5);
  line(c, 428, 362, 512, 362, '#8a5a2b', 3.5);
  if (on.has('crates')) {
    ell(c, 470, 336, 36, 14, '#7fb3c8', -0.15);
    tri(c, 436, 330, 416, 318, 420, 346, '#5d93ac');
    circ(c, 492, 332, 3.4, '#26302b');
    ell(c, 468, 334, 12, 7, 'rgba(255,255,255,.6)', -0.15);
  }
  rr(c, 428, 392, 84, 30, 6);
  c.fillStyle = '#a06a35';
  c.fill();
  // 浮标（差异：颜色）
  const buoy = on.has('buoy') ? '#7b5ea7' : '#e85d3d';
  ell(c, 262, 380, 30, 8, 'rgba(255,255,255,.35)');
  tri(c, 244, 378, 280, 378, 262, 340, buoy);
  c.fillStyle = '#fdf6e3';
  c.fillRect(252, 358, 20, 8);
  circ(c, 262, 338, 6, buoy);
}

// ---------- 第五关：云山古寺 ----------
function temple(c, on) {
  skyGrad(c, '#d9e8f2', '#b7d2e4');
  circ(c, 514, 54, 24, '#fdf3d8');
  // 远山层叠
  tri(c, -30, 300, 150, 130, 330, 300, '#9db8c8');
  tri(c, 220, 300, 400, 150, 590, 300, '#8aaec2');
  tri(c, 90, 300, 210, 190, 340, 300, '#7fa3ba');
  // 云（差异：形状）
  ell(c, 268, 120, 52, 19, 'rgba(255,255,255,.92)');
  ell(c, 306, 110, 36, 16, 'rgba(255,255,255,.92)');
  if (on.has('cloud')) {
    ell(c, 232, 104, 30, 15, 'rgba(255,255,255,.92)');
    ell(c, 268, 92, 34, 17, 'rgba(255,255,255,.95)');
  }
  ell(c, 96, 168, 44, 15, 'rgba(255,255,255,.8)');
  ell(c, 470, 196, 48, 16, 'rgba(255,255,255,.8)');
  // 仙鹤（差异：飞走）
  if (!on.has('crane')) {
    ell(c, 116, 88, 24, 10, '#ffffff', -0.15);
    c.beginPath();
    c.moveTo(104, 84);
    c.quadraticCurveTo(78, 58, 56, 66);
    c.quadraticCurveTo(84, 76, 100, 92);
    c.closePath();
    c.fillStyle = '#eef3f6';
    c.fill();
    c.beginPath();
    c.moveTo(128, 82);
    c.quadraticCurveTo(150, 60, 172, 66);
    c.quadraticCurveTo(148, 76, 134, 92);
    c.closePath();
    c.fill();
    line(c, 136, 84, 156, 76, '#ffffff', 7);
    circ(c, 158, 75, 6, '#ffffff');
    circ(c, 158, 71, 3, '#d94f3d');
    tri(c, 163, 75, 176, 78, 163, 80, '#33413a');
    line(c, 96, 94, 74, 104, '#33413a', 3);
  }
  // 地面山坡
  c.beginPath();
  c.moveTo(0, 430);
  c.lineTo(0, 330);
  c.quadraticCurveTo(280, 282, 560, 336);
  c.lineTo(560, 430);
  c.closePath();
  c.fillStyle = '#7fae8c';
  c.fill();
  // 宝塔（差异：层数）
  const tiers = on.has('pagoda') ? 3 : 4;
  let ty = 300;
  for (let i = 0; i < tiers; i++) {
    const w = 86 - i * 13;
    rr(c, 420 - w / 2, ty - 30, w, 30, 3);
    c.fillStyle = i % 2 ? '#e8dcc0' : '#f3e9d2';
    c.fill();
    rr(c, 420 - 9, ty - 24, 18, 24, 7);
    c.fillStyle = '#8a3b2a';
    c.fill();
    tri(c, 420 - w / 2 - 16, ty - 28, 420 + w / 2 + 16, ty - 28, 420, ty - 52, '#38618c');
    ty -= 44;
  }
  line(c, 420, ty - 6, 420, ty - 30, '#8a5a2b', 5);
  circ(c, 420, ty - 34, 7, '#e9c46a');
  // 钟楼与铜钟（差异：钟不见）
  c.fillStyle = '#8a3b2a';
  for (const x of [140, 212]) c.fillRect(x - 6, 216, 12, 96);
  tri(c, 116, 220, 236, 220, 176, 172, '#38618c');
  tri(c, 140, 196, 212, 196, 176, 162, '#4a7bab');
  circ(c, 176, 158, 6, '#e9c46a');
  c.fillStyle = '#a06a35';
  c.fillRect(128, 306, 96, 12);
  if (!on.has('bell')) {
    c.beginPath();
    c.moveTo(152, 268);
    c.quadraticCurveTo(152, 224, 176, 222);
    c.quadraticCurveTo(200, 224, 200, 268);
    c.lineTo(206, 282);
    c.lineTo(146, 282);
    c.closePath();
    c.fillStyle = '#c9973f';
    c.fill();
    ell(c, 176, 282, 30, 6, '#a87c2e');
    line(c, 158, 246, 194, 246, '#a87c2e', 3);
    circ(c, 176, 218, 6, '#8a6524');
  }
  // 松树与鸟窝（差异）
  pine(c, 506, 330, 0.92, false);
  pine(c, 52, 356, 0.7, false);
  if (on.has('pine')) {
    ell(c, 506, 262, 20, 11, '#8a5a2b');
    ell(c, 506, 257, 15, 7, '#6b4a2f');
    circ(c, 498, 250, 6, '#7fb3c8');
    circ(c, 512, 249, 6, '#e8a04c');
    circ(c, 499, 248, 1.8, '#26302b');
    circ(c, 513, 247, 1.8, '#26302b');
  }
  // 石灯笼（差异：亮起）
  rr(c, 72, 352, 24, 34, 4);
  c.fillStyle = '#9aa5a0';
  c.fill();
  rr(c, 66, 322, 36, 30, 5);
  c.fillStyle = '#aeb8b2';
  c.fill();
  rr(c, 76, 330, 16, 15, 3);
  c.fillStyle = on.has('lantern') ? '#ffd166' : '#5a6b62';
  c.fill();
  if (on.has('lantern')) {
    const g = c.createRadialGradient(84, 337, 3, 84, 337, 46);
    g.addColorStop(0, 'rgba(255,209,102,.65)');
    g.addColorStop(1, 'rgba(255,209,102,0)');
    c.fillStyle = g;
    c.fillRect(34, 287, 100, 100);
  }
  tri(c, 60, 324, 108, 324, 84, 302, '#8a948f');
  circ(c, 84, 298, 6, '#9aa5a0');
  ell(c, 84, 390, 30, 8, '#8a948f');
  // 小和尚扫地（差异：扫帚方向）
  line(c, 300, 352, 292, 386, '#c97b3f', 12);
  line(c, 300, 352, 310, 386, '#c97b3f', 12);
  line(c, 300, 356, 300, 318, '#e08a4c', 17);
  circ(c, 300, 302, 14, '#f2c49b');
  ell(c, 300, 292, 13, 6, '#e8b48c');
  const dir = on.has('monk') ? -1 : 1;
  line(c, 302, 328, 302 + 34 * dir, 352, '#e08a4c', 9);
  line(c, 302 + 34 * dir, 352, 302 + 58 * dir, 388, '#8a5a2b', 5);
  for (let i = -2; i <= 2; i++) {
    line(c, 302 + 58 * dir, 388, 302 + (66 + i * 4) * dir, 404, '#d9b078', 4);
  }
  ell(c, 300 + 78 * dir, 406, 20, 6, 'rgba(160,120,70,.55)');
  // 台阶与小猫（差异）
  for (let i = 0; i < 4; i++) {
    rr(c, 356 + i * 6, 386 + i * 11, 150 - i * 12, 11, 3);
    c.fillStyle = i % 2 ? '#b6beb8' : '#c6cec8';
    c.fill();
  }
  if (on.has('steps')) cat(c, 420, 366, 0.72, '#f2f2f2', '#b8b8b8');
  // 红枫点缀
  line(c, 246, 386, 246, 340, '#6b4a2f', 9);
  for (const [dx, dy, r] of [[-26, -52, 26], [24, -56, 28], [0, -78, 30]]) {
    circ(c, 246 + dx, 386 + dy, r, '#c95f4a');
  }
  circ(c, 232, 322, 16, '#d9745c');
  circ(c, 262, 318, 15, '#d9745c');
}

// ---------- 第六关：雪夜山村 ----------
function snow(c, on) {
  skyGrad(c, '#26355c', '#3d5480');
  for (let i = 0; i < 60; i++) {
    circ(c, (i * 89) % 552 + 4, (i * 53) % 190 + 6, i % 6 === 0 ? 2.3 : 1.3, 'rgba(255,250,230,.9)');
  }
  // 月亮与星（差异）
  circ(c, 88, 72, 27, '#f7e7b8');
  circ(c, 78, 64, 5, 'rgba(200,180,130,.5)');
  circ(c, 98, 82, 4, 'rgba(200,180,130,.5)');
  if (on.has('moon')) {
    text(c, '★', 132, 52, 26, '#ffe9a8');
  }
  // 雪山与地面
  tri(c, -20, 300, 150, 150, 320, 300, '#5a76a3');
  tri(c, 118, 182, 150, 150, 184, 182, '#eef4fb');
  tri(c, 300, 300, 460, 168, 590, 300, '#4d6996');
  tri(c, 430, 196, 460, 168, 492, 196, '#eef4fb');
  c.fillStyle = '#e8f0fa';
  c.fillRect(0, 322, PANEL_W, 108);
  ell(c, 120, 336, 180, 26, '#f4f9ff');
  ell(c, 470, 344, 170, 24, '#f4f9ff');
  // 松树（差异：积雪）
  pine(c, 512, 322, 1.0, !on.has('pine'));
  pine(c, 40, 348, 0.78, true);
  // 大屋：烟囱烟（差异：形状）、窗光（差异）、花环（差异）
  rr(c, 150, 226, 196, 118, 6);
  c.fillStyle = '#8a5a44';
  c.fill();
  for (let i = 0; i < 5; i++) line(c, 150, 248 + i * 22, 346, 248 + i * 22, 'rgba(70,40,25,.35)', 3);
  tri(c, 132, 232, 364, 232, 248, 156, '#6b4a3a');
  tri(c, 158, 208, 338, 208, 248, 146, '#f4f9ff');
  rr(c, 316, 128, 28, 52, 4);
  c.fillStyle = '#7a5a4a';
  c.fill();
  c.fillStyle = '#f4f9ff';
  c.fillRect(312, 122, 36, 10);
  c.strokeStyle = 'rgba(240,246,255,.85)';
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.beginPath();
  if (on.has('smoke')) {
    c.moveTo(330, 116);
    c.quadraticCurveTo(306, 92, 330, 72);
    c.quadraticCurveTo(354, 52, 334, 34);
  } else {
    c.moveTo(330, 116);
    c.quadraticCurveTo(354, 94, 336, 74);
    c.quadraticCurveTo(318, 54, 342, 36);
  }
  c.stroke();
  // 窗户
  for (const x of [178, 292]) {
    rr(c, x, 252, 44, 44, 5);
    const lit = !(on.has('window') && x === 178);
    c.fillStyle = lit ? '#ffd166' : '#33455e';
    c.fill();
    c.strokeStyle = '#5d4030';
    c.lineWidth = 4;
    c.stroke();
    line(c, x + 22, 252, x + 22, 296, '#5d4030', 3.5);
    line(c, x, 274, x + 44, 274, '#5d4030', 3.5);
    if (lit) {
      const g = c.createRadialGradient(x + 22, 274, 4, x + 22, 274, 52);
      g.addColorStop(0, 'rgba(255,209,102,.5)');
      g.addColorStop(1, 'rgba(255,209,102,0)');
      c.fillStyle = g;
      c.fillRect(x - 30, 222, 104, 104);
    }
  }
  // 门与花环（差异）
  rr(c, 238, 262, 48, 82, 8);
  c.fillStyle = '#5d4030';
  c.fill();
  circ(c, 278, 306, 4, '#e9c46a');
  if (!on.has('wreath')) {
    c.beginPath();
    c.arc(262, 262, 17, 0, Math.PI * 2);
    c.strokeStyle = '#2e7d5b';
    c.lineWidth = 9;
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(c, 262 + Math.cos(a) * 17, 262 + Math.sin(a) * 17, 4, '#d94f3d');
    }
    tri(c, 252, 280, 262, 272, 262, 288, '#d94f3d');
    tri(c, 272, 280, 262, 272, 262, 288, '#d94f3d');
  }
  lantern(c, 362, 268, 0.7, '#d94f3d', true);
  // 小屋
  rr(c, 386, 268, 92, 76, 6);
  c.fillStyle = '#7a5a4a';
  c.fill();
  tri(c, 374, 272, 490, 272, 432, 216, '#5d4030');
  tri(c, 392, 252, 472, 252, 432, 210, '#f4f9ff');
  rr(c, 414, 288, 34, 34, 4);
  c.fillStyle = '#ffd166';
  c.fill();
  c.strokeStyle = '#5d4030';
  c.lineWidth = 3.5;
  c.stroke();
  line(c, 431, 288, 431, 322, '#5d4030', 3);
  // 雪人（差异：围巾）
  ell(c, 452, 386, 34, 10, 'rgba(160,190,225,.6)');
  circ(c, 452, 356, 30, '#ffffff');
  circ(c, 452, 306, 21, '#ffffff');
  circ(c, 445, 300, 2.6, '#26302b');
  circ(c, 459, 300, 2.6, '#26302b');
  tri(c, 452, 306, 476, 311, 452, 314, '#e07a2a');
  c.beginPath();
  c.arc(452, 312, 9, 0.4, Math.PI - 0.4);
  c.strokeStyle = '#26302b';
  c.lineWidth = 2;
  c.stroke();
  const scarf = on.has('snowman') ? '#2a9d8f' : '#d94f3d';
  rr(c, 430, 322, 44, 12, 6);
  c.fillStyle = scarf;
  c.fill();
  rr(c, 462, 330, 13, 30, 5);
  c.fill();
  line(c, 426, 348, 396, 326, '#6b4a2f', 5);
  line(c, 478, 348, 506, 330, '#6b4a2f', 5);
  circ(c, 452, 348, 3.4, '#26302b');
  circ(c, 452, 362, 3.4, '#26302b');
  // 雪橇（差异：包裹）
  line(c, 76, 386, 182, 386, '#8a5a2b', 6);
  c.beginPath();
  c.moveTo(182, 386);
  c.quadraticCurveTo(202, 384, 200, 366);
  c.strokeStyle = '#8a5a2b';
  c.lineWidth = 6;
  c.stroke();
  for (const x of [92, 128, 164]) line(c, x, 386, x, 366, '#8a5a2b', 5);
  rr(c, 78, 356, 104, 12, 5);
  c.fillStyle = '#c95f4a';
  c.fill();
  if (on.has('sled')) {
    rr(c, 104, 318, 48, 38, 5);
    c.fillStyle = '#457b9d';
    c.fill();
    line(c, 128, 318, 128, 356, '#f2b544', 6);
    line(c, 104, 337, 152, 337, '#f2b544', 6);
    ell(c, 118, 314, 10, 6, '#f2b544', -0.5);
    ell(c, 138, 314, 10, 6, '#f2b544', 0.5);
  }
  // 小狗（差异：不见了）
  if (!on.has('dog')) {
    ell(c, 310, 372, 30, 17, '#c98d5a');
    circ(c, 338, 356, 14, '#c98d5a');
    ell(c, 330, 346, 7, 13, '#a06a3a', 0.4);
    circ(c, 343, 353, 2.4, '#26302b');
    circ(c, 351, 360, 3.4, '#26302b');
    for (const x of [292, 308, 326]) line(c, x, 384, x, 402, '#c98d5a', 8);
    c.beginPath();
    c.moveTo(282, 364);
    c.quadraticCurveTo(262, 350, 268, 334);
    c.strokeStyle = '#c98d5a';
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.stroke();
    rr(c, 326, 364, 18, 8, 4);
    c.fillStyle = '#d94f3d';
    c.fill();
  }
  // 飘雪
  for (let i = 0; i < 42; i++) {
    circ(c, (i * 131) % 556 + 2, (i * 97) % 420 + 4, i % 4 === 0 ? 3 : 2, 'rgba(255,255,255,.85)');
  }
}

const PAINTERS = { teahouse, pond, market, harbour, temple, snow };

// 把某个关卡的一幅画画进当前变换下（调用方负责平移/缩放与裁剪）。
export function paintScene(c, levelId, variantOn) {
  PAINTERS[levelId](c, variantOn);
}
