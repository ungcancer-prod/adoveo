// Bygger de egna kampanjerna under src/kampanjer/ (en mapp per kampanj).
// Körs EFTER build/build.mjs (se .github/workflows/publicera.yml) och rör
// inte uc-p2p eller uc-gavokort: de byggs bara av build.mjs.
// Lokalt: node build/build.mjs && node build/kampanjer.mjs
//
// För varje mapp src/kampanjer/<namn>/ (namn med a-z, 0-9 och -):
//   dist/kampanj-<namn>.css = src/kampanjer/_delat/css/*.css + <namn>/css/*.css
//   dist/kampanj-<namn>.js  = src/kampanjer/_delat/js/*.js   + <namn>/js/*.js
// Filerna slås ihop i namnordning (01-, 02- …). Mappar som börjar med _
// är inga kampanjer (_delat är grunden som alla egna kampanjer delar).
//
// CSS:en behandlas exakt som i build.mjs: @@IKON@@ från src/icons/ blir
// data-URI, :not(uc-x) läggs sist i varje selektor, :root blir :where(:root).
// Funktionerna nedan är en kopia av build.mjs. build.mjs ska inte ändras
// (P2P och gåvokortet ska ligga kvar exakt som de är), så ändras något där
// får det kopieras hit för hand.

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const KAMP = join(SRC, 'kampanjer');
const OUT = join(ROOT, 'dist');
const BUMP = ':not(uc-x)';

const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
const sha = (process.env.GITHUB_SHA || 'lokalt').slice(0, 7);
const banner = (what) =>
  `/* ${what} — GENERERAD FIL, ÄNDRA INTE HÄR.\n` +
  `   Källa: github.com/ungcancer-prod/adoveo (src/kampanjer/). Byggd ${stamp}, ${sha}. */\n`;

