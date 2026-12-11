// tavern: the pub classic. Bottle-green ink on parchment, a heavy old-style
// serif, and a single-line frame with notched corners.

const INK = '#1c4533';
// A nine-slice frame: straight edges stretch, the notched corners keep their shape.
const frame = (stroke) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M18 2H42A16 16 0 0 0 58 18V42A16 16 0 0 0 42 58H18A16 16 0 0 0 2 42V18A16 16 0 0 0 18 2Z' fill='none' stroke='${INK}' stroke-width='${stroke}'/></svg>`,
  )}")`;

export default {
  id: 'tavern',
  label: 'Tavern',
  mood: 'bottle green on parchment, heavy old-style serif, notched frame',
  fonts: ['Source+Serif+4:ital,opsz,wght@0,8..60,400..900;1,8..60,400..700'],
  css: `
.theme-tavern{--paper:#f1e6cd;--ink:${INK};--muted:#5d6f5c;--accent:${INK};--line:${INK};--cut:#8d8a72;--head-bg:${INK};--head-ink:#f4ead2;--total-bg:rgba(28,69,51,.07);
  --display:"Source Serif 4","Source Serif Pro","Iowan Old Style",Georgia,"Noto Naskh Arabic","Times New Roman",serif;--body:var(--display);--display-weight:800}
.theme-tavern .page{background:
  radial-gradient(ellipse 70% 50% at 18% 8%,rgba(255,250,232,.75),transparent 70%),
  radial-gradient(ellipse 60% 45% at 88% 96%,rgba(201,178,128,.34),transparent 70%),
  radial-gradient(ellipse 40% 30% at 96% 4%,rgba(201,178,128,.22),transparent 70%),
  var(--paper)}
.theme-tavern .frame{border:6mm solid transparent;border-image:${frame(2.1)} 20 / 6mm stretch}
.theme-tavern .cue .frame{border-width:4.2mm;border-image:${frame(2.6)} 20 / 4.2mm stretch}
.theme-tavern .page:not(.cues){padding:19mm 21mm 17mm}
.theme-tavern .round-no{font-size:50pt;font-weight:900;letter-spacing:-.015em}
.theme-tavern .round-rule{border-bottom-width:1.6pt;transform:translateY(-3mm)}
.theme-tavern .round-title{font-weight:500;font-size:17pt}
.theme-tavern .team-label{font-size:15.5pt;font-weight:800}
.theme-tavern .team-box{height:14mm;border-width:1.6pt}
.theme-tavern .lines .n{font-size:15.5pt;font-weight:800;min-width:11mm}
.theme-tavern .lines .rule,.theme-tavern .tb-row .rule{border-bottom-width:1.1pt}
.theme-tavern .score{font-size:14pt}
.theme-tavern .score-box{border-width:1.6pt}
.theme-tavern .team-box,.theme-tavern .score-box{background:rgba(255,252,240,.5)}
.theme-tavern .cue{padding:11.5mm 11.5mm 10mm}
.theme-tavern .cue-h{font-size:1.6em}
.theme-tavern .doc-h{font-size:34pt}
.theme-tavern .board .doc-head{justify-content:center;text-align:center;border-bottom:0;padding-bottom:0}
.theme-tavern .board .doc-h{display:flex;align-items:center;gap:6mm}
.theme-tavern .board .doc-h::before,.theme-tavern .board .doc-h::after{content:"";width:22mm;border-top:1.2pt solid var(--line)}
.theme-tavern .board .doc-head>div{display:flex;flex-direction:column;align-items:center}
`,
};
