// Importa resultados do ElevenLabs (JSON do creative_get_flow_run_status salvo em arquivo):
//  - transcrições -> transcricoes/aulaNN.json (identifica a aula pelo início do texto)
//  - imagens      -> imagens/aulaNN_SS.png  (identifica pela descrição "scene" do roteiro)
// Uso: node importar.mjs arquivo.json [...]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const lessons = JSON.parse(fs.readFileSync(path.join(DIR, "roteiros.json"), "utf8"));
const pad = (n) => String(n).padStart(2, "0");
const norm = (s) => s.normalize("NFD").replace(/\[[^\]]*\]/g, "").replace(/[^a-z]/gi, "").toLowerCase();
for (const f of process.argv.slice(2)) {
  const j = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const t of j.transcripts || []) {
    const head = norm(t.text).slice(0, 40);
    const l = lessons.find((l) => norm(l.segments.map((x) => x.text).join(" ")).startsWith(head));
    if (!l) { console.log("? transcrição não identificada:", t.text.slice(0, 60)); continue; }
    const words = t.words.filter((w) => w.type === "word").map((w) => ({ t: w.text, s: w.start, e: w.end }));
    fs.writeFileSync(path.join(DIR, "transcricoes", `aula${pad(l.n)}.json`), JSON.stringify(words));
    console.log(`✓ transcrição aula ${l.n}: ${words.length} palavras`);
  }
  for (const m of j.media || []) {
    if (m.kind !== "image") continue;
    let hit = null;
    for (const l of lessons) l.segments.forEach((s, i) => { if (s.scene && m.prompt.includes(s.scene.slice(0, 50))) hit = { n: l.n, i }; });
    if (!hit) { console.log("? imagem não identificada:", m.prompt.slice(0, 80)); continue; }
    const out = path.join(DIR, "imagens", `aula${pad(hit.n)}_${pad(hit.i + 1)}.jpg`);
    const tmp = out + ".png";
    execFileSync("curl", ["-sS", "-o", tmp, m.master_url]);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", tmp, "-q:v", "2", out]);
    fs.rmSync(tmp);
    console.log(`✓ imagem aula ${hit.n} cena ${hit.i + 1}`);
  }
}