// ---------- ikoner (kopia av build.mjs) ----------
function svgUri(svg) {
  const s = svg.replace(/\s+/g, ' ').trim().replace(/"/g, "'");
  return 'url("data:image/svg+xml,' +
    s.replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '")';
}
const icons = Object.fromEntries(
  readdirSync(join(SRC, 'icons')).filter(f => f.endsWith('.svg'))
    .map(f => [f.replace(/\.svg$/, '').toUpperCase(), svgUri(readFileSync(join(SRC, 'icons', f), 'utf8'))])
);

// ---------- specificitet (kopia av build.mjs) ----------
function skipComment(css, i) { const e = css.indexOf('*/', i + 2); return e === -1 ? css.length : e + 2; }
function skipString(css, i) {
  const q = css[i];
  for (let j = i + 1; j !== css.length; j++) {
    if (css[j] === '\\') { j++; continue; }
    if (css[j] === q) return j + 1;
  }
  return css.length;
}
function blockEnd(css, i) {
  let depth = 0;
  for (let j = i; j !== css.length; j++) {
    const c = css[j];
    if (c === '/' && css[j + 1] === '*') { j = skipComment(css, j) - 1; continue; }
    if (c === '"' || c === "'") { j = skipString(css, j) - 1; continue; }
    if (c === '{') depth++;
    if (c === '}') { depth--; if (depth === 0) return j + 1; }
  }
  throw new Error('Obalanserade klamrar i CSS:en');
}
function bumpSelector(sel) {
  const t = sel.trim();
  if (!t) return sel;
  if (t.startsWith(':root')) return sel.replace(t, ':where(:root)' + t.slice(5));
  let depth = 0, at = -1;
  for (let j = 0; j !== t.length; j++) {
    const c = t[j];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (depth === 0 && c === ':' && t[j + 1] === ':') { at = j; break; }
  }
  const bumped = at === -1 ? t + BUMP : t.slice(0, at) + BUMP + t.slice(at);
  return sel.replace(t, bumped);
}
function bumpPrelude(prelude) {
  const saved = [];
  let p = prelude.replace(/\/\*[\s\S]*?\*\//g, m => `\u0000${saved.push(m) - 1}\u0000`);
  const parts = []; let depth = 0, start = 0;
  for (let j = 0; j !== p.length; j++) {
    const c = p[j];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) { parts.push(p.slice(start, j)); start = j + 1; }
  }
  parts.push(p.slice(start));
  p = parts.map(part => {
    const m = part.match(/^((?:\s|\u0000\d+\u0000)*)([\s\S]*?)((?:\s|\u0000\d+\u0000)*)$/);
    return m[1] + bumpSelector(m[2]) + m[3];
  }).join(',');
  return p.replace(/\u0000(\d+)\u0000/g, (_, n) => saved[+n]);
}
const RECURSE = /^@(media|supports|layer|container)\b/i;
function transform(css) {
  let out = '', i = 0;
  while (i !== css.length) {
    const c = css[i];
    if (/\s/.test(c)) { out += c; i++; continue; }
    if (c === '/' && css[i + 1] === '*') { const e = skipComment(css, i); out += css.slice(i, e); i = e; continue; }
    let j = i;
    while (j !== css.length && css[j] !== '{' && css[j] !== ';' && css[j] !== '}') {
      if (css[j] === '/' && css[j + 1] === '*') { j = skipComment(css, j); continue; }
      if (css[j] === '"' || css[j] === "'") { j = skipString(css, j); continue; }
      j++;
    }
    if (j === css.length) { out += css.slice(i); break; }
    if (css[j] === '}') { out += css.slice(i, j + 1); i = j + 1; continue; }
    const prelude = css.slice(i, j);
    if (css[j] === ';') { out += prelude + ';'; i = j + 1; continue; }
    const end = blockEnd(css, j);
    const atRule = prelude.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (atRule.startsWith('@')) {
      if (RECURSE.test(atRule)) out += prelude + '{' + transform(css.slice(j + 1, end - 1)) + '}';
      else out += css.slice(i, end);
    } else {
      out += bumpPrelude(prelude) + css.slice(j, end);
    }
    i = end;
  }
  return out;
}

// ---------- bygg ----------
// Läser alla filer med ändelsen ext i mappen (om den finns), i namnordning.
function read(dir, ext) {
  const abs = join(KAMP, dir);
  if (!existsSync(abs)) return [];
  return readdirSync(abs).filter(f => f.endsWith(ext)).sort()
    .map(f => `\n/* ===== src/kampanjer/${dir}/${f} ===== */\n` + readFileSync(join(abs, f), 'utf8'));
}

if (!existsSync(KAMP)) { console.log('Inga egna kampanjer (src/kampanjer/ saknas).'); process.exit(0); }

const names = readdirSync(KAMP)
  .filter(n => !n.startsWith('_') && !n.startsWith('.') && statSync(join(KAMP, n)).isDirectory())
  .sort();
const bad = names.filter(n => !/^[a-z0-9-]+$/.test(n));
if (bad.length) throw new Error(`Mappnamn får bara ha a-z, 0-9 och -: ${bad.join(', ')}`);

mkdirSync(OUT, { recursive: true });
const built = [];
for (const n of names) {
  let css = [...read('_delat/css', '.css'), ...read(`${n}/css`, '.css')].join('\n');
  css = css.replace(/@@([A-Z0-9_-]+)@@/g, (m, k) => {
    if (!icons[k]) throw new Error(`Ikonen ${m} saknas i src/icons/ (kampanj ${n})`);
    return icons[k];
  });
  css = transform(css);
  const jsParts = read(`${n}/js`, '.js');
  if (!jsParts.length) throw new Error(`Kampanjen ${n} saknar js/*.js`);
  const js = [...read('_delat/js', '.js'), ...jsParts].join('\n');
  writeFileSync(join(OUT, `kampanj-${n}.css`), banner(`kampanj-${n}.css`) + css);
  writeFileSync(join(OUT, `kampanj-${n}.js`), banner(`kampanj-${n}.js`) + js);
  built.push(`kampanj-${n} (${css.length} + ${js.length} tecken)`);
}

// Lägg till kampanjerna i listan på dist/index.html (som build.mjs skrev).
const INDEX = join(OUT, 'index.html');
if (existsSync(INDEX) && names.length) {
  const li = names.map(n => `<li><a href="kampanj-${n}.css">kampanj-${n}.css</a> + <a href="kampanj-${n}.js">kampanj-${n}.js</a></li>`).join('');
  writeFileSync(INDEX, readFileSync(INDEX, 'utf8').replace('</ul>', li + '</ul>'));
}
console.log('Byggt (egna kampanjer):\n  ' + (built.join('\n  ') || 'inga'));
