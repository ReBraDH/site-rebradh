# Site da ReBraDH

Site oficial da Rede Brasileira de Pesquisa Jurídica em Direitos Humanos: <https://www.rebradh.com.br>

Feito com [Astro](https://astro.build), editado pelo [Decap CMS](https://decapcms.org) em `/admin/` e publicado no GitHub Pages.

## Onde fica cada coisa

| Conteúdo | Pasta |
| --- | --- |
| Notícias, eventos, seminários, livros, dossiês, programas, GTs, coordenação, linha do tempo e fotos | `src/content/` |
| Título e introdução das páginas | `src/content/textos/paginas.yml` |
| Aviso do topo, contatos e redes sociais | `src/data/site.json` |
| Imagens enviadas pelo painel | `public/uploads/` |
| Configuração do painel | `public/admin/config.yml` |
| Páginas e aparência | `src/pages/`, `src/components/`, `src/styles/` |

Os pesquisadores de cada programa saem das listas de membros dos GTs, e os totais (15 programas, 21 GTs) são contados sozinhos.

## Rodar no computador

Precisa do Node.js 22.23.4 ou mais novo.

```sh
npm install
npm run dev      # site em http://localhost:4321
npm run painel   # em outra janela: painel em http://localhost:4321/admin/index.html, sem login
npm run build    # confere e monta o site em dist/
```

## Publicação

Cada mudança na branch `main` publica o site (`.github/workflows/publicar.yml`). Ele também é montado de novo todo dia, para que eventos passados saiam de "Próximos eventos". O GitHub desliga esse agendamento após 60 dias sem mudanças no repositório; para religar, abra a aba Actions.

O domínio é definido em Settings > Pages. O login do painel usa um Cloudflare Worker com [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth), cujo endereço fica em `base_url`, no `config.yml` do painel. As senhas desse serviço ficam só no Cloudflare: **este repositório é público, não coloque segredos nele**.

## Licença

Conteúdo sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br), salvo indicação em contrário.
