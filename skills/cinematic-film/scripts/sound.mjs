// Low hits, soft hits, air and risers, all calculated here, so no sound library or licence is needed. Mixed with the narration and optional music.
import fs from 'node:fs'; import path from 'node:path'; import { ff } from './lib.mjs';
const R = 48000;
const add = (b, t, n, f) => { const o = Math.round(t * R); for (let i = 0; i < n; i++) if (o + i >= 0 && o + i < b.length) b[o + i] += f(i / R, i / n); };
/** deterministic noise, so a second render sounds the same */
const noise = (seed) => { let a = seed; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 2147483648 - 1; }; };
const make = { // the riser ends exactly on the cut
  hit: (b, t, v) => { let p = 0, l = 0; const r = noise(7); add(b, t, R * 1.6, (s) => { p += 2 * Math.PI * (38 + 52 * Math.exp(-s * 9)) / R; l += .02 * (r() - l); return v * (Math.sin(p) * Math.exp(-s * 2.7) + 2.2 * l * Math.exp(-s * 5)) * Math.min(1, s / .004); }); },
  soft: (b, t, v) => { let p = 0; add(b, t, R * .8, (s) => { p += 2 * Math.PI * (46 + 30 * Math.exp(-s * 12)) / R; return v * Math.sin(p) * Math.exp(-s * 5.5) * Math.min(1, s / .006); }); },
  air: (b, t, v) => { let l = 0, m = 0; const r = noise(11); add(b, t - .28, R * .7, (s, k) => { l += (.02 + .1 * Math.sin(Math.PI * k)) * (r() - l); m += .008 * (l - m); return v * 2.2 * (l - m) * Math.sin(Math.PI * k) ** 2; }); },
  riser: (b, t, v) => { let l = 0, m = 0, p = 0; const r = noise(23); add(b, t - .05, R * 1.3, (s, k) => { l += (.01 + .12 * k * k) * (r() - l); m += .01 * (l - m); p += 2 * Math.PI * (70 + 90 * k * k) / R; return v * (1.6 * (l - m) + .25 * Math.sin(p)) * k * k * (k > .97 ? (1 - k) / .03 : 1); }); } };
export function mix(D, film, P) {
  const dur = P.frames / 30, b = new Float32Array(Math.round(dur * R)); for (const c of P.cues) make[c.k](b, c.t, c.v);
  if (film.drone !== false) { let l = 0; const r = noise(3); for (let i = 0; i < b.length; i++) { const s = i / R, e = Math.min(1, s / 2, (dur - s) / 1.5); l += .006 * (r() - l); b[i] += e * (.022 * Math.sin(2 * Math.PI * 55 * s) + .014 * Math.sin(2 * Math.PI * 82.5 * s + Math.sin(s * .7)) + .18 * l * .4); } }
  // decode voice and music, lower the music under the words, then limit and fade
  const pcm = (f, more = []) => { const o = path.join(D, 'tmp.wav'); ff(['-v', 'error', '-y', '-i', path.join(D, f), '-vn', ...more, '-ac', '2', '-ar', String(R), '-c:a', 'pcm_s16le', o]); const raw = fs.readFileSync(o), q = raw.subarray(raw.indexOf('data') + 8); fs.unlinkSync(o); return new Int16Array(q.buffer.slice(q.byteOffset, q.byteOffset + q.length - (q.length % 4))); };
  const voice = pcm('voice.wav'), lead = Math.round(P.lead * R), music = film.music ? pcm(film.music, ['-af', 'loudnorm=I=-20:TP=-2:LRA=11']) : null, mv = film.musicVolume ?? 1, n = b.length, out = Buffer.alloc(44 + n * 4);
  let duck = 0, gain = 1; const up = 1 - Math.exp(-1 / (.03 * R)), down = 1 - Math.exp(-1 / (.35 * R)), rel = 1 - Math.exp(-1 / (.12 * R));
  for (let i = 0; i < n; i++) {
    const j = i - lead, vl = (voice[2 * j] ?? 0) / 32768, vr = (voice[2 * j + 1] ?? 0) / 32768, a = Math.min(1, Math.max(Math.abs(vl), Math.abs(vr)) * 6); duck += (a - duck) * (a > duck ? up : down);
    const k = music ? 2 * (i % (music.length >> 1)) : 0, g = mv * (1 - .6 * duck), l = vl + b[i] + (music ? music[k] / 32768 * g : 0), r = vr + b[i] + (music ? music[k + 1] / 32768 * g : 0), pk = Math.max(Math.abs(l), Math.abs(r)), want = pk > .86 ? .86 / pk : 1; gain = want < gain ? want : gain + (want - gain) * rel;
    const fade = Math.min(1, (n - i) / (.7 * R)), w = (x, o) => out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x * gain * fade)) * 32767), o); w(l, 44 + i * 4); w(r, 46 + i * 4); }
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(R, 24); out.writeUInt32LE(R * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * 4, 40); fs.writeFileSync(path.join(D, 'mix.wav'), out);
}
