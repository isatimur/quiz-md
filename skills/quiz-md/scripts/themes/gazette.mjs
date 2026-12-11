// gazette: the quiz page of a broadsheet. Black ink only, a centred masthead
// between thick-and-thin rules, high-contrast display serif.

export default {
  id: 'gazette',
  label: 'Gazette',
  mood: 'broadsheet masthead, black ink only, thick-and-thin rules, centred heads',
  fonts: ['Playfair+Display:ital,wght@0,400..900;1,400..900', 'Old+Standard+TT:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-gazette{--paper:#fbfaf6;--ink:#111;--muted:#555;--accent:#111;--line:#111;--cut:#999;--head-bg:#111;--head-ink:#fbfaf6;--total-bg:#efede6;
  --display:"Playfair Display","Noto Naskh Arabic",Georgia,serif;--body:"Old Standard TT","Noto Naskh Arabic",Georgia,"Times New Roman",serif;--display-weight:900}
.theme-gazette .frame{display:none}
.theme-gazette .page{font-size:11.5pt}
.theme-gazette .sheet-head,.theme-gazette .doc-head{display:block;text-align:center;border-top:3.2pt solid var(--line);border-bottom:3.2pt solid var(--line);padding:1mm 0}
.theme-gazette .sheet-head::before,.theme-gazette .doc-head::before{content:"";display:block;border-top:.7pt solid var(--line);margin-bottom:3.5mm}
.theme-gazette .sheet-head::after,.theme-gazette .doc-head::after{content:"";display:block;border-top:.7pt solid var(--line);margin-top:3.5mm}
.theme-gazette .quiz-name{letter-spacing:.3em;color:var(--ink);font-family:var(--body);font-weight:400}
.theme-gazette .round-line{justify-content:center;margin-top:2mm}
.theme-gazette .round-rule{display:none}
.theme-gazette .round-no,.theme-gazette .doc-h{font-size:44pt;letter-spacing:-.015em}
.theme-gazette .round-count{position:absolute;inset-inline-end:0;bottom:5mm;font-family:var(--body);font-weight:400;font-style:italic;text-transform:none;letter-spacing:0;font-size:10pt}
.theme-gazette .round-title{font-family:var(--display);font-size:16pt;font-weight:500}
.theme-gazette .doc-head{position:relative}
.theme-gazette .stamp{position:absolute;inset-inline-end:0;top:6mm;border:0;border-bottom:.7pt solid var(--line);padding:0 0 .6mm;font-family:var(--body);font-weight:400;font-style:italic;text-transform:none;letter-spacing:0;font-size:10.5pt}
.theme-gazette .team-label,.theme-gazette .score,.theme-gazette .tb-label{font-family:var(--body);font-weight:700;font-variant:small-caps;letter-spacing:.06em;font-size:13pt}
.theme-gazette .team-box,.theme-gazette .score-box{border:0;border-bottom:1.6pt solid var(--line);height:10mm}
.theme-gazette .lines .n,.theme-gazette .pic-line .n{font-style:italic;font-weight:700}
.theme-gazette .lines .rule,.theme-gazette .tb-row .rule,.theme-gazette .pic-line .rule{border-bottom:.6pt solid var(--line)}
.theme-gazette .cue-head{text-align:center;border-top:2.4pt solid var(--line);border-bottom:2.4pt solid var(--line);padding:.45em 0 .5em}
.theme-gazette .cue-kicker{font-family:var(--body);font-weight:400;letter-spacing:.07em;color:var(--ink)}
.theme-gazette .cue-h{font-size:1.75em}
.theme-gazette .cue-list .n,.theme-gazette .order-list .n,.theme-gazette .key-list .n{font-family:var(--display);font-style:italic;font-weight:700;color:var(--ink)}
.theme-gazette .a-tag{border:0;border-radius:0;padding:0;font-style:italic;font-size:1em}
.theme-gazette .a-tag::after{content:":"}
.theme-gazette .key-cols{column-rule:.7pt solid var(--line);position:relative}
.theme-gazette .key-cols::before{content:"";position:absolute;top:0;bottom:0;left:50%;border-left:.7pt solid var(--line)}
.theme-gazette .key-h{justify-content:center;border-bottom:.7pt solid var(--line);font-size:1.25em}
.theme-gazette .key-h .t{flex:0 1 auto}
.theme-gazette .board-grid{border-width:0;border-top:3.2pt solid var(--line);border-bottom:3.2pt solid var(--line)}
.theme-gazette .b-head{background:none;color:var(--ink);border-bottom:1.6pt solid var(--line);font-style:italic}
.theme-gazette .b-row .b-n{font-style:italic;font-family:var(--display);color:var(--ink)}
`,
};
