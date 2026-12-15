// Videoaulas publicadas (arquivos em public/videoaulas). Para publicar uma nova,
// copie aulaNN.mp4 (com legendas já gravadas) e aulaNN.jpg (capa) e adicione aqui.
const VIDEOS: Record<string, string> = {
  "educacao-financeira-do-zero": "aula01",
  "como-organizar-o-salario": "aula02",
};

export function videoDaAula(slug: string) {
  const nome = VIDEOS[slug];
  if (!nome) return null;
  return { src: `/videoaulas/${nome}.mp4`, poster: `/videoaulas/${nome}.jpg` };
}

export function temVideo(slug: string) {
  return slug in VIDEOS;
}
