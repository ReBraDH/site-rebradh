import { getCollection, type CollectionEntry } from 'astro:content';
import site from '../data/site.json';

export { site };

/** Cores da identidade visual, repetidas em sequência em listas e cartões. */
export const CORES = ['#D4264A', '#6B2C91', '#0E7C73', '#B84A0C', '#16194A', '#2B5BD7', '#8A6A00'];
export const cor = (i: number) => CORES[((i % CORES.length) + CORES.length) % CORES.length];

export const MENU = [
  { rotulo: 'Início', href: '/' },
  { rotulo: 'A Rede', href: '/a-rede/' },
  { rotulo: 'Programas', href: '/programas/' },
  { rotulo: 'Grupos de Trabalho', href: '/grupos-de-trabalho/' },
  { rotulo: 'Publicações', href: '/publicacoes/' },
  { rotulo: 'Eventos', href: '/eventos/' },
  { rotulo: 'Notícias', href: '/noticias/' },
  { rotulo: 'Contato', href: '/contato/' },
];

/** Monta um endereço interno respeitando a pasta em que o site está publicado. */
export const link = (caminho: string) =>
  /^https?:/.test(caminho) ? caminho : import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + caminho.replace(/^\//, '');

/** Transforma um nome em identificador simples: "UNIJUÍ" vira "unijui". */
export const chave = (t: string) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const porOrdem = <T extends { data: { ordem: number }; id: string }>(a: T, b: T) =>
  a.data.ordem - b.data.ordem || a.id.localeCompare(b.id);

export const programas = (await getCollection('programas')).sort(porOrdem).map((p) => p.data);
export const gts = (await getCollection('gts')).map((g) => g.data).sort((a, b) => a.numero - b.numero);
export const coordenacao = (await getCollection('coordenacao')).sort(porOrdem).map((c) => c.data);
export const historia = (await getCollection('historia')).sort(porOrdem).map((h) => h.data);
export const memoria = (await getCollection('memoria')).sort(porOrdem).map((m) => m.data);
export const livros = (await getCollection('livros', (l) => l.data.publicado)).sort(porOrdem).map((l) => l.data);
export const dossies = (await getCollection('dossies', (d) => d.data.publicado)).sort(porOrdem).map((d) => d.data);
export const seminarios = (await getCollection('seminarios', (s) => s.data.publicado)).sort(porOrdem).map((s) => s.data);

/** Notícias: as datadas primeiro (mais recente no topo), depois as sem data. */
export const noticias = (await getCollection('noticias', (n) => n.data.publicado)).sort(
  (a, b) => (b.data.data?.getTime() ?? 0) - (a.data.data?.getTime() ?? 0) || porOrdem(a, b),
);
export type Noticia = CollectionEntry<'noticias'>;

export const totalRegioes = new Set(programas.map((p) => p.regiao)).size;

// Datas são guardadas sem hora; "hoje" segue o calendário de Brasília.
const hoje = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()));
const eventos = (await getCollection('eventos', (e) => e.data.publicado)).map((e) => ({ id: e.id, ...e.data }));
export type Evento = (typeof eventos)[number];
export const eventosFuturos = eventos
  .filter((e) => e.data >= hoje)
  .sort((a, b) => a.data.getTime() - b.data.getTime() || a.ordem - b.ordem);
export const eventosRealizados = eventos
  .filter((e) => e.data < hoje)
  .sort((a, b) => b.data.getTime() - a.data.getTime() || a.ordem - b.ordem);

const formatar = (opcoes: Intl.DateTimeFormatOptions) => (d: Date) =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...opcoes }).format(d);
export const dataCurta = formatar({ day: '2-digit', month: '2-digit', year: 'numeric' });
export const dia = formatar({ day: '2-digit' });
export const mesAno = (d: Date) => `${formatar({ month: 'short' })(d).replace('.', '')} ${d.getUTCFullYear()}`;

/** Título e introdução de cada página, com {programas} e {gts} trocados pelos totais atuais. */
export async function textoPagina(id: string) {
  const pagina = (await getCollection('paginas')).find((p) => p.id === id);
  if (!pagina) throw new Error(`Página "${id}" não encontrada em src/content/textos/paginas.yml`);
  const trocar = (t: string) => t.replaceAll('{programas}', String(programas.length)).replaceAll('{gts}', String(gts.length));
  return { ...pagina.data, titulo: trocar(pagina.data.titulo), introducao: trocar(pagina.data.introducao) };
}

/** Pesquisadores de um programa e os GTs de que participam, a partir das listas de membros dos GTs. */
export function pesquisadores(sigla: string) {
  const pessoas = new Map<string, { nome: string; gts: number[] }>();
  for (const gt of gts)
    for (const m of gt.membros.filter((m) => m.programas.includes(sigla))) {
      const p = pessoas.get(chave(m.nome)) ?? { nome: m.nome, gts: [] };
      if (!p.gts.includes(gt.numero)) p.gts.push(gt.numero);
      pessoas.set(chave(m.nome), p);
    }
  return [...pessoas.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Membros de um GT agrupados por programa, sem nomes repetidos. */
export function membrosPorPrograma(gt: (typeof gts)[number]) {
  const vistos = new Set<string>();
  const grupos = new Map<string, string[]>();
  for (const m of gt.membros) {
    if (vistos.has(chave(m.nome))) continue;
    vistos.add(chave(m.nome));
    const sigla = m.programas.join(' e ');
    grupos.set(sigla, [...(grupos.get(sigla) ?? []), m.nome]);
  }
  return {
    total: vistos.size,
    grupos: [...grupos]
      .map(([sigla, nomes]) => ({
        sigla,
        nomes: nomes.sort((a, b) => a.localeCompare(b, 'pt-BR')),
        logo: programas.find((p) => p.sigla === sigla)?.logo,
      }))
      .sort((a, b) => b.nomes.length - a.nomes.length || a.sigla.localeCompare(b.sigla, 'pt-BR')),
  };
}
