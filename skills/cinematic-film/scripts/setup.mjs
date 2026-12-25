#!/usr/bin/env node
// setup.mjs : installs the engine once. Safe to run again; it also updates the engine's own code.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { SKILL, ENGINE, JOBS, MODELS, browser, die, goHome, load } from './lib.mjs';
const major = +process.versions.node.split('.')[0]; if (major < 20) die(`Node ${process.versions.node} is too old. Install Node 22 or newer from https://nodejs.org`);
for (const d of [ENGINE, JOBS, MODELS]) fs.mkdirSync(d, { recursive: true });
fs.cpSync(path.join(SKILL, 'assets', 'engine'), ENGINE, { recursive: true });
const have = path.join(ENGINE, 'node_modules', '.package-lock.json'), stamp = path.join(ENGINE, '.installed'), pkg = fs.readFileSync(path.join(ENGINE, 'package.json'), 'utf8');
if (!fs.existsSync(have) || !fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== pkg) {
  console.log('Installing packages (this is the slow part, only the first time)...');
  const r = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: ENGINE, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) die('npm install failed. Check the internet connection and run setup again.');
  fs.writeFileSync(stamp, pkg);
}
console.log('Downloading the browser used for rendering...'); goHome();
const { ensureBrowser } = await load('@remotion/renderer'); await ensureBrowser(); const used = browser(); if (used.chromeMode) console.log('This computer does not allow the downloaded browser, so rendering uses ' + used.browserExecutable);
// film grain and paper, made here so nothing has to be downloaded
const sharp = (await load('sharp')).default, tex = path.join(ENGINE, 'tex'); fs.mkdirSync(tex, { recursive: true });
const noise = (n, f) => { const b = Buffer.alloc(n * n * 3); for (let i = 0; i < n * n; i++) { const v = f(); b[i * 3] = v[0]; b[i * 3 + 1] = v[1]; b[i * 3 + 2] = v[2]; } return sharp(b, { raw: { width: n, height: n, channels: 3 } }); };
const g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
for (let i = 0; i < 4; i++) await noise(700, () => { const v = Math.max(0, Math.min(255, 128 + 95 * g())); return [v, v, v]; }).png().toFile(path.join(tex, `grain${i}.png`));
await noise(900, () => { const v = 16 * g(); return [236 + v, 230 + v, 216 + v].map((x) => Math.max(0, Math.min(255, x))); }).blur(1.1).resize(1800, 1800).jpeg({ quality: 88 }).toFile(path.join(tex, 'paper.jpg'));
console.log('\nReady. Next: node "' + path.join(SKILL, 'scripts', 'voice.mjs') + '" <job-name> --file <recording>'); process.exit(0);
