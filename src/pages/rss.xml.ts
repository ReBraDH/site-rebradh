import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { link, noticias } from '../lib/rede';

export const GET = (contexto: APIContext) =>
  rss({
    title: 'Notícias da ReBraDH',
    description: 'Novidades da Rede Brasileira de Pesquisa Jurídica em Direitos Humanos.',
    site: contexto.site!,
    customData: '<language>pt-BR</language>',
    // Textos provisórios não são enviados a quem assina o feed.
    items: noticias
      .filter((n) => !n.data.provisorio)
      .map((n) => ({ title: n.data.titulo, description: n.data.resumo, pubDate: n.data.data, link: link(`/noticias/${n.id}/`) })),
  });
