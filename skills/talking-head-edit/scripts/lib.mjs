// Shared helpers. The engine (packages, models) is installed once in the user's home folder and reused for every video.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn, spawnSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const HOME = process.env.TALKING_HEAD_HOME || path.join(os.homedir(), '.talking-head-edit');
export const ENGINE = path.join(HOME, 'engine'), JOBS = path.join(HOME, 'jobs'), MODELS = path.join(HOME, 'models');
/** the browser is stored next to the engine, not in whatever folder the command was started from */
export const goHome = () => process.chdir(ENGINE);
export const die = (m) => { console.error('\nERROR: ' + m + '\n'); process.exit(1); };
export const jobDir = (n) => { const d = path.join(JOBS, n); if (!fs.existsSync(d)) die(`There is no job called "${n}". Jobs: ${fs.existsSync(JOBS) ? fs.readdirSync(JOBS).join(', ') || 'none' : 'none'}. Run prep.mjs first.`); return d; };
export const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { die(`Could not read ${f}: ${e.message}`); } };
export const ready = () => { if (!fs.existsSync(path.join(ENGINE, 'node_modules', 'remotion'))) die('The engine is not installed yet. Run: node "' + path.join(SKILL, 'scripts', 'setup.mjs') + '"'); };
const rq = () => createRequire(path.join(ENGINE, 'package.json'));
/** import a package from the engine folder, not from wherever the script was started */
export const load = async (n) => { const r = rq().resolve(n); return import(pathToFileURL(r).href); };
let bin;
const binDir = () => { if (bin) return bin; const base = path.join(ENGINE, 'node_modules', '@remotion'); const c = fs.readdirSync(base).find((x) => x.startsWith('compositor-')); if (!c) die('Remotion did not install its video tools for this computer. Run setup.mjs again.'); return (bin = path.join(base, c)); };
const env = () => ({ ...process.env, DYLD_LIBRARY_PATH: binDir(), LD_LIBRARY_PATH: binDir() });
const exe = (n) => path.join(binDir(), process.platform === 'win32' ? n + '.exe' : n);
export const ff = (args, name = 'ffmpeg') => { const r = spawnSync(exe(name), args, { env: env(), maxBuffer: 1 << 28 }); if (r.status !== 0) die(`${name} failed: ${(r.stderr || '').toString().slice(-900)}`); return r.stdout; };
export const ffStream = (args) => spawn(exe('ffmpeg'), args, { env: env(), stdio: ['ignore', 'pipe', 'inherit'] });
export const args = (argv) => { const o = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const k = a.slice(2); o[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else o._.push(a); } return o; };
export const download = async (url, to) => { if (fs.existsSync(to)) return; fs.mkdirSync(path.dirname(to), { recursive: true }); const r = await fetch(url); if (!r.ok) die(`Download failed (${r.status}): ${url}`); fs.writeFileSync(to + '.part', Buffer.from(await r.arrayBuffer())); fs.renameSync(to + '.part', to); };
/** never hang after a failure: say what happened and stop */
export const stopOnError = () => { const f = (e) => { console.error('\nERROR: ' + String(e?.stack ?? e).slice(0, 900) + '\n'); process.kill(process.pid, 'SIGKILL'); }; process.on('uncaughtException', f); process.on('unhandledRejection', f); };
/** the browser that draws the frames: the one setup downloaded, or, where the computer's security settings don't allow that one, the Chrome or Edge that is already installed */
export const browser = () => {
  const find = (d) => { if (!fs.existsSync(d)) return null; for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { const r = find(p); if (r) return r; } else if (/^chrome-headless-shell(\.exe)?$/.test(f.name)) return p; } return null; };
  const own = find(path.join(ENGINE, 'node_modules', '.remotion')); if (own && spawnSync(own, ['--version'], { timeout: 20000 }).status === 0) return { browserExecutable: own };
  const E = process.env, W = [E.PROGRAMFILES, E['PROGRAMFILES(X86)'], E.LOCALAPPDATA].filter(Boolean), list = process.platform === 'win32' ? [...W.map((d) => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')), ...W.map((d) => path.join(d, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))] : process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'] : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  const got = list.find((f) => fs.existsSync(f)); if (!got) die('The downloaded browser is not allowed to run on this computer and no Chrome or Edge was found. Install Google Chrome from https://www.google.com/chrome and try again.');
  return { browserExecutable: got, chromeMode: 'chrome-for-testing' };
};
