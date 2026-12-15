// Monta as videoaulas do Minha Vida Financeira.
//   narração (ElevenLabs)  -> videoaulas/audio/aulaNN.mp3
//   tempos por palavra     -> videoaulas/transcricoes/aulaNN.json   (ElevenLabs Scribe)
//   fotos de cena (IA)     -> videoaulas/imagens/aulaNN_SS.(jpg|png|webp)
//   roteiro + slides       -> videoaulas/roteiros.json
// Saída em videoaulas/saida: aulaNN.mp4 (legenda gravada), aulaNN.vtt/.srt e aulaNN.jpg (capa).
// Uso: node videoaulas/render.mjs [n ...]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const DIR = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(DIR, "saida");
const TMP = path.join(DIR, ".tmp");
const W = 1920, H = 1080, FPS = 30;
const T = 0.7;     // duração das transições
const TAIL = 2.0;  // respiro no final
const lessons = JSON.parse(fs.readFileSync(path.join(DIR, "roteiros.json"), "utf8"));
const pad = (n) => String(n).padStart(2, "0");
const ff = (args) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args], { stdio: ["ignore", "inherit", "inherit"] });
const duration = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

// ---------------- tempos: palavras do roteiro <-> palavras transcritas ----------------
function timedWords(lesson) {
  const tr = JSON.parse(fs.readFileSync(path.join(DIR, "transcricoes", `aula${pad(lesson.n)}.json`), "utf8"))
    .filter((x) => !/^\[.*\]$/.test(x.t));
  const words = [];
  lesson.segments.forEach((seg, si) => seg.text.split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, seg: si })));
  if (words.length !== tr.length) throw new Error(`aula ${lesson.n}: roteiro tem ${words.length} palavras, transcrição ${tr.length}`);
  return words.map((x, i) => ({ ...x, s: tr[i].s, e: tr[i].e }));
}

// ---------------- legendas ----------------
function buildCues(words) {
  const cues = []; let cur = [];
  const len = (arr) => arr.map((x) => x.w).join(" ").length;
  const flush = () => { if (cur.length) cues.push(cur); cur = []; };
  for (let i = 0; i < words.length; i++) {
    const w = words[i]; const next = words[i + 1];
    if (cur.length && (len([...cur, w]) > 74 || w.seg !== cur[0].seg)) flush();
    cur.push(w);
    const gap = next ? next.s - w.e : 9;
    const endSentence = /[.!?]$/.test(w.w);
    const softBreak = /[,:;]$/.test(w.w) && len(cur) > 34;
    if (endSentence || softBreak || gap > 0.55) flush();
  }
  flush();
  // junta sobras curtíssimas ("Olá!" fica sozinho de propósito)
  const out = cues.map((c) => ({ start: c[0].s, end: c[c.length - 1].e, text: c.map((x) => x.w).join(" ") }));
  for (let i = 0; i < out.length; i++) {
    const nx = out[i + 1]?.start ?? out[i].end + 0.8;
    out[i].end = Math.min(nx - 0.03, out[i].end + 0.5);
    out[i].start = Math.max(0, out[i].start - 0.05);
  }
  return out;
}
function wrap2(text, max = 40) {
  if (text.length <= max) return [text];
  const ws = text.split(" "); let best = null;
  for (let i = 1; i < ws.length; i++) {
    const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" ");
    const sc = Math.max(a.length, b.length) + (/[,:;]$/.test(ws[i - 1]) ? -6 : 0);
    if (!best || sc < best.sc) best = { sc, l: [a, b] };
  }
  return best.l;
}
const stamp = (t, sep) => {
  const ms = Math.max(0, Math.round(t * 1000));
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}${sep}${String(ms % 1000).padStart(3, "0")}`;
};
const assT = (t) => { const cs = Math.round(t * 100); return `${Math.floor(cs / 360000)}:${pad(Math.floor(cs / 6000) % 60)}:${pad(Math.floor(cs / 100) % 60)}.${pad(cs % 100)}`; };
const toSrt = (c) => c.map((x, i) => `${i + 1}\n${stamp(x.start, ",")} --> ${stamp(x.end, ",")}\n${wrap2(x.text).join("\n")}\n`).join("\n");
const toVtt = (c) => "WEBVTT\n\n" + c.map((x) => `${stamp(x.start, ".")} --> ${stamp(x.end, ".")}\n${wrap2(x.text).join("\n")}\n`).join("\n");
// Legenda dinâmica (estilo CapCut): 1–3 palavras por vez, caixa alta, palavra falada em destaque e "pop" na entrada.
function capcutGroups(words) {
  const groups = []; let cur = [];
  const flush = () => { if (cur.length) groups.push(cur); cur = []; };
  for (let i = 0; i < words.length; i++) {
    const w = words[i], next = words[i + 1];
    cur.push(w);
    const chars = cur.map((x) => x.w).join(" ").length;
    const gap = next ? next.s - w.e : 9;
    if (/[.!?,:;]$/.test(w.w) || cur.length >= 3 || chars >= 16 || gap > 0.35 || (next && next.seg !== w.seg)) flush();
  }
  flush();
  return groups;
}
function toAss(words) {
  const GOLD = "&H0056C0E0&", WHITE = "&H00FFFFFF&";
  const clean = (t) => t.replace(/[{}\\]/g, "").toUpperCase();
  const groups = capcutGroups(words);
  const lines = [];
  groups.forEach((g, gi) => {
    const gEnd = Math.min(g[g.length - 1].e + 0.25, groups[gi + 1] ? groups[gi + 1][0].s : g[g.length - 1].e + 0.6);
    g.forEach((w, wi) => {
      const st = wi === 0 ? w.s - 0.04 : w.s;
      const en = wi + 1 < g.length ? g[wi + 1].s : gEnd;
      const pop = wi === 0 ? "\\fscx72\\fscy72\\t(0,110,\\fscx108\\fscy108)\\t(110,190,\\fscx100\\fscy100)" : "";
      const txt = g.map((x, k) => (k === wi ? `{\\c${GOLD}\\3c&H00221004&}${clean(x.w)}{\\c${WHITE}\\3c&H00000000&}` : clean(x.w))).join(" ");
      lines.push(`Dialogue: 0,${assT(st)},${assT(en)},Cap,,0,0,0,,{${pop}}${txt}`);
    });
  });
  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Black,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,1,0,1,7,4,2,120,120,120,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${lines.join("\n")}
`;
}

