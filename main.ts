// 《镜湖茶馆》交卷程序（Node 22，仅标准库）。
// 把仓库里的 game/ 与 screenshots/ 原样复制到 /output（本地调试时用
// MAKEFUN_OUTPUT_DIR 代替），再用套件 vendor/makefun-game.ts 的
// buildDossier 生成 /output/dossier.json。
// 用法：mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// 先落文件，dossier 只统计已经进入 /output 的内容。
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// 与套件 RULES.txt 的 gate 上限对齐：截图 3–4 张、每张 ≤256 KiB；
// game/ ≤993 个条目、≤48 MiB；dossier 正文 ≤160 KiB。
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier written: ${join(outputDir, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`buildDossier refused this entry: ${err.message}`);
  console.error(diagnose(outputDir));
  process.exitCode = 1;
}

// buildDossier 只报告第一个问题；这里把能本地数清的问题一次列完，
// 方便修。评分器只看 /output 里的文件，不看这段输出。
function diagnose(dir: string): string {
  const problems: string[] = [];
  if (!existsSync(join(dir, 'game', 'index.html'))) {
    problems.push('game/index.html is missing');
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.')).sort();
    if (shots.length < 3 || shots.length > 4) {
      problems.push(`screenshots/ holds ${shots.length} file(s), need 3-4`);
    }
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > 262144) problems.push(`screenshots/${name} is ${size} bytes (max 262144)`);
    }
  }
  return problems.length ? problems.join('\n') : 'no local problems found';
}
