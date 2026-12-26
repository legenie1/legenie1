// Draws the README artwork (assets/*.svg). Text is converted to outlines, so the
// files need no web font and look the same everywhere.
//
//   npm i --no-save opentype.js @fontsource/instrument-sans @fontsource/instrument-serif @fontsource/caveat
//   node scripts/build-assets.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(process.env.ASSET_DEPS || root, "noop.js"));
const opentype = require("opentype.js");
const font = (pkg, file) => {
  const b = fs.readFileSync(path.join(path.dirname(require.resolve(`@fontsource/${pkg}/package.json`)), "files", `${pkg}-latin-${file}.woff`));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const F = {
  sans: font("instrument-sans", "500-normal"),
  bold: font("instrument-sans", "600-normal"),
  serif: font("instrument-serif", "400-italic"),
  hand: font("caveat", "500-normal"),
};

const width = (f, s, size) => F[f].getAdvanceWidth(s, size);
const text = (f, s, x, y, size, fill, { anchor = "start", extra = "" } = {}) => {
  const w = width(f, s, size);
  const x0 = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
  return `<path fill="${fill}" ${extra} d="${F[f].getPath(s, x0, y, size).toPathData(1)}"/>`;
};

// ---------------------------------------------------------------- words
// English goes to assets/, every other language to assets/<lang>/.
const COPY = {
  en: {
    hero: ["From", "paper", "to product, and", "everything after."],
    role: "Senior Java fullstack developer, Forward AI engineer",
    ledger: "October, building site",
    site: "Building site",
    month: "October",
    rows: ["Cement, 40 bags", "Sand, 2 trucks", "Labour, week 2", "Transport"],
    paid: "Paid",
    due: "Due",
    intro: "I take _entrepreneurs_ through their *whole digital transformation,* and I work on _products already running,_ today at *Accenture.*",
    buttons: ["See my work", "Book a call"],
    insteadOf: "instead of",
    replaced: {
      wafly: "one shared phone",
      gestabill: "carbon receipt book",
      gestachurch: "tally board",
      phileo: "printed cards",
      rezzotrack: "a cousin’s word",
      postcraft: "a blank page",
      gestahr: "paper sign-in sheet",
      retrouvemoi: "forwarded post",
      gestaedu: "loose grade sheets",
    },
    lines: ["Product", "AI", "Delivery"],
    stack: "My stack as a metro map. Product, AI and delivery lines all meet at Java and Spring Boot.",
    locale: "en-US",
    stats: { total: "contributions in the last year", active: "active days", streak: "days, longest streak", peak: "best week" },
  },
  fr: {
    hero: ["Du", "papier", "au produit, et", "tout ce qui suit."],
    role: "Développeur Java fullstack senior, Forward AI Engineer",
    ledger: "Octobre, chantier",
    site: "Chantier",
    month: "Octobre",
    rows: ["Ciment, 40 sacs", "Sable, 2 camions", "Ouvriers, sem. 2", "Transport"],
    paid: "Payé",
    due: "Dû",
    intro: "J’accompagne les _entrepreneurs_ dans *toute leur transformation digitale,* et je travaille sur des _produits déjà en service,_ aujourd’hui chez *Accenture.*",
    buttons: ["Mes projets", "Réserver un appel"],
    insteadOf: "au lieu de :",
    replaced: {
      wafly: "un téléphone pour trois",
      gestabill: "carnet à souches",
      gestachurch: "présences au tableau",
      phileo: "cartes imprimées",
      rezzotrack: "la parole d’un cousin",
      postcraft: "la page blanche",
      gestahr: "fiche de présence",
      retrouvemoi: "photo floue relayée",
      gestaedu: "feuilles volantes",
    },
    lines: ["Produit", "IA", "Livraison"],
    stack: "Ma stack en plan de métro. Les lignes Produit, IA et Livraison se croisent à Java et Spring Boot.",
    locale: "fr-FR",
    stats: { total: "contributions en un an", active: "jours actifs", streak: "jours d’affilée, record", peak: "meilleure semaine" },
  },
};
let copy = COPY.en;

const GOLD = "#c99a3a";
const THEMES = {
  dark: { bg: "#0e0f12", edge: "#ffffff1f", fg: "#ffffff", muted: "#b9bdc5", gold: "#dcb867", plum: "#b39ac6", steel: "#8a8f99", glowG: 0.2, glowP: 0.3 },
  light: { bg: "#f8f9fa", edge: "#0e0f121a", fg: "#0e0f12", muted: "#5b606b", gold: "#9a7022", plum: "#7d6591", steel: "#5b606b", glowG: 0.3, glowP: 0.16 },
};

const MARK = {
  frame: "M9 4 H26 L36 14 V31 A5 5 0 0 1 31 36 H9 A5 5 0 0 1 4 31 V9 A5 5 0 0 1 9 4 Z",
  fold: "M26 4 V10 A4 4 0 0 0 30 14 H36",
  s: "M17.4 16.6 C16.8 15.3 15.6 14.6 14 14.6 C12 14.6 10.6 15.7 10.6 17.3 C10.6 21 17.8 19.7 17.8 23.7 C17.8 25.4 16.3 26.6 14.2 26.6 C12.4 26.6 11 25.7 10.4 24.3",
  m: "M21.6 26.6 V14.8 L25.8 21 L30 14.8 V26.6",
};
const logo = (t, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${MARK.frame}" fill="${t.fg}"/><path d="${MARK.fold}" stroke="${GOLD}" stroke-width="2"/><path d="${MARK.s}" stroke="${t.bg}" stroke-width="2.1"/><path d="${MARK.m}" stroke="${t.bg}" stroke-width="2.1"/></g>`;

const frame = (t, W, H, title, css, body, glows) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img"><title>${title}</title>
<defs><clipPath id="card"><rect width="${W}" height="${H}" rx="22"/></clipPath>
<radialGradient id="gg"><stop stop-color="${GOLD}" stop-opacity="${t.glowG}"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
<radialGradient id="gp"><stop stop-color="#826a94" stop-opacity="${t.glowP}"/><stop offset="1" stop-color="#826a94" stop-opacity="0"/></radialGradient></defs>
<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<g clip-path="url(#card)"><rect width="${W}" height="${H}" fill="${t.bg}"/>${glows}${body}</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="21.5" fill="none" stroke="${t.edge}" stroke-width="1.5"/></svg>
`;

// ---------------------------------------------------------------- hero
const AMOUNTS = [[220000, true], [150000, true], [180000, false], [45000, true]];
const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
const TOTAL = AMOUNTS.reduce((n, r) => n + r[0], 0);

const PW = 500, PH = 392, RH = 56;
const paper = () => {
  let o = `<rect width="${PW}" height="${PH}" fill="#fbfaf6"/>`;
  for (let y = 78; y < PH; y += 28) o += `<path d="M0 ${y}H${PW}" stroke="#a9bdd6" stroke-opacity=".5"/>`;
  o += `<path d="M58 0V${PH}" stroke="#d0605e" stroke-opacity=".55" stroke-width="1.5"/>`;
  for (const y of [64, 196, 328]) o += `<circle cx="28" cy="${y}" r="9" fill="#0e0f12" fill-opacity=".16"/>`;
  const ink = "#1f2a44";
  o += text("hand", copy.ledger, 78, 54, 38, ink);
  AMOUNTS.forEach(([a], i) => {
    const n = copy.rows[i];
    const y = 130 + i * RH - (i % 2) * 2;
    o += text("hand", n, 78 + (i % 3) * 3, y, 34, ink) + text("hand", money(a), PW - 28 - (i % 2) * 7, y, 34, ink, { anchor: "end" });
  });
  // the treasurer's sum, wrong the first time
  const y = 130 + 4 * RH;
  o += text("hand", "Total", 78, y, 38, ink);
  o += text("hand", "585 000", 262, y, 34, ink, { anchor: "middle" });
  o += `<path d="M212 ${y - 6}C240 ${y - 18} 280 ${y - 4} 314 ${y - 15}M216 ${y - 14}C250 ${y - 5} 282 ${y - 17} 311 ${y - 6}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
  o += text("hand", `${money(TOTAL)} ?`, PW - 22, y, 38, ink, { anchor: "end" });
  return o;
};
const product = () => {
  const ink = "#0e0f12", grey = "#5b606b";
  let o = `<rect width="${PW}" height="${PH}" fill="#fff"/><rect width="${PW}" height="78" fill="#f2f3f5"/>`;
  o += text("bold", copy.site, 28, 48, 25, ink) + text("sans", copy.month, PW - 28, 48, 20, grey, { anchor: "end" });
  AMOUNTS.forEach(([a, paid], i) => {
    const n = copy.rows[i];
    const y = 119 + i * RH;
    o += text("sans", n, 28, y, 21, ink) + text("bold", money(a), PW - 28, y, 21, ink, { anchor: "end" });
    o += `<rect x="236" y="${y - 21}" width="68" height="28" rx="14" fill="${paid ? "#d8f3e3" : "#f3e7c9"}"/>`;
    o += text("bold", paid ? copy.paid : copy.due, 270, y - 1.5, 15, paid ? "#0f6b3f" : "#7a581b", { anchor: "middle" });
    o += `<path d="M28 ${y + 21}H${PW - 28}" stroke="#e6e8ec" stroke-width="1.5"/>`;
  });
  const y = 119 + 4 * RH + 10;
  o += text("bold", "Total", 28, y, 25, ink) + text("bold", `${money(TOTAL)} FCFA`, PW - 28, y, 27, ink, { anchor: "end" });
  return o;
};

const hero = (t, mobile) => {
  const W = mobile ? 720 : 1280, H = mobile ? 1046 : 520, M = mobile ? 48 : 64;
  const k = mobile ? (W - 2 * M) / PW : 1.06;
  const px = mobile ? M : W - M - PW * k, py = mobile ? 508 : (H - PH * k) / 2;
  const size = mobile ? 79 : 70, big = size * 1.2, lh = size * 1.16;
  const y0 = mobile ? 218 : 226;
  const wx = M + width("bold", `${copy.hero[0]} `, size), ww = width("serif", copy.hero[1], big);
  let h = text("bold", copy.hero[0], M, y0, size, t.fg) + text("serif", copy.hero[1], wx, y0, big, t.gold);
  h += text("bold", copy.hero[2], M, y0 + lh, size, t.fg) + text("bold", copy.hero[3], M, y0 + 2 * lh, size, t.fg);
  const sy = y0 - size * 0.24;
  h += `<path class="strike" pathLength="1" d="M${wx - 6} ${sy + 5}C${wx + ww * 0.3} ${sy - 7} ${wx + ww * 0.6} ${sy + 9} ${wx + ww + 6} ${sy - 4}" fill="none" stroke="${t.fg}" stroke-width="5" stroke-linecap="round"/>`;
  const by = mobile ? 72 : 84;
  h += logo(t, M - 6, by - 34, 1.35) + text("bold", "Sergeo", M + 60, by + 2, 27, t.fg) + text("serif", "Moffo", M + 60 + width("bold", "Sergeo ", 27), by + 2, 33, t.gold);
  if (!mobile) h += text("sans", copy.role, M, H - 62, 23, t.muted);

  const move = (sign) => `0%,14%{transform:translateX(${-sign * PW}px)}42%,90%{transform:translateX(0)}100%{transform:translateX(${-sign * PW}px)}`;
  const css = `.win,.in,.scan,.strike{animation:10s cubic-bezier(.6,0,.3,1) infinite}
.win{transform:translateX(-${PW * 0.42}px);animation-name:w}.in{transform:translateX(${PW * 0.42}px);animation-name:i}
.scan{transform:translateX(-${PW * 0.42}px);animation-name:w,f}
.strike{stroke-dasharray:1.1;stroke-dashoffset:0;animation-name:s}
@keyframes w{${move(1)}}@keyframes i{${move(-1)}}
@keyframes f{0%,40%{opacity:1}45%,89%{opacity:0}91%,100%{opacity:1}}
@keyframes s{0%,16%{stroke-dashoffset:1.1}36%,90%{stroke-dashoffset:0}100%{stroke-dashoffset:1.1}}`;
  const panel = `<rect x="${px - 6}" y="${py + 16}" width="${PW * k + 12}" height="${PH * k}" rx="20" fill="#000" fill-opacity=".09"/>
<g transform="translate(${px} ${py}) scale(${k})"><clipPath id="p"><rect width="${PW}" height="${PH}" rx="14"/></clipPath><g clip-path="url(#p)">${paper()}
<g class="win"><g clip-path="url(#q)"><g class="in">${product()}</g></g></g><clipPath id="q"><rect width="${PW}" height="${PH}"/></clipPath>
<g class="scan"><rect x="${PW - 90}" width="90" height="${PH}" fill="url(#sw)"/><rect x="${PW - 2}" width="4" height="${PH}" fill="${GOLD}"/></g></g>
<linearGradient id="sw"><stop stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}" stop-opacity=".28"/></linearGradient></g>`;
  const glows = mobile
    ? `<circle cx="640" cy="560" r="460" fill="url(#gg)"/><circle cx="40" cy="940" r="420" fill="url(#gp)"/>`
    : `<circle cx="1120" cy="60" r="460" fill="url(#gg)"/><circle cx="620" cy="560" r="420" fill="url(#gp)"/>`;
  return frame(t, W, H, copy.hero.join(" "), css, h + panel, glows);
};

// ---------------------------------------------------------------- stack map
const desktopLines = (t) => [
  { c: t.steel, d: "M110 372H590L730 232L870 372H1170", st: [["Jenkins", 130, 372], ["SonarQube", 330, 372], ["Nexus", 530, 372], ["Docker", 950, 372], ["Azure", 1150, 372]] },
  { c: t.plum, d: "M330 92H590L730 232L870 92H950", st: [["LLMs", 350, 92], ["RAG", 540, 92], ["Agents", 950, 92]] },
  { c: t.gold, d: "M110 232H1170", st: [["React", 130, 232], ["React Native", 330, 232], ["BFF", 510, 232], ["Kafka", 950, 232], ["PostgreSQL", 1150, 232]] },
];

const mapDesktop = (t) => {
  const W = 1280, H = 470;
  let o = "", labels = "", trains = "";
  let n = 0;
  for (const l of desktopLines(t)) {
    o += `<path d="${l.d}" fill="none" stroke="${l.c}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
    trains += `<path class="tr t${n++}" pathLength="100" d="${l.d}" fill="none" stroke="${t.fg}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (const [s, x, y] of l.st) labels += `<circle cx="${x}" cy="${y}" r="10" fill="${t.bg}" stroke="${t.fg}" stroke-width="4"/>` + text("bold", s, x, y + 46, 25, t.fg, { anchor: "middle" });
  }
  labels += `<rect x="570" y="198" width="320" height="68" rx="34" fill="${t.bg}" stroke="${t.fg}" stroke-width="6"/>`;
  labels += text("bold", "Java + Spring Boot", 730, 242, 30, t.fg, { anchor: "middle" });
  labels += text("serif", copy.lines[1], 64, 104, 42, t.plum) + text("serif", copy.lines[0], 64, 190, 42, t.gold) + text("serif", copy.lines[2], 64, 336, 42, t.steel);
  return [W, H, o + trains + labels];
};
const mapMobile = (t) => {
  const W = 720, H = 1060, X = 330;
  // one vertical trunk, delivery joining from the left and AI from the right
  const trunk = `M${X} 170V1000`;
  const ai = `M${X + 210} 170V420L${X} 630`;
  const del = `M${X} 630L${X - 210} 420V170`;
  let o = "";
  const L = [[del, t.steel], [ai, t.plum], [trunk, t.gold]];
  for (const [d, c] of L) o += `<path d="${d}" fill="none" stroke="${c}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>`;
  L.forEach(([d], i) => (o += `<path class="tr t${i}" pathLength="100" d="${d}" fill="none" stroke="${t.fg}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`));
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="${t.bg}" stroke="${t.fg}" stroke-width="5"/>`;
  const st = (s, x, y) => dot(x, y) + text("bold", s, x + 26, y + 11, 31, t.fg);
  o += [["React", 200], ["Native", 300], ["BFF", 400]].map(([s, y]) => st(s, X, y)).join("");
  o += [["LLMs", 200], ["RAG", 300], ["Agents", 400]].map(([s, y]) => st(s, X + 210, y)).join("");
  o += [["Jenkins", 200], ["Docker", 300], ["Azure", 400]].map(([s, y]) => st(s, X - 210, y)).join("");
  o += [["Kafka", 800], ["PostgreSQL", 900], ["MongoDB", 1000]].map(([s, y]) => st(s, X, y)).join("");
  o += `<circle cx="${X}" cy="630" r="25" fill="${t.bg}" stroke="${t.fg}" stroke-width="7"/><circle cx="${X}" cy="630" r="10" fill="${t.gold}"/>`;
  o += text("bold", "Java +", X + 48, 652, 39, t.fg) + text("bold", "Spring Boot", X + 48, 697, 39, t.fg);
  o += text("serif", copy.lines[2], X - 210, 106, 48, t.steel, { anchor: "middle" }) + text("serif", copy.lines[0], X, 106, 48, t.gold, { anchor: "middle" }) + text("serif", copy.lines[1], X + 210, 106, 48, t.plum, { anchor: "middle" });
  return [W, H, o];
};
const map = (t, mobile) => {
  const [W, H, body] = mobile ? mapMobile(t) : mapDesktop(t);
  const css = `.tr{stroke-dasharray:5 200;stroke-dashoffset:6;animation:r 7s linear infinite}.t1{animation-delay:-2.4s;animation-duration:8s}.t2{animation-delay:-4.5s;animation-duration:6s}@keyframes r{to{stroke-dashoffset:-101}}`;
  return frame(t, W, H, copy.stack, css, body, `<circle cx="${W * 0.57}" cy="${H / 2}" r="${mobile ? 420 : 380}" fill="url(#gg)"/>`);
};

// ---------------------------------------------------------------- contributions
// One bar per week, from assets/contributions.json (see fetch-contributions.mjs).
const DAYS = JSON.parse(fs.readFileSync(path.join(root, "assets", "contributions.json"), "utf8"));
const stats = (t, mobile) => {
  const W = mobile ? 720 : 1280, H = mobile ? 840 : 400, M = mobile ? 48 : 64;
  const num = (n) => n.toLocaleString(copy.locale).replace(/\s/g, " ");
  const weeks = [];
  for (let i = 0; i < DAYS.length; i += 7) weeks.push(DAYS.slice(i, i + 7));
  const sums = weeks.map((w) => w.reduce((n, d) => n + d[1], 0));
  const max = Math.max(...sums), total = sums.reduce((a, b) => a + b, 0), active = DAYS.filter((d) => d[1]).length;
  let run = 0, streak = 0;
  for (const [, n] of DAYS) streak = Math.max(streak, (run = n ? run + 1 : 0));

  const big = mobile ? 168 : 136, y0 = mobile ? 190 : 170, small = mobile ? 62 : 46, label = mobile ? 29 : 21;
  let o = text("bold", num(total), M - 6, y0, big, t.fg) + text("sans", copy.stats.total, M, y0 + (mobile ? 66 : 52), mobile ? 34 : 25, t.muted);
  const y1 = mobile ? 368 : 312, x2 = M + (mobile ? 260 : 160);
  o += text("bold", num(active), M, y1, small, t.fg) + text("sans", copy.stats.active, M, y1 + label * 1.5, label, t.muted);
  o += text("bold", num(streak), x2, y1, small, t.fg) + text("sans", copy.stats.streak, x2, y1 + label * 1.5, label, t.muted);

  const x = mobile ? M : 520, base = mobile ? 750 : 312, h = mobile ? 230 : 200, step = (W - M - x) / weeks.length, bw = step - (mobile ? 3 : 4);
  o += `<path d="M${x} ${base + 1}H${W - M}" stroke="${t.steel}" stroke-opacity=".5" stroke-width="1.5"/>`;
  const axis = mobile ? 26 : 20;
  let lastLabel = -9;
  weeks.forEach((w, i) => {
    const bh = (sums[i] / max) * h, bx = x + i * step, r = Math.min(4, bw / 2, bh);
    if (bh) o += `<path class="b" style="animation-delay:${i * 18}ms" fill="${t.gold}" d="M${bx.toFixed(1)} ${base}v${(r - bh).toFixed(1)}q0 ${-r} ${r} ${-r}h${(bw - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}V${base}z"/>`;
    const first = w.find((d) => d[0].endsWith("-01"));
    if (!first || i - lastLabel < (mobile ? 7 : 4)) return;
    const name = new Date(first[0] + "T00:00Z").toLocaleDateString(copy.locale, { month: "short", timeZone: "UTC" }).replace(".", "");
    if (bx + width("sans", name, axis) > W - M) return;
    lastLabel = i;
    o += text("sans", name, bx, base + axis * 1.6, axis, t.muted);
  });
  const p = sums.indexOf(max), peak = `${num(max)}, ${copy.stats.peak}`, pw = width("bold", peak, mobile ? 28 : 21);
  o += text("bold", peak, Math.min(Math.max(x + p * step + bw / 2 - pw / 2, x), W - M - pw), base - h - 16, mobile ? 28 : 21, t.fg);

  const css = `.b{transform-origin:0 ${base}px;animation:g .9s cubic-bezier(.2,.8,.2,1) backwards}@keyframes g{from{transform:scaleY(.08)}}`;
  const title = `${num(total)} ${copy.stats.total}, ${num(active)} ${copy.stats.active}, ${num(streak)} ${copy.stats.streak}`;
  return frame(t, W, H, title, css, o, `<circle cx="${W * 0.8}" cy="${H}" r="${mobile ? 460 : 420}" fill="url(#gg)"/><circle cx="${W * 0.1}" cy="0" r="380" fill="url(#gp)"/>`);
};

// ---------------------------------------------------------------- intro
// "*word*" is set in the gold serif, "_word_" in the foreground colour.
const intro = (t, mobile) => {
  const W = mobile ? 720 : 1280, size = mobile ? 50 : 48, lh = size * 1.36;
  const words = [];
  let mode = "";
  for (const raw of copy.intro.split(" ")) {
    if (/^[*_]/.test(raw)) mode = raw[0];
    words.push([raw.replace(/[*_]/g, ""), mode]);
    if (/[*_]$/.test(raw)) mode = "";
  }
  let x = 0, y = size, o = "";
  for (const [w, m] of words) {
    const f = m === "*" ? "serif" : "sans", z = m === "*" ? size * 1.18 : size;
    const len = width(f, w, z);
    if (x + len > W) (x = 0), (y += lh);
    o += text(f, w, x, y, z, m === "*" ? t.gold : m ? t.fg : t.muted);
    x += len + size * 0.25;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Math.ceil(y + size * 0.42)}" role="img"><title>${copy.intro.replace(/[*_]/g, "")}</title>${o}</svg>\n`;
};

const button = (t, label, solid) => {
  const W = Math.round(width("bold", label, 17) + 44);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="44" viewBox="0 0 ${W} 44" role="img"><title>${label}</title><rect x="1" y="1" width="${W - 2}" height="42" rx="10" fill="${solid ? t.fg : "none"}" stroke="${solid ? t.fg : t.steel}" stroke-width="1.5"/>${text("bold", label, W / 2, 28, 17, solid ? t.bg : t.fg, { anchor: "middle" })}</svg>\n`;
};

// Language switch. A README can't redraw it on click, so it shows both languages and no active one.
const languageSwitch = (t) => {
  const a = width("bold", "English", 17), b = width("bold", "Français", 17), W = Math.round(a + b + 88), x = 22 + a + 12;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="44" viewBox="0 0 ${W} 44" role="img"><title>English / Français</title><rect x="1" y="1" width="${W - 2}" height="42" rx="21" fill="${t.bg}" stroke="${t.steel}" stroke-width="1.5"/>${text("bold", "English", 22, 28, 17, t.fg)}${text("bold", "Français", W - 22, 28, 17, t.fg, { anchor: "end" })}
<path d="M${x} 18h18m-5-5 5 5-5 5M${x + 20} 27h-18m5-5-5 5 5 5" fill="none" stroke="${t.gold}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`;
};

// ---------------------------------------------------------------- products
// Square tiles: a crop from assets/shots, the name, and what it replaced.
const PRODUCTS = {
  wafly: "WaFly",
  gestabill: "GestaBill",
  gestachurch: "GestaChurch",
  phileo: "Phileo",
  rezzotrack: "RezzoTrack",
  postcraft: "PostCraft",
  gestahr: "GestaHR",
  retrouvemoi: "RetrouveMoi",
  gestaedu: "GestaEdu",
};
const tile = (slug, name) => {
  const old = copy.replaced[slug];
  const img = fs.readFileSync(path.join(root, "assets", "shots", `${slug}.jpg`)).toString("base64");
  const w = width("hand", old, 42), ink = "#1f2a44";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" role="img"><title>${name}, ${copy.insteadOf} ${old}</title>
<clipPath id="c"><rect width="480" height="480" rx="26"/></clipPath><g clip-path="url(#c)"><rect width="480" height="480" fill="#fbfaf6"/>
<image width="480" height="364" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${img}"/>
${text("bold", name, 26, 411, 40, "#0e0f12")}${text("hand", old, 26, 458, 42, ink)}
<path d="M20 449C${20 + w * 0.3} 441 ${20 + w * 0.65} 452 ${32 + w} 443" fill="none" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/></g>
<rect x="1" y="1" width="478" height="478" rx="25" fill="none" stroke="#0e0f12" stroke-opacity=".16" stroke-width="2"/></svg>
`;
};

for (const [name, t] of Object.entries(THEMES)) fs.writeFileSync(path.join(root, "assets", `switch-${name}.svg`), languageSwitch(t));
for (const lang of Object.keys(COPY)) {
  copy = COPY[lang];
  const dir = path.join(root, "assets", lang === "en" ? "" : lang);
  fs.mkdirSync(dir, { recursive: true });
  const save = (name, svg) => fs.writeFileSync(path.join(dir, `${name}.svg`), svg);
  for (const [slug, name] of Object.entries(PRODUCTS)) save(`product-${slug}`, tile(slug, name));
  for (const [name, t] of Object.entries(THEMES)) {
    save(`button-site-${name}`, button(t, copy.buttons[0], true));
    save(`button-call-${name}`, button(t, copy.buttons[1], false));
    save(`button-linkedin-${name}`, button(t, "LinkedIn", false));
    for (const mobile of [false, true]) {
      const suffix = name + (mobile ? "-mobile" : "");
      save(`hero-${suffix}`, hero(t, mobile));
      save(`intro-${suffix}`, intro(t, mobile));
      save(`stack-${suffix}`, map(t, mobile));
      save(`stats-${suffix}`, stats(t, mobile));
    }
  }
}