// ---------------- camadas gráficas (PNG transparente via Playwright) ----------------
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const LOGO = `<svg width="60" height="60" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#0d2242" stroke="#24508a"/><path d="M10 34 L20 24 L27 30 L38 16" stroke="#10b981" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="38" cy="16" r="4" fill="#d4ab35"/></svg>`;
const CSS = `*{box-sizing:border-box;margin:0;padding:0}html,body{background:transparent}
body{width:${W}px;height:${H}px;font-family:Inter,sans-serif;color:#fff;overflow:hidden;position:relative}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,17,31,.94) 0%,rgba(10,26,51,.86) 38%,rgba(10,26,51,.35) 62%,rgba(10,26,51,0) 80%),linear-gradient(0deg,rgba(6,17,31,.75) 0%,rgba(6,17,31,0) 30%),linear-gradient(180deg,rgba(6,17,31,.7) 0%,rgba(6,17,31,0) 22%)}
.cover .shade{background:linear-gradient(90deg,rgba(6,17,31,.95) 0%,rgba(10,26,51,.82) 45%,rgba(10,26,51,.25) 75%,rgba(10,26,51,.1) 100%),linear-gradient(0deg,rgba(6,17,31,.8) 0%,rgba(6,17,31,0) 35%)}
.top{position:absolute;top:52px;left:96px;right:96px;display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:18px}.brand b{display:block;font-size:28px;font-weight:800}
.brand small{display:block;font-size:18px;color:#e0c056;font-weight:500;margin-top:2px}
.tag{font-size:22px;font-weight:700;color:#0a1a33;background:#e0c056;padding:10px 22px;border-radius:999px}
.main{position:absolute;left:96px;width:1060px;top:215px}
.cover .main{top:250px;width:1300px}
.kicker{font-size:24px;font-weight:700;color:#34d399;text-transform:uppercase;letter-spacing:3px;margin-bottom:18px}
h1{font-size:68px;line-height:1.06;font-weight:800;letter-spacing:-1.2px;text-shadow:0 4px 30px rgba(0,0,0,.35)}
.cover h1{font-size:104px;letter-spacing:-2px}
.bar{width:120px;height:8px;border-radius:8px;background:linear-gradient(90deg,#10b981,#d4ab35);margin:30px 0 34px}
ul{list-style:none;display:flex;flex-direction:column;gap:22px}
li{font-size:40px;font-weight:600;display:flex;align-items:center;gap:24px;color:#f3f7fc;background:rgba(10,26,51,.55);border:1px solid rgba(112,151,199,.25);border-left:6px solid #10b981;padding:16px 26px;border-radius:16px;backdrop-filter:blur(2px);width:fit-content;max-width:1060px}
.num{font-size:26px;font-weight:800;color:#e0c056;min-width:34px}
.hide{visibility:hidden}
.prog{position:absolute;left:0;top:0;height:6px;background:linear-gradient(90deg,#10b981,#d4ab35)}
.foot{position:absolute;right:96px;top:122px;font-size:17px;color:#a9c0e0}
.end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(1000px 600px at 50% 40%,#132f56,#06111f)}
.end h2{font-size:64px;font-weight:800;margin-top:28px}.end p{font-size:30px;color:#e0c056;margin-top:14px}`;

