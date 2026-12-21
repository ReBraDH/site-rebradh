// Copia o Decap CMS (painel /admin) para dentro do site, para que ele não dependa de servidores externos.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const origem = fileURLToPath(new URL('../node_modules/decap-cms/dist/', import.meta.url));
const destino = fileURLToPath(new URL('../public/admin/decap/', import.meta.url));

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
for (const arquivo of readdirSync(origem)) {
  if (arquivo.endsWith('decap-cms.js') || arquivo.endsWith('.LICENSE.txt')) cpSync(origem + arquivo, destino + arquivo);
}
