#!/usr/bin/env node
// setup.mjs : installs the engine once (about 1 GB, 3-10 minutes). Safe to run again; it also updates the engine's own code.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { SKILL, ENGINE, JOBS, MODELS, browser, die, download, goHome, load } from './lib.mjs';
const major = +process.versions.node.split('.')[0]; if (major < 20) die(`Node ${process.versions.node} is too old. Install Node 22 or newer from https://nodejs.org`);
fs.mkdirSync(ENGINE, { recursive: true }); fs.mkdirSync(JOBS, { recursive: true });
fs.cpSync(path.join(SKILL, 'assets', 'engine'), ENGINE, { recursive: true });
const have = path.join(ENGINE, 'node_modules', '.package-lock.json'), stamp = path.join(ENGINE, '.installed'), pkg = fs.readFileSync(path.join(ENGINE, 'package.json'), 'utf8');
if (!fs.existsSync(have) || !fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== pkg) {
  console.log('Installing packages (this is the slow part, only the first time)...');
  const r = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: ENGINE, stdio: 'inherit', shell: process.platform === 'win32' }); if (r.status !== 0) die('npm install failed. Check the internet connection and run setup again.'); fs.writeFileSync(stamp, pkg);
}
console.log('Downloading the person cut-out model (15 MB)...'); await download('https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx', path.join(MODELS, 'rvm.onnx'));
console.log('Downloading the browser used for rendering...'); goHome(); const { ensureBrowser } = await load('@remotion/renderer'); await ensureBrowser(); const used = browser(); if (used.chromeMode) console.log('This computer does not allow the downloaded browser, so rendering uses ' + used.browserExecutable);
console.log('\nReady. Next: node "' + path.join(SKILL, 'scripts', 'prep.mjs') + '" <clip> <job-name>'); process.exit(0);
