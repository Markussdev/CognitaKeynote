// Leitor mínimo de arquivos Office Open XML (.xlsx/.docx) sem dependências.
// Uso só em desenvolvimento (scripts/), nunca no runtime da apresentação.
// Lê o zip pelo diretório central e descompacta com zlib (deflate cru).

import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

export function lerZip(caminho) {
  const buf = readFileSync(caminho);
  let fim = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fim = i; break; }
  }
  if (fim < 0) throw new Error(`não é um zip válido: ${caminho}`);
  const total = buf.readUInt16LE(fim + 10);
  let p = buf.readUInt32LE(fim + 16);
  const arquivos = new Map();
  for (let n = 0; n < total; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('diretório central corrompido');
    const metodo = buf.readUInt16LE(p + 10);
    const tamComp = buf.readUInt32LE(p + 20);
    const lenNome = buf.readUInt16LE(p + 28);
    const lenExtra = buf.readUInt16LE(p + 30);
    const lenComent = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const nome = buf.toString('utf8', p + 46, p + 46 + lenNome);
    arquivos.set(nome, { metodo, tamComp, local });
    p += 46 + lenNome + lenExtra + lenComent;
  }
  return {
    nomes: () => [...arquivos.keys()],
    texto(nome) {
      const a = arquivos.get(nome);
      if (!a) return null;
      const inicio = a.local + 30 + buf.readUInt16LE(a.local + 26) + buf.readUInt16LE(a.local + 28);
      const dados = buf.subarray(inicio, inicio + a.tamComp);
      const bruto = a.metodo === 0 ? dados : a.metodo === 8 ? inflateRawSync(dados) : null;
      if (!bruto) throw new Error(`compressão não suportada (${a.metodo}) em ${nome}`);
      return bruto.toString('utf8');
    },
  };
}

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export function decodificar(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTIDADES[e] ?? m;
  });
}

function atributos(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:]+)="([^"]*)"/g)) out[m[1]] = decodificar(m[2]);
  return out;
}

/** Junta o texto de todos os <t> (ou <w:t>) de um trecho XML. */
function textoDeRuns(xml, tag = 't') {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'g');
  let s = '';
  for (const m of xml.matchAll(re)) s += decodificar(m[1]);
  return s;
}

const SPREADSHEETML = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
function semPrefixo(xml) {
  if (!xml) return xml;
  const m = xml.match(new RegExp(`xmlns:(\\w+)="${SPREADSHEETML.replace(/[./]/g, '\\$&')}"`));
  return m ? xml.replace(new RegExp(`<(/?)${m[1]}:`, 'g'), '<$1') : xml;
}

/**
 * Abre uma planilha. Retorna { abas: [nome], celula(aba, ref), intervalo(aba, 'B6:L17'), formula(aba, ref) }.
 * Os valores são os resultados em cache gravados pelo Excel (o que o arquivo mostra), sem recálculo.
 */
export function lerPlanilha(caminho) {
  const zip = lerZip(caminho);
  // Planilhas geradas pelo Open XML SDK (.NET) prefixam as tags do namespace
  // principal (<x:sheet>, <x:c>…); o Excel não. Normaliza para sem prefixo.
  const ssml = (nome) => semPrefixo(zip.texto(nome));
  const wb = ssml('xl/workbook.xml');
  const rels = zip.texto('xl/_rels/workbook.xml.rels');
  const alvo = new Map();
  for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
    const a = atributos(m[0]);
    alvo.set(a.Id, a.Target.replace(/^\/?(xl\/)?/, 'xl/'));
  }
  const abas = [];
  for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) {
    const a = atributos(m[0]);
    abas.push({ nome: a.name, arquivo: alvo.get(a['r:id']) });
  }
  const sstXml = ssml('xl/sharedStrings.xml') || '';
  const sst = [...sstXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textoDeRuns(m[1]));

  const cache = new Map();
  function aba(nome) {
    if (cache.has(nome)) return cache.get(nome);
    const info = abas.find((x) => x.nome === nome);
    if (!info) throw new Error(`aba inexistente: "${nome}" (há: ${abas.map((x) => x.nome).join(' | ')})`);
    const xml = ssml(info.arquivo);
    const celulas = new Map();
    for (const m of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const a = atributos(m[1]);
      const corpo = m[2] || '';
      const v = corpo.match(/<v>([\s\S]*?)<\/v>/);
      const f = corpo.match(/<f\b[^>]*?(?:\/>|>([\s\S]*?)<\/f>)/);
      let valor = null;
      if (a.t === 's' && v) valor = sst[Number(v[1])];
      else if (a.t === 'inlineStr') valor = textoDeRuns(corpo);
      else if (a.t === 'str' && v) valor = decodificar(v[1]);
      else if (a.t === 'b' && v) valor = v[1] === '1';
      else if (a.t === 'e' && v) valor = { erro: decodificar(v[1]) };
      else if (v) valor = Number(v[1]);
      celulas.set(a.r, { valor, formula: f ? decodificar(f[1] || '') : null, estilo: a.s });
    }
    cache.set(nome, celulas);
    return celulas;
  }

  const col = (letras) => [...letras].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
  const letras = (n) => { let s = ''; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
  const partes = (ref) => { const m = ref.match(/^([A-Z]+)(\d+)$/); return [col(m[1]), Number(m[2])]; };

  return {
    abas: abas.map((x) => x.nome),
    celulas: (nome) => aba(nome),
    celula: (nome, ref) => aba(nome).get(ref)?.valor ?? null,
    formula: (nome, ref) => aba(nome).get(ref)?.formula ?? null,
    /** Matriz [linha][coluna] de valores do intervalo. */
    intervalo(nome, faixa) {
      const [ini, fim] = faixa.split(':');
      const [c0, r0] = partes(ini);
      const [c1, r1] = partes(fim);
      const out = [];
      for (let r = r0; r <= r1; r++) {
        const linha = [];
        for (let c = c0; c <= c1; c++) linha.push(aba(nome).get(letras(c) + r)?.valor ?? null);
        out.push(linha);
      }
      return out;
    },
  };
}

/** Texto corrido de um .docx: um parágrafo por linha; tabelas com células separadas por " | ". */
export function lerDocx(caminho) {
  const zip = lerZip(caminho);
  const xml = zip.texto('word/document.xml');
  const corpo = xml.replace(/<w:tab\/>/g, '<w:t>\t</w:t>').replace(/<w:br\/>/g, '<w:t>\n</w:t>');
  const linhas = [];
  for (const m of corpo.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p\b[\s\S]*?<\/w:p>/g)) {
    if (m[0].startsWith('<w:tbl>')) {
      for (const tr of m[0].matchAll(/<w:tr\b[\s\S]*?<\/w:tr>/g)) {
        const tcs = [...tr[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map((tc) =>
          [...tc[0].matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)].map((p) => textoDeRuns(p[0], 'w:t')).join(' / ').trim());
        linhas.push('| ' + tcs.join(' | ') + ' |');
      }
    } else {
      const t = textoDeRuns(m[0], 'w:t');
      if (t.trim()) linhas.push(t);
    }
  }
  return linhas.join('\n');
}