function baseLayer(lesson, seg, si) {
  const cover = si === 0;
  const prog = ((si + 1) / lesson.segments.length) * 100;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body class="${cover ? "cover" : ""}">
  <div class="shade"></div><div class="prog" style="width:${prog}%"></div>
  <div class="top"><div class="brand">${LOGO}<span><b>Minha Vida Financeira</b><small>Organize · Economize · Invista</small></span></div>
  <div class="tag">Aula ${lesson.n} de ${lessons.length}</div></div>
  <div class="main"><div class="kicker">${cover ? "Escola Financeira" : esc(lesson.title)}</div>
  <h1>${esc(cover ? lesson.title : seg.slide)}</h1><div class="bar"></div>
  <ul>${seg.bullets.map((b, i) => `<li class="hide"><span class="num">${pad(i + 1)}</span>${esc(b)}</li>`).join("")}</ul></div>
  </body></html>`;
}
// camada só com o tópico k visível (o resto escondido), para entrar com fade
function bulletLayer(lesson, seg, si, k) {
  return baseLayer(lesson, seg, si)
    .replace(/<div class="shade"><\/div>/, "")
    .replace(/<div class="prog"[^>]*><\/div>/, "")
    .replace(/<div class="top">[\s\S]*?<\/div><\/div>/, "")
    .replace(/class="kicker"/, 'class="kicker hide"').replace(/<h1>/, '<h1 class="hide">').replace(/class="bar"/, 'class="bar hide"')
    .replace(new RegExp(`<li class="hide"><span class="num">${pad(k + 1)}`), `<li><span class="num">${pad(k + 1)}`);
}
const endLayer = (lesson) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
  <div class="end">${LOGO.replace(/60/g, "140")}<h2>Minha Vida Financeira</h2><p>Aula ${lesson.n} concluída · continue na plataforma</p></div></body></html>`;

// ---------------- movimento de câmera (Ken Burns) ----------------
const MOVES = [
  (n) => `z='1.0+0.10*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`,                       // aproxima
  (n) => `z='1.10-0.10*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`,                      // afasta
  (n) => `z='1.08':x='(iw-iw/zoom)*on/${n}':y='ih/2-(ih/zoom/2)'`,                                // panorâmica →
  (n) => `z='1.08':x='(iw-iw/zoom)*(1-on/${n})':y='ih/2-(ih/zoom/2)'`,                            // panorâmica ←
];
const XFADES = ["fade", "smoothleft", "circleopen", "slideleft", "fadeblack", "smoothup", "radial"];

function findImage(id, si) {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const f = path.join(DIR, "imagens", `${id}_${pad(si + 1)}.${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

async function renderLesson(browser, lesson) {
  const id = `aula${pad(lesson.n)}`;
  const audio = path.join(DIR, "audio", `${id}.mp3`);
  const work = path.join(TMP, id); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });
  const total = duration(audio);
  const words = timedWords(lesson);
  const cues = buildCues(words);
  fs.writeFileSync(path.join(OUT, `${id}.srt`), toSrt(cues));
  fs.writeFileSync(path.join(OUT, `${id}.vtt`), toVtt(cues));
  fs.writeFileSync(path.join(work, "leg.ass"), toAss(words));

  const nSeg = lesson.segments.length;
  const segStart = lesson.segments.map((_, si) => words.find((w) => w.seg === si).s - 0.25);
  segStart[0] = 0;
  const END_CARD = 3.0;
  const speechEnd = total + 0.4;
  const end = speechEnd + END_CARD;
  const bounds = [...segStart.slice(1), speechEnd]; // fim visível de cada cena

  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const shot = async (html, file) => { await page.setContent(html, { waitUntil: "load" }); await page.screenshot({ path: file, omitBackground: true }); };

  const clips = [];
  for (let si = 0; si < nSeg; si++) {
    const seg = lesson.segments[si];
    const visStart = segStart[si], visEnd = bounds[si];
    const clipStart = si === 0 ? 0 : visStart - T;               // começa antes p/ a transição
    const dur = visEnd - clipStart + (si < nSeg - 1 ? 0 : T);    // a última cena cobre a transição p/ o encerramento
    const frames = Math.ceil(dur * FPS);
    await shot(baseLayer(lesson, seg, si), path.join(work, `b${si}.png`));
    const bullets = [];
    for (let k = 0; k < seg.bullets.length; k++) {
      const f = path.join(work, `b${si}_${k}.png`);
      await shot(bulletLayer(lesson, seg, si, k), f);
      // tópicos entram ao longo dos primeiros ~70% da cena, no tempo local do clipe
      const local = (visStart - clipStart) + 0.5 + ((visEnd - visStart) * 0.7 * k) / Math.max(1, seg.bullets.length);
      bullets.push({ f, t: local });
    }
    const img = findImage(id, si);
    const inputs = img
      ? ["-loop", "1", "-framerate", String(FPS), "-t", dur.toFixed(3), "-i", img]
      : ["-f", "lavfi", "-t", dur.toFixed(3), "-i", `color=c=0x0a1a33:s=${W}x${H}:r=${FPS}`];
    inputs.push("-loop", "1", "-framerate", String(FPS), "-t", dur.toFixed(3), "-i", path.join(work, `b${si}.png`));
    bullets.forEach((b) => inputs.push("-loop", "1", "-framerate", String(FPS), "-t", dur.toFixed(3), "-i", b.f));
    const move = MOVES[(lesson.n + si) % MOVES.length](frames);
    let fc = img
      ? `[0:v]scale=${W * 2}:${H * 2}:force_original_aspect_ratio=increase,crop=${W * 2}:${H * 2},zoompan=${move}:d=1:s=${W}x${H}:fps=${FPS},setsar=1[bg];`
      : `[0:v]setsar=1[bg];`;
    // título/painel entram com fade suave
    fc += `[1:v]format=rgba,fade=t=in:st=${(visStart - clipStart + 0.05).toFixed(2)}:d=0.5:alpha=1[l0];[bg][l0]overlay=0:0[v0];`;
    bullets.forEach((b, k) => {
      fc += `[${k + 2}:v]format=rgba,fade=t=in:st=${b.t.toFixed(2)}:d=0.45:alpha=1[t${k}];[v${k}][t${k}]overlay=x='-40*max(0,1-(t-${b.t.toFixed(2)})/0.45)':y=0[v${k + 1}];`;
    });
    fc += `[v${bullets.length}]format=yuv420p[out]`;
    const clip = path.join(work, `c${si}.mp4`);
    ff([...inputs, "-filter_complex", fc, "-map", "[out]", "-t", dur.toFixed(3), "-r", String(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", clip]);
    clips.push({ clip, dur, clipStart });
  }
  // cartão final
  await shot(endLayer(lesson), path.join(work, "end.png"));
  const endDur = END_CARD + T;
  ff(["-loop", "1", "-framerate", String(FPS), "-t", endDur.toFixed(3), "-i", path.join(work, "end.png"), "-vf", `format=yuv420p,setsar=1`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", path.join(work, "end.mp4")]);
  clips.push({ clip: path.join(work, "end.mp4"), dur: endDur, clipStart: speechEnd - T });
  await page.close();

  // encadeia com transições (offset = início da transição na linha do tempo final)
  const inputs = clips.flatMap((c) => ["-i", c.clip]);
  let fc = ""; let prev = "[0:v]";
  for (let i = 1; i < clips.length; i++) {
    const offset = (i < clips.length - 1 ? segStart[i] : speechEnd) - T;
    const tr = i === clips.length - 1 ? "fadeblack" : XFADES[(lesson.n + i) % XFADES.length];
    fc += `${prev}[${i}:v]xfade=transition=${tr}:duration=${T}:offset=${offset.toFixed(3)}[x${i}];`;
    prev = `[x${i}]`;
  }
  const ass = path.join(work, "leg.ass").replace(/:/g, "\\:");
  fc += `${prev}subtitles='${ass}',format=yuv420p[v]`;
  const mp4 = path.join(OUT, `${id}.mp4`);
  ff([...inputs, "-i", audio, "-filter_complex", fc + `;[${clips.length}:a]apad,afade=t=out:st=${(end - 1.2).toFixed(2)}:d=1.2[a]`,
    "-map", "[v]", "-map", "[a]", "-t", end.toFixed(3), "-r", String(FPS),
    "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", mp4]);
  // capa
  ff(["-ss", "2.5", "-i", mp4, "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "3", path.join(OUT, `${id}.jpg`)]);
  console.log(`✓ ${id}: ${end.toFixed(1)}s, ${cues.length} legendas, ${nSeg} cenas`);
}

fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const only = process.argv.slice(2).map(Number);
const browser = await chromium.launch();
for (const l of lessons) if (!only.length || only.includes(l.n)) await renderLesson(browser, l);
await browser.close();
