/**
 * Verifica se algum dado interno (não autorizado para publicação) vazou para o
 * pacote público `dist/`.
 *
 * A lista de dados proibidos vem de `src/config/internal.ts` — módulo que não é
 * importado por nenhum componente executado no navegador. Este script não
 * imprime os valores encontrados: em caso de falha informa apenas a categoria
 * (caminho do campo, ex.: `contactEmail.address`) e o arquivo do pacote.
 *
 * Uso: node scripts/verificar-dados-publicos.mjs [pastaDoPacote]
 * Código de saída: 0 = pacote limpo · 1 = achado ou pacote ausente.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODULO_INTERNO = path.join(RAIZ, 'src', 'config', 'internal.ts');

/** Extensões binárias: não entram na varredura textual. */
const BINARIOS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.ico', '.woff2', '.zip', '.gz']);

/** Menor valor considerado: evita casamento acidental com texto comum. */
const TAMANHO_MINIMO = 6;

/** Achata um objeto em pares `{ categoria, valor }` para cada string. */
function achatarStrings(valor, prefixo, destino) {
  if (typeof valor === 'string') {
    if (valor.length >= TAMANHO_MINIMO) destino.push({ categoria: prefixo, valor });
    return;
  }
  if (Array.isArray(valor)) {
    valor.forEach((item, indice) => achatarStrings(item, `${prefixo}[${indice}]`, destino));
    return;
  }
  if (valor && typeof valor === 'object') {
    for (const [chave, filho] of Object.entries(valor)) {
      achatarStrings(filho, prefixo ? `${prefixo}.${chave}` : chave, destino);
    }
  }
}

/** Dados proibidos declarados em `src/config/internal.ts`, mais variantes codificadas. */
export async function dadosProibidos() {
  const modulo = await import(pathToFileURL(MODULO_INTERNO).href);
  const base = [];
  achatarStrings(modulo.internal, '', base);

  const proibidos = [];
  for (const item of base) {
    proibidos.push(item);
    const codificado = encodeURIComponent(item.valor);
    if (codificado !== item.valor) {
      proibidos.push({ categoria: `${item.categoria} (codificado)`, valor: codificado });
    }
  }
  return proibidos;
}

function listarArquivos(pasta) {
  const arquivos = [];
  for (const entrada of readdirSync(pasta, { withFileTypes: true })) {
    const alvo = path.join(pasta, entrada.name);
    if (entrada.isDirectory()) {
      arquivos.push(...listarArquivos(alvo));
      continue;
    }
    if (!entrada.isFile()) continue;
    if (BINARIOS.has(path.extname(entrada.name).toLowerCase())) continue;
    arquivos.push(alvo);
  }
  return arquivos;
}

/** Varre o pacote e devolve `{ arquivos, achados }` — sem expor valores. */
export function varrerPacote(pacote, proibidos) {
  if (!existsSync(pacote) || !statSync(pacote).isDirectory()) {
    throw new Error(`pacote nao encontrado: ${pacote}`);
  }

  const arquivos = listarArquivos(pacote);
  const achados = [];

  for (const arquivo of arquivos) {
    const conteudo = readFileSync(arquivo, 'utf8');
    for (const { categoria, valor } of proibidos) {
      if (conteudo.includes(valor)) {
        achados.push({ categoria, arquivo: path.relative(pacote, arquivo).replace(/\\/g, '/') });
      }
    }
  }

  return { arquivos: arquivos.length, achados };
}

async function principal() {
  const pacote = path.resolve(process.argv[2] ?? path.join(RAIZ, 'dist'));
  const proibidos = await dadosProibidos();

  let resultado;
  try {
    resultado = varrerPacote(pacote, proibidos);
  } catch (erro) {
    console.error(`   falha ${erro.message}`);
    process.exitCode = 1;
    return;
  }

  if (resultado.achados.length === 0) {
    console.log(
      `   ok   nenhum dado interno em ${path.relative(RAIZ, pacote) || pacote} (${resultado.arquivos} arquivos verificados)`,
    );
    return;
  }

  for (const achado of resultado.achados) {
    console.error(`   falha dado interno (${achado.categoria}) em ${achado.arquivo}`);
  }
  console.error('   Publicacao bloqueada: remova o dado interno do pacote antes de enviar.');
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await principal();
}
