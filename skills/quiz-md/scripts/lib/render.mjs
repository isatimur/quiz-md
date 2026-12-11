// Render a quiz to one self-contained, print-ready HTML file.
//
// The pack has two parts:
//   teams  one answer sheet per round (print one set per team); no answers
//   host   cue cards (four to a page), the answer key, the scoreboard
//
// Every page is a fixed-size <section class="page">. A small inline script
// shrinks cue cards and the answer key until they fit (data-fit on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { labelsFor } from './labels.mjs';
import { DEFAULT_TEAMS, isPictureRound, roundPoints } from './validate.mjs';
import { CARDS_PER_PAGE, cueCards, keyPages, boardPages, totals } from './layout.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

export const PARTS = ['all', 'teams', 'host'];

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d5cd;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:28px;padding:32px 16px}
ol,ul{list-style:none}
.page{position:relative;flex:none;width:var(--page-w);height:var(--page-h);overflow:hidden;display:flex;flex-direction:column;
  padding:17mm 18mm 15mm;background:var(--paper);color:var(--ink);font-family:var(--body);font-size:11pt;line-height:1.35;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 14px 36px rgba(0,0,0,.16);break-after:page;break-inside:avoid;overflow-wrap:anywhere}
.frame{position:absolute;inset:8mm;pointer-events:none}
.quiz-name{font-size:9pt;line-height:1.2;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}

/* Team answer sheet */
.sheet-head{flex:none;position:relative}
.round-line{display:flex;align-items:baseline;gap:5mm;margin-top:2.5mm}
.round-no{font-family:var(--display);font-weight:var(--display-weight,700);font-size:36pt;line-height:1;color:var(--accent);white-space:nowrap}
.round-rule{flex:1;min-width:8mm;border-bottom:1.2pt solid var(--line);transform:translateY(-2.2mm)}
.round-count{font-size:9pt;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);white-space:nowrap}
.round-title{font-size:15pt;line-height:1.2;font-style:italic;margin-top:2mm}
.team-row{flex:none;display:flex;align-items:center;gap:5mm;margin-top:7mm}
.team-label{font-family:var(--display);font-weight:700;font-size:13pt;white-space:nowrap}
.team-box{flex:1;height:12.5mm;border:1.2pt solid var(--line)}
.lines{flex:1;min-height:0;display:flex;flex-direction:column;margin-top:3mm}
.lines li{flex:1 1 0;max-height:19.5mm;min-height:0;display:flex;align-items:flex-end;gap:2.5mm}
.lines .n{font-family:var(--display);font-weight:700;font-size:13pt;line-height:1;min-width:9.5mm;font-variant-numeric:tabular-nums}
.lines .rule,.tb-row .rule,.pic-line .rule{flex:1;border-bottom:.8pt solid var(--line);margin-bottom:.5mm}
.pts{font-size:8.5pt;font-weight:600;color:var(--muted);white-space:nowrap}
.tb-row{flex:none;display:flex;align-items:flex-end;gap:4mm;margin-top:8mm;height:9mm}
.tb-label{font-family:var(--display);font-weight:700;font-size:11pt;line-height:1;white-space:nowrap}
.sheet-foot{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:6mm;margin-top:7mm}
.foot-meta{font-size:9pt;color:var(--muted)}
.score{display:flex;align-items:center;gap:3mm;font-family:var(--display);font-weight:700;font-size:12pt;white-space:nowrap}
.score-box{display:block;width:21mm;height:11.5mm;border:1.2pt solid var(--line)}

