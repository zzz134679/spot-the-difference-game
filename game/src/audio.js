// 合成音效：WebAudio 现场合成，零音频文件。首次点击后才建 AudioContext，
// 符合浏览器自动播放策略；M 键静音。

let ctx = null;
let muted = false;

export function setMuted(v) {
  muted = v;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, delay = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// 找对：清脆的双音，类似茶杯轻碰；连击越高音调越高。
export function sndFind(combo = 0) {
  const base = 880 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.3, 'sine', 0.12, 0.07);
}

// 点错：低沉短促的闷响。
export function sndMiss() {
  tone(180, 0.18, 'triangle', 0.14, 0, 120);
}

// 提示：柔和的铃声。
export function sndHint() {
  tone(1318, 0.5, 'sine', 0.1);
  tone(1975, 0.6, 'sine', 0.06, 0.05);
}

// 过关：五声音阶上行。
export function sndWin() {
  [523, 587, 659, 784, 880, 1046].forEach((f, i) => tone(f, 0.42, 'sine', 0.13, i * 0.11));
}

// 失败：下行三音。
export function sndLose() {
  [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, i * 0.16));
}

// 界面点击。
export function sndClick() {
  tone(660, 0.08, 'sine', 0.07);
}

// 倒计时最后五秒的滴答声，提醒玩家抓紧。
export function sndTick() {
  tone(1175, 0.07, 'square', 0.035);
}
