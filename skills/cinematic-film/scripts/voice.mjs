#!/usr/bin/env node
// voice.mjs <job> --file recording.m4a [--lang en] | --say script.txt [--voice am_michael] | --silent 20
// Makes the job folder with the narration and the time of every spoken word.
import fs from 'node:fs'; import path from 'node:path'; import { JOBS, MODELS, args, die, ff, load, ready, stopOnError } from './lib.mjs';
stopOnError(); ready(); const A = args(process.argv.slice(2)), [job] = A._;
if (!job || !(A.file || A.say || A.silent)) die('Usage: voice.mjs <job> --file <recording> [--lang en]  |  --say <script.txt> [--voice am_michael]  |  --silent <seconds>');
if (!/^[a-z0-9-]+$/i.test(job)) die('Use only letters, numbers and dashes in the job name.');
const D = path.join(JOBS, job); fs.mkdirSync(D, { recursive: true }); const out = (n) => path.join(D, n);
if (A.silent) { const dur = +A.silent; if (!(dur >= 3 && dur <= 120)) die('--silent needs a length between 3 and 120 seconds.'); ff(['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(dur), out('voice.wav')]); fs.writeFileSync(out('words.json'), '[]\n'); fs.writeFileSync(out('meta.json'), JSON.stringify({ voiceEnd: dur, silent: true })); console.log(`Job folder: ${D}\nNo narration, ${dur} s. Give each scene "at" in seconds.`); process.exit(0); }
let src = A.file && path.resolve(String(A.file));
if (A.say) {
  if (!fs.existsSync(String(A.say))) die('File not found: ' + A.say); const text = fs.readFileSync(String(A.say), 'utf8').replace(/^\uFEFF/, '').trim(); if (!text) die('The script file is empty.');
  console.log('Making the AI voice (first run downloads the voice model, about 90 MB)...'); const T = await load('@huggingface/transformers'); T.env.cacheDir = path.join(MODELS, 'hf'); const { KokoroTTS } = await load('kokoro-js');
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' }); const parts = []; let rate = 24000;
  // one sentence at a time, with a real pause between them: a line break is a short pause, an empty line a long one
  const lines = text.split(/\r?\n/).map((x) => x.trim()); let gap = 0; for (const l of lines) { if (!l) { gap = Math.max(gap, .85); continue; } const a = await tts.generate(l, { voice: A.voice || 'am_michael', speed: +(A.speed || 1) }); rate = a.sampling_rate; parts.push(new Float32Array(Math.round(rate * (parts.length ? Math.max(gap, .4) : .1))), a.audio); gap = 0; }
  const n = parts.reduce((s, p) => s + p.length, 0), pcm = Buffer.alloc(n * 2); let k = 0; for (const p of parts) for (const v of p) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 2 * k++);
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); src = out('ai-voice.wav'); fs.writeFileSync(src, Buffer.concat([h, pcm]));
}
if (!fs.existsSync(src)) die('File not found: ' + src);
ff(['-v', 'error', '-y', '-i', src, '-vn', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9', '-ar', '48000', '-ac', '2', out('voice.wav')]); ff(['-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', out('v16.wav')]);
const raw = fs.readFileSync(out('v16.wav')), at = raw.indexOf('data') + 8, pcm = new Float32Array((raw.length - at) >> 1); for (let i = 0; i < pcm.length; i++) pcm[i] = raw.readInt16LE(at + i * 2) / 32768; const dur = pcm.length / 16000; if (dur > 120) die(`The narration is ${Math.round(dur)} s long. Keep it under 120 s; 20 to 45 s works best.`);
console.log('Listening for the words (first run downloads the speech model)...'); const T = await load('@huggingface/transformers'); T.env.cacheDir = path.join(MODELS, 'hf');
const asr = await T.pipeline('automatic-speech-recognition', 'onnx-community/whisper-base_timestamped', { dtype: 'q8', device: 'cpu' }); const r = await asr(pcm, { return_timestamps: 'word', chunk_length_s: 30, stride_length_s: 5, language: A.lang || 'en', task: 'transcribe' });
// the model reports words a little late: pull them back and snap the first word after a pause to where the sound starts
const db = []; for (let i = 0; i < pcm.length; i += 320) { let e = 0; const m = Math.min(pcm.length, i + 320); for (let j = i; j < m; j++) e += pcm[j] ** 2; db.push(10 * Math.log10(e / (m - i) + 1e-9)); } const sorted = [...db].sort((a, b) => a - b), gate = Math.max(sorted[Math.floor(sorted.length * .9)] - 24, sorted[Math.floor(sorted.length * .05)] + 6), quiet = (k) => (db[k] ?? -90) < gate;
const onset = (t) => { for (let k = Math.round((t + .12) / .02); k > Math.round((t - .4) / .02) && k > 4; k--) if (!quiet(k) && quiet(k - 1) && quiet(k - 3) && quiet(k - 5)) return k * .02; return null; };
const chunks = []; for (const c of r.chunks) { const q = c.text.trim(), p = chunks[chunks.length - 1]; if (!q) continue; if (p && ((/^[.,]\d/.test(q) && /\d$/.test(p.text)) || /^%/.test(q))) { p.text = p.text.trim() + q; p.timestamp = [p.timestamp[0], c.timestamp[1]]; } else chunks.push({ ...c }); }
const words = chunks.map((c) => ({ w: c.text.trim(), s: Math.max(0, (c.timestamp[0] ?? 0) - .13), e: Math.max(.05, (c.timestamp[1] ?? c.timestamp[0] + .3) - .1) })); if (!words.length) die('No speech was found in this recording.');
words.forEach((w, i) => { const o = onset(w.s); if (o !== null && (i === 0 || o >= words[i - 1].s + .08)) w.s = o; }); words.forEach((w, i) => { const nx = words[i + 1]; if (nx && w.e > nx.s) w.e = nx.s; if (w.e < w.s + .06) w.e = w.s + .06; w.s = +w.s.toFixed(3); w.e = +w.e.toFixed(3); });
fs.writeFileSync(out('words.json'), '[\n' + words.map((w) => '  ' + JSON.stringify(w)).join(',\n') + '\n]\n'); fs.writeFileSync(out('meta.json'), JSON.stringify({ voiceEnd: words[words.length - 1].e }));
console.log(`\nJob folder: ${D}\nTimes below are seconds in the narration. The film starts "lead" seconds before it.\n\nTranscript:\n` + words.map((w) => `${w.s.toFixed(2)} ${w.w}`).join(' | ')); process.exit(0);