/* Picture round sheet */
.pics{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:4mm 6mm;margin-top:6mm}
.pic{display:flex;flex-direction:column;min-height:0;min-width:0}
.pic-frame{position:relative;flex:1;min-height:0;border:.8pt solid var(--line);background:#fff}
.pic-frame img{position:absolute;top:2.5mm;left:2.5mm;width:calc(100% - 5mm);height:calc(100% - 5mm);object-fit:contain}
.pic-line{flex:none;display:flex;align-items:flex-end;gap:2mm;height:10.5mm}
.pic-line .n{font-family:var(--display);font-weight:700;font-size:12pt;line-height:1}

/* Host cue cards: four A6 cards on one page */
.page.cues{padding:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1fr)}
.cue{position:relative;display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;padding:10.5mm 10.5mm 9mm;font-size:calc(12pt * var(--scale,1))}
.cue:nth-child(odd){border-inline-end:.5pt dashed var(--cut)}
.cue:nth-child(-n+2){border-bottom:.5pt dashed var(--cut)}
.cue .frame{inset:4.5mm}
.cue-head{flex:none;padding-bottom:.55em;margin-bottom:.6em;border-bottom:1pt solid var(--line)}
.cue-kicker{display:flex;justify-content:space-between;gap:1em;font-size:.6em;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.cue-kicker span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cue-h{font-family:var(--display);font-weight:var(--display-weight,700);font-size:1.5em;line-height:1.08;color:var(--accent);margin-top:.25em}
.cue-sub{font-size:.95em;font-style:italic;line-height:1.2;margin-top:.15em}
.cue-body{flex:1;min-height:0;overflow:hidden}
.cue-note{font-size:.82em;font-style:italic;color:var(--muted);margin-bottom:.7em;padding-inline-start:.8em;border-inline-start:1.5pt solid var(--line)}
.cue-list li{display:flex;gap:.55em}
.cue-list li+li{margin-top:.62em}
.cue-list .n{flex:none;min-width:1.5em;font-family:var(--display);font-weight:700;font-variant-numeric:tabular-nums}
.qa{flex:1;min-width:0}
.q{line-height:1.3}
.q .pts{font-size:.7em;margin-inline-start:.4em}
.a{line-height:1.3;font-weight:700;color:var(--accent);margin-top:.1em}
.a-tag{display:inline-block;font-family:var(--display);font-size:.72em;font-weight:700;letter-spacing:.04em;padding:0 .4em;margin-inline-end:.35em;border:1pt solid currentColor;border-radius:.2em;vertical-align:.1em}
.cue-pic{display:block;height:3.4em;max-width:100%;object-fit:contain;object-position:left center;margin-bottom:.25em;border:.6pt solid var(--line);background:#fff;padding:.15em}
.order-meta{font-size:.82em;color:var(--muted);margin-bottom:.8em}
.order-list li{display:flex;align-items:baseline;gap:.5em;font-size:.92em}
.order-list li+li{margin-top:.42em}
.order-list .n{flex:none;min-width:1.4em;font-family:var(--display);font-weight:700}
.order-list .t{flex:0 1 auto;min-width:0}
.order-list .dots{flex:1;min-width:1em;border-bottom:1pt dotted var(--line);transform:translateY(-.25em)}
.order-list .c{flex:none;font-size:.8em;color:var(--muted);white-space:nowrap}
.order-total{margin-top:.9em;padding-top:.6em;border-top:1pt solid var(--line);font-size:.86em;font-weight:700}

/* Answer key and scoreboard */
.doc-head{flex:none;display:flex;align-items:flex-end;justify-content:space-between;gap:6mm;padding-bottom:3mm;border-bottom:1.2pt solid var(--line)}
.doc-h{font-family:var(--display);font-weight:var(--display-weight,700);font-size:30pt;line-height:1;color:var(--accent);margin-top:2mm}
.stamp{flex:none;font-size:9pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;padding:1.2mm 3mm;border:1.2pt solid var(--accent);color:var(--accent);white-space:nowrap}
.key-cols{flex:1;min-height:0;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:9mm;margin-top:6mm;font-size:calc(11pt * var(--scale,1))}
.key-block+.key-block{margin-top:1.3em}
.key-h{display:flex;align-items:baseline;gap:.5em;font-family:var(--display);font-weight:700;font-size:1.12em;line-height:1.2;color:var(--accent);padding-bottom:.25em;margin-bottom:.4em;border-bottom:.8pt solid var(--line)}
.key-h .t{flex:1;min-width:0;font-family:var(--body);font-weight:400;font-style:italic;font-size:.88em;color:var(--ink)}
.key-h .c{flex:none;font-family:var(--body);font-size:.72em;font-weight:600;color:var(--muted)}
.key-list li{display:flex;gap:.5em;line-height:1.3;padding:.14em 0}
.key-list .n{flex:none;min-width:1.6em;font-weight:700;font-variant-numeric:tabular-nums;color:var(--muted)}
.key-list .v{flex:1;min-width:0}
.key-list .pts{font-size:.72em;align-self:center}
.key-q{font-size:.9em;font-style:italic;margin-bottom:.2em}
.board-grid{flex:0 1 auto;min-height:0;display:flex;flex-direction:column;margin-top:7mm;border:1.2pt solid var(--line)}
.b-row{flex:0 1 24mm;min-height:0;display:grid;grid-template-columns:minmax(0,3.4fr) repeat(var(--cols),minmax(0,1fr)) minmax(0,1.5fr)}
.b-row+.b-row{border-top:.8pt solid var(--line)}
.b-row>span{display:flex;align-items:center;min-width:0;padding:0 2.5mm}
.b-row>span+span{border-inline-start:.8pt solid var(--line);justify-content:center}
.b-head{flex:none;height:13mm;background:var(--head-bg);color:var(--head-ink);font-family:var(--display);font-weight:700;font-size:11pt}
.b-head>span{flex-direction:column;justify-content:center;line-height:1.05;white-space:nowrap}
.b-head>span:first-child{align-items:flex-start}
.b-head small{font-family:var(--body);font-size:6.5pt;font-weight:600;letter-spacing:.04em;opacity:.8}
.board .sheet-foot{margin-top:auto;padding-top:6mm}
.b-row .b-n{font-style:normal;font-family:var(--display);font-weight:700;font-size:11pt;color:var(--muted)}
.b-row .b-total{background:var(--total-bg,transparent)}
.b-head .b-total{background:transparent}

[dir=rtl] *{letter-spacing:0 !important}
[dir=rtl] .round-title,[dir=rtl] .cue-sub,[dir=rtl] .cue-note,[dir=rtl] .key-h .t,[dir=rtl] .key-q{font-style:normal}

/* Theme preview */
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.previews{display:flex;flex-wrap:wrap;justify-content:center;gap:36px}
.preview-pages{display:flex;gap:14px;zoom:.34}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  body{background:none;padding:0;display:block;min-height:0}
  .page{box-shadow:none}
  .page:last-of-type{break-after:auto}
}`;

// Shrink each fitted block in small steps until its text fits. Runs again after
// web fonts and pictures load and before printing. Sets data-fit on <html>.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('[data-fitbox]').forEach(function(c){var b=c.hasAttribute('data-fit')?c:c.querySelector('[data-fit]');if(!b)return;var s=1;c.style.setProperty('--scale','1');while(b.scrollHeight>b.clientHeight+1&&s>0.56){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(b.scrollHeight>b.clientHeight+1)bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes, rtl) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (rtl) families.push('Noto+Naskh+Arabic:wght@400;700');
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** Everything the page builders share. All user text is escaped at the point of use. */
function context(doc, { images = {}, teams } = {}) {
  const d = teams === undefined ? doc : { ...doc, teams };
  return { doc: d, L: labelsFor(d), images, meta: [d.venue, d.date].filter(Boolean).join(' · ') };
}

const FRAME = '<div class="frame"></div>';
const ptsTag = (q, L) => (Number.isInteger(q.points) && q.points !== 1 ? `<span class="pts">${q.points} ${esc(L.points)}</span>` : '');
const imgSrc = (q, images) => esc(images[q.picture.src] ?? q.picture.src);
const roundName = (L, ri) => `${esc(L.round)} ${ri + 1}`;

/** One team answer sheet. It carries the round, the lines and the pictures: never a question's answer. */
function sheetPage(c, round, ri) {
  const { doc, L, images } = c;
  const n = round.questions.length;
  const last = ri === doc.rounds.length - 1;
  const picture = isPictureRound(round);
  let body;
  if (picture) {
    const cols = n <= 4 ? 2 : 3;
    body = `<ol class="pics" style="--cols:${cols}">${round.questions
      .map(
        (q, i) =>
          `<li class="pic"><div class="pic-frame"><img src="${imgSrc(q, images)}" alt="${esc(`${L.picture} ${i + 1}`)}"></div><div class="pic-line"><span class="n">${i + 1}.</span><span class="rule"></span>${ptsTag(q, L)}</div></li>`,
      )
      .join('')}</ol>`;
  } else {
    body = `<ol class="lines">${round.questions.map((q, i) => `<li><span class="n">${i + 1}.</span><span class="rule"></span>${ptsTag(q, L)}</li>`).join('')}</ol>`;
  }
  return `<section class="page sheet${picture ? ' sheet-pics' : ''}" data-part="teams">
${FRAME}
<header class="sheet-head"><p class="quiz-name" dir="auto">${esc(doc.title)}</p>
<div class="round-line"><h2 class="round-no">${roundName(L, ri)}</h2><span class="round-rule"></span><span class="round-count">${n} ${esc(L.questions)}</span></div>
${round.title ? `<p class="round-title" dir="auto">${esc(round.title)}</p>` : ''}</header>
<div class="team-row"><span class="team-label">${esc(L.teamName)}</span><span class="team-box"></span></div>
${body}
${last && doc.tiebreaker ? `<div class="tb-row"><span class="tb-label">${esc(L.tiebreaker)}</span><span class="rule"></span></div>` : ''}
<footer class="sheet-foot"><span class="foot-meta" dir="auto">${esc(c.meta)}</span><span class="score"><span>${esc(L.score)}</span><i class="score-box"></i><span>/ ${roundPoints(round)}</span></span></footer>
</section>`;
}

function cueHead(c, heading, sub, part) {
  return `<header class="cue-head"><p class="cue-kicker"><span dir="auto">${esc(c.doc.title)}</span><span>${esc(c.L.hostOnly)}${part ? ` · ${part}` : ''}</span></p>
<h3 class="cue-h">${heading}</h3>${sub ? `<p class="cue-sub" dir="auto">${esc(sub)}</p>` : ''}</header>`;
}

function cueCard(c, card) {
  const { doc, L, images } = c;
  let inner;
  if (card.kind === 'order') {
    const t = totals(doc);
    const meta = [doc.venue, doc.date, doc.host].filter(Boolean);
    inner = `${cueHead(c, esc(L.runningOrder))}
<div class="cue-body" data-fit>${meta.length ? `<p class="order-meta" dir="auto">${meta.map(esc).join(' · ')}</p>` : ''}
<ol class="order-list">${doc.rounds
      .map(
        (r, i) =>
          `<li><span class="n">${i + 1}</span><span class="t" dir="auto">${esc(r.title || `${L.round} ${i + 1}`)}</span><span class="dots"></span><span class="c">${r.questions.length} ${esc(L.questions)} · ${roundPoints(r)} ${esc(L.points)}</span></li>`,
      )
      .join('')}${doc.tiebreaker ? `<li><span class="n">+</span><span class="t">${esc(L.tiebreaker)}</span><span class="dots"></span></li>` : ''}</ol>
<p class="order-total">${t.rounds} × ${esc(L.round)} · ${t.questions} ${esc(L.questions)} · ${t.points} ${esc(L.points)} · ${t.teams} ${esc(L.teams)}</p></div>`;
  } else if (card.kind === 'tiebreaker') {
    inner = `${cueHead(c, esc(L.tiebreaker))}
<div class="cue-body" data-fit><ol class="cue-list"><li><div class="qa"><p class="q" dir="auto">${esc(doc.tiebreaker.q)}</p><p class="a" dir="auto"><b class="a-tag">${esc(L.answer)}</b>${esc(doc.tiebreaker.a)}</p></div></li></ol></div>`;
  } else {
    const { round, ri, items, part, parts } = card;
    inner = `${cueHead(c, roundName(L, ri), round.title, parts > 1 ? `${part}/${parts}` : '')}
<div class="cue-body" data-fit>${round.note && part === 1 ? `<p class="cue-note" dir="auto">${esc(round.note)}</p>` : ''}
<ol class="cue-list">${items
      .map(
        ({ q, n }) =>
          `<li><span class="n">${n}.</span><div class="qa">${q.picture ? `<img class="cue-pic" src="${imgSrc(q, images)}" alt="${esc(q.picture.alt || `${L.picture} ${n}`)}">` : ''}${
            q.q || ptsTag(q, L) ? `<p class="q" dir="auto">${esc(q.q || '')}${ptsTag(q, L)}</p>` : ''
          }<p class="a" dir="auto"><b class="a-tag">${esc(L.answer)}</b>${esc(q.a)}</p></div></li>`,
      )
      .join('')}</ol></div>`;
  }
  return `<article class="cue cue-${card.kind}" data-fitbox>${FRAME}${inner}</article>`;
}

function cuePages(c) {
  const cards = cueCards(c.doc);
  const pages = [];
  for (let i = 0; i < cards.length; i += CARDS_PER_PAGE) {
    pages.push(`<section class="page cues" data-part="host">\n${cards.slice(i, i + CARDS_PER_PAGE).map((card) => cueCard(c, card)).join('\n')}\n</section>`);
  }
  return pages;
}

function docHead(c, heading, stamp) {
  return `<header class="doc-head"><div><p class="quiz-name" dir="auto">${esc(c.doc.title)}</p><h2 class="doc-h">${esc(heading)}</h2></div>${stamp ? `<span class="stamp">${esc(stamp)}</span>` : ''}</header>`;
}

function keyBlock(c, block) {
  const { doc, L } = c;
  if (block.kind === 'tiebreaker') {
    return `<div class="key-block"><h3 class="key-h"><span>${esc(L.tiebreaker)}</span></h3><p class="key-q" dir="auto">${esc(doc.tiebreaker.q)}</p><ol class="key-list"><li><span class="n">${esc(L.answer)}</span><span class="v" dir="auto">${esc(doc.tiebreaker.a)}</span></li></ol></div>`;
  }
  const { round, ri } = block;
  return `<div class="key-block"><h3 class="key-h"><span>${roundName(L, ri)}</span><span class="t" dir="auto">${esc(round.title || '')}</span><span class="c">${roundPoints(round)} ${esc(L.points)}</span></h3>
<ol class="key-list">${round.questions.map((q, i) => `<li><span class="n">${i + 1}.</span><span class="v" dir="auto">${esc(q.a)}</span>${ptsTag(q, L)}</li>`).join('')}</ol></div>`;
}

function keyPagesHtml(c) {
  return keyPages(c.doc).map(
    (cols) => `<section class="page key" data-part="host">
${FRAME}
${docHead(c, c.L.answerKey, c.L.hostOnly)}
<div class="key-cols" data-fitbox data-fit>${[0, 1].map((i) => `<div class="key-col">${(cols[i] || []).map((b) => keyBlock(c, b)).join('\n')}</div>`).join('')}</div>
</section>`,
  );
}

function boardPagesHtml(c) {
  const { doc, L } = c;
  const tb = doc.tiebreaker ? 1 : 0;
  const cols = doc.rounds.length + tb;
  const total = doc.rounds.reduce((s, r) => s + roundPoints(r), 0);
  const head = `<div class="b-row b-head"><span>${esc(L.team)}</span>${doc.rounds.map((r, i) => `<span>${esc(L.roundShort)}${i + 1}<small>/ ${roundPoints(r)}</small></span>`).join('')}${
    tb ? `<span>${esc(L.tiebreakerShort)}</span>` : ''
  }<span class="b-total">${esc(L.total)}<small>/ ${total}</small></span></div>`;
  const cells = '<span></span>'.repeat(cols);
  return boardPages(doc).map(({ from, to }) => {
    const rows = [];
    for (let n = from; n <= to; n++) rows.push(`<div class="b-row"><span><i class="b-n">${n}</i></span>${cells}<span class="b-total"></span></div>`);
    return `<section class="page board" data-part="host">
${FRAME}
${docHead(c, L.scoreboard, '')}
<div class="board-grid" style="--cols:${cols}">${head}${rows.join('')}</div>
<footer class="sheet-foot"><span class="foot-meta" dir="auto">${esc(c.meta)}</span><span class="foot-meta">${doc.teams ?? DEFAULT_TEAMS} ${esc(L.teams)}</span></footer>
</section>`;
  });
}

/** The pages of one part, in print order. */
function packPages(c, part) {
  const teams = part === 'host' ? [] : c.doc.rounds.map((r, ri) => sheetPage(c, r, ri));
  const host = part === 'teams' ? [] : [...cuePages(c), ...keyPagesHtml(c), ...boardPagesHtml(c)];
  return [...teams, ...host];
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  const dir = langDir(lang);
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${dir}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes, dir === 'rtl') : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

const wrap = (theme, html) => `<div class="pack theme-${theme.id}" style="display:contents">\n${html}\n</div>`;

/**
 * Render the print-ready pack.
 * @param {object} doc     a valid quiz model
 * @param {object} [opts]  theme, paper, part ('all' | 'teams' | 'host'), teams, images (from loadPictures), webfonts
 */
export function renderPack(doc, { theme, paper, part = 'all', teams, images, webfonts = true } = {}) {
  if (!PARTS.includes(part)) throw new Error(`unknown part "${part}"; use one of: ${PARTS.join(', ')}`);
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const c = context(doc, { images, teams });
  return page({ doc, themes: [t], paper: p, body: wrap(t, packPages(c, part).join('\n')), webfonts });
}

/** Render the first answer sheet, the first cue cards and the scoreboard in several themes, side by side. */
export function renderPreview(doc, { themes = THEME_IDS, paper, teams, images, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const c = context(doc, { images, teams });
  const sample = [sheetPage(c, c.doc.rounds[0], 0), cuePages(c)[0], boardPagesHtml(c)[0]].join('\n');
  const body = `<div class="previews">${list
    .map((t) => `<figure class="preview"><div class="preview-pages theme-${t.id}">${sample}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}</div>`;
  return page({ doc, themes: list, paper: p, body, webfonts });
}
