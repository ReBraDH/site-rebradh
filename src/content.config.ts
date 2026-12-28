import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// O painel pode gravar campos opcionais vazios como "" ou null; aqui os dois viram "não preenchido".
const vazio = (v: unknown) => (v === '' || v === null ? undefined : v);
const texto = z.preprocess(vazio, z.coerce.string().optional());
const url = z.preprocess(vazio, z.url().optional());
const data = z.preprocess(vazio, z.coerce.date().optional());
const ordem = z.preprocess(vazio, z.coerce.number().default(100));
const provisorio = z.preprocess(vazio, z.boolean().default(false));
const publicado = z.preprocess(vazio, z.boolean().default(true));

const yml = (pasta: string) => glob({ pattern: '**/*.yml', base: `./src/content/${pasta}` });

const noticias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/noticias' }),
  schema: z.object({
    titulo: z.string(),
    categoria: z.string(),
    data,
    resumo: texto,
    imagem: texto,
    imagem_alt: texto,
    imagem_foco: z.preprocess(vazio, z.enum(['Topo', 'Centro', 'Base']).default('Topo')),
    destaque: z.preprocess(vazio, z.boolean().default(false)),
    ordem,
    provisorio,
    publicado,
    // Textos mais curtos para o cartão da página inicial; o que faltar vem da própria notícia.
    inicio: z.preprocess((v) => v ?? {}, z.object({
      rotulo: texto, titulo: texto, resumo: texto, imagem: texto, link: url, acao: texto,
      capa_de_livro: z.preprocess(vazio, z.boolean().default(false)),
    })),
  }),
});

const eventos = defineCollection({
  loader: yml('eventos'),
  schema: z.object({
    titulo: z.string(),
    data: z.coerce.date(),
    quando: texto,
    periodo: z.enum(['Mês', 'Semestre']).nullish().transform((v) => v ?? 'Mês'),
    etapa: texto,
    ciclo: texto,
    formato: texto,
    local: texto,
    descricao: texto,
    inscricao: url,
    gravacao: url,
    ordem,
    publicado,
  }),
});

const seminarios = defineCollection({
  loader: yml('seminarios'),
  schema: z.object({
    numero: z.string(),
    titulo: z.string(),
    quando: z.string(),
    local: z.string(),
    descricao: texto,
    link: url,
    fotos: z.preprocess((v) => v ?? [], z.array(z.object({ foto: z.string(), descricao: z.string() }))),
    ordem,
    provisorio,
    publicado,
  }),
});

const livros = defineCollection({
  loader: yml('publicacoes/livros'),
  schema: z.object({
    titulo: z.string(),
    ano: z.coerce.string(),
    organizacao: z.string(),
    editora: texto,
    isbn: texto,
    doi: texto,
    capa: texto,
    pdf: url,
    citar: url,
    ordem,
    provisorio,
    publicado,
  }),
});

const dossies = defineCollection({
  loader: yml('publicacoes/dossies'),
  schema: z.object({
    titulo: z.string(),
    gt: texto,
    ano: z.coerce.string(),
    revista: z.string(),
    instituicao: texto,
    organizacao: z.string(),
    situacao: z.preprocess(vazio, z.enum(['Publicado', 'Em andamento']).default('Publicado')),
    previsao: texto,
    noticia: texto,
    link: url,
    ordem,
    provisorio,
    publicado,
  }),
});

const programas = defineCollection({
  loader: yml('programas'),
  schema: z.object({
    sigla: z.string(),
    sigla_programa: z.preprocess(vazio, z.string().default('PPGD')),
    instituicao: z.string(),
    programa: z.string(),
    nivel: z.string(),
    nota: z.string(),
    local: z.string(),
    regiao: z.enum(['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul']),
    logo: texto,
    site: url,
    ordem,
  }),
});

const gts = defineCollection({
  loader: yml('gts'),
  schema: z.object({
    numero: z.coerce.number(),
    titulo: z.string(),
    descricao: z.string(),
    ementa: z.array(z.string()).default([]),
    membros: z.array(z.object({ nome: z.string(), tratamento: texto, programas: z.array(z.string()).min(1) })).default([]),
  }),
});

const coordenacao = defineCollection({
  loader: yml('coordenacao'),
  schema: z.object({ nome: z.string(), tratamento: texto, cargo: z.string(), programa: z.string(), foto: texto, ordem }),
});

const paginas = defineCollection({
  loader: file('src/content/textos/paginas.yml'),
  schema: z.object({ nome: z.string(), titulo: z.string(), introducao: z.string() }),
});

const historia = defineCollection({
  loader: yml('historia'),
  schema: z.object({ quando: z.string(), titulo: z.string(), texto: z.string(), ordem }),
});

const memoria = defineCollection({
  loader: yml('memoria'),
  schema: z.object({ foto: z.string(), descricao: z.string(), legenda: z.string(), ordem }),
});

export const collections = { noticias, eventos, seminarios, livros, dossies, programas, gts, coordenacao, paginas, historia, memoria };
