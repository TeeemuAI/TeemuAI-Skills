// Turns film.json and the transcript into timed scenes and a sound list. All times in the result are film seconds.
export const SIZES = { vertical: [1080, 1920], wide: [1920, 1080], square: [1080, 1080] };
export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[\u2018\u2019]/g, "'").replace(/(\d),(?=\d)/g, '$1').replace(/[^\p{L}\p{N}.' ]/gu, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
/** what each scene type needs, its start effect, its sound and the shortest time it can be read in */
export const TYPES = {
  faces: { need: ['images'], in: 'pixel', sound: 'none', min: 1.5 }, picture: { need: ['image'], in: 'none', sound: 'none', min: .5 }, video: { need: ['video'], in: 'none', sound: 'none', min: .5 },
  mask: { need: ['text', 'image'], in: 'none', sound: 'hit', min: .7 }, flash: { need: ['images', 'text'], in: 'pixel', sound: 'hit', min: .9 }, type: { need: ['text'], in: 'none', sound: 'hit', min: .8 },
  headline: { need: ['text', 'source'], in: 'none', sound: 'air', min: 1 }, stack: { need: ['items'], in: 'none', sound: 'none', min: 1.2 }, name: { need: ['text', 'image'], in: 'none', sound: 'soft', min: .7 },
  count: { need: ['to'], in: 'none', sound: 'riser', min: 1.2 }, network: { need: [], in: 'none', sound: 'none', min: .4 }, words: { need: [], in: 'none', sound: 'none', min: .8 }, black: { need: [], in: 'none', sound: 'none', min: .2 }, end: { need: ['text'], in: 'none', sound: 'none', min: 1 } };
export const files = (s) => [s.image, s.video, s.logo, ...(s.images ?? []).map((x) => x?.image ?? x)].filter((x) => typeof x === 'string');
export function plan(film, words, meta) {
  const errors = [], warnings = [], tok = [], own = []; words.forEach((w, i) => norm(w.w).split(' ').filter(Boolean).forEach((q) => { tok.push(q); own.push(i); }));
  const find = (say, from) => { const tk = norm(say).split(' ').filter(Boolean); if (!tk.length) return null; for (let j = 0; j + tk.length <= tok.length; j++) if (own[j] >= from && tk.every((q, k) => tok[j + k] === q)) return own[j]; return null; };
  const lead = film.lead ?? 0, S = []; let ptr = 0; if (film.size && !SIZES[film.size]) errors.push(`size: "${film.size}" is not one of ${Object.keys(SIZES).join(', ')}.`); if (!film.scenes?.length) errors.push('Add at least one scene.'); if (film.accent && !/^#[0-9a-f]{6}$/i.test(film.accent)) errors.push('accent: use a hex colour such as "#ff5a1f".');
  (film.scenes ?? []).forEach((s, i) => {
    const L = `scene ${i + 1} (${s.type ?? 'no type'})`, T = TYPES[s.type]; if (!T) return errors.push(`${L}: type must be one of ${Object.keys(TYPES).join(', ')}.`);
    for (const k of T.need) if (s[k] === undefined || s[k] === '' || (Array.isArray(s[k]) && !s[k].length)) errors.push(`${L}: "${k}" is missing.`);
    let t; if (s.at === 'start') t = 0; else if (typeof s.at === 'number') t = s.at; else { const k = find(s.at, ptr); if (k === null) return errors.push(`${L}: "${s.at ?? ''}" was not found after "${words[Math.max(0, ptr - 1)]?.w ?? 'the start'}". The transcript continues: "${words.slice(ptr, ptr + 14).map((w) => w.w).join(' ')}..."`); ptr = k; t = words[k].s + lead - .12; }
    t = Math.max(0, t + (s.shift ?? 0)); const p = S[S.length - 1]; if (!p && t > .04) errors.push(`${L}: the first scene must be at "start".`); if (p && t <= p.t) errors.push(`${L}: starts at ${t.toFixed(2)} s, but the scene before it starts at ${p.t.toFixed(2)} s.`);
    S.push({ ...s, i, t, fx: s.in ?? T.in, sound: s.sound ?? T.sound });
  });
  const end = Math.max((S[S.length - 1]?.t ?? 0) + (TYPES[S[S.length - 1]?.type]?.min ?? 1), meta.voiceEnd + lead) + (film.tail ?? 1.2), frames = Math.max(30, Math.round(end * 30));
  S.forEach((s, i) => { s.e = S[i + 1]?.t ?? frames / 30; const d = s.e - s.t, m = TYPES[s.type].min; if (d < m - .05) warnings.push(`scene ${s.i + 1} (${s.type}) lasts ${d.toFixed(1)} s, which is short. Aim for at least ${m} s.`); if (['picture', 'video', 'headline'].includes(s.type) && d > 4.5) warnings.push(`scene ${s.i + 1} (${s.type}) lasts ${d.toFixed(1)} s. Split it, or the film loses its pace.`); });
  const vol = { hit: .55, soft: .3, air: .22, riser: .3 }, cues = []; S.forEach((s) => { if (s.sound === 'none') return; if (!(s.sound in vol)) return errors.push(`scene ${s.i + 1}: sound must be hit, soft, air, riser or none.`); cues.push({ t: s.t, k: s.sound, v: vol[s.sound] }); });
  const hits = cues.filter((c) => c.k === 'hit').length; if (hits > 5) warnings.push(`${hits} big hits. They stop working when there are many: keep two to four and set "sound": "none" on the rest.`);
  return { errors, warnings, scenes: S, frames, cues, lead, words: words.map((w) => ({ w: w.w, s: w.s + lead, e: w.e + lead })) };
}
