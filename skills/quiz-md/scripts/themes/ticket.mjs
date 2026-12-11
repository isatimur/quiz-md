// ticket: an admit-one stub. Tall condensed capitals, monospace labels,
// one signal red, perforation dots instead of rules.

export default {
  id: 'ticket',
  label: 'Ticket',
  mood: 'admit-one stub: tall condensed capitals, monospace labels, signal red, perforations',
  fonts: ['Bebas+Neue', 'IBM+Plex+Mono:wght@400;600', 'IBM+Plex+Sans:ital,wght@0,400;0,600;1,400'],
  css: `
.theme-ticket{--paper:#fbf6ec;--ink:#1b1b1b;--muted:#6b665d;--accent:#c8102e;--line:#1b1b1b;--cut:#a39c8e;--head-bg:#c8102e;--head-ink:#fff;--total-bg:#f6e3d8;
  --display:"Bebas Neue","Noto Naskh Arabic","Arial Narrow",Impact,sans-serif;--body:"IBM Plex Sans","Noto Naskh Arabic","Helvetica Neue",Arial,sans-serif;--mono:"IBM Plex Mono","Noto Naskh Arabic",Menlo,monospace;--display-weight:400}
.theme-ticket .frame{inset:7mm;border:1.4pt solid var(--accent);border-radius:4mm}
.theme-ticket .cue .frame{inset:4mm;border-width:1.2pt;border-radius:3mm}
.theme-ticket .page:not(.cues){padding:15mm 17mm 14mm}
.theme-ticket .quiz-name,.theme-ticket .round-count,.theme-ticket .foot-meta,.theme-ticket .pts,.theme-ticket .cue-kicker,.theme-ticket .order-list .c,.theme-ticket .key-h .c{font-family:var(--mono);font-weight:400}
.theme-ticket .quiz-name{letter-spacing:.08em}
.theme-ticket .round-no,.theme-ticket .doc-h{font-size:64pt;line-height:.86;letter-spacing:.01em;margin-top:1mm}
.theme-ticket .round-line{align-items:flex-end}
.theme-ticket .round-rule{border-bottom:2.4pt dotted var(--line);transform:translateY(-3mm)}
.theme-ticket .round-count{transform:translateY(-2mm)}
.theme-ticket .round-title{font-style:normal;font-weight:600;font-size:14pt;text-transform:uppercase;letter-spacing:.05em}
.theme-ticket .stamp{font-family:var(--mono);background:var(--accent);color:#fff;transform:rotate(-3deg)}
.theme-ticket .team-label,.theme-ticket .score,.theme-ticket .tb-label{font-family:var(--mono);font-weight:600;font-size:10.5pt;text-transform:uppercase;letter-spacing:.06em}
.theme-ticket .team-box,.theme-ticket .score-box{border:1.4pt solid var(--line);border-radius:1.5mm}
.theme-ticket .lines .n,.theme-ticket .pic-line .n{font-size:18pt;color:var(--accent);line-height:.9}
.theme-ticket .lines .rule,.theme-ticket .tb-row .rule,.theme-ticket .pic-line .rule{border-bottom:1.6pt dotted var(--line)}
.theme-ticket .sheet-foot{padding-top:4mm;border-top:2.4pt dotted var(--line)}
.theme-ticket .pic-frame{border-radius:1.5mm}
.theme-ticket .cue-head{border-bottom:2pt dotted var(--line)}
.theme-ticket .cue-h{font-size:2.3em;line-height:.9;margin-top:.2em}
.theme-ticket .cue-sub{font-style:normal;font-weight:600;text-transform:uppercase;letter-spacing:.04em;font-size:.82em}
.theme-ticket .cue-list .n,.theme-ticket .order-list .n{font-size:1.25em;line-height:1;color:var(--accent)}
.theme-ticket .a{color:var(--ink)}
.theme-ticket .a-tag{font-family:var(--mono);background:var(--accent);color:#fff;border-color:var(--accent)}
.theme-ticket .key-h{font-size:1.6em;line-height:1}
.theme-ticket .key-h .t{font-size:.6em;font-style:normal;font-weight:600;text-transform:uppercase;letter-spacing:.04em}
.theme-ticket .key-h .c{font-size:.45em}
.theme-ticket .key-list .n{font-family:var(--mono);font-weight:600;font-size:.86em;color:var(--accent)}
.theme-ticket .board-grid{border-radius:1.5mm;overflow:hidden}
.theme-ticket .b-head{font-size:15pt;letter-spacing:.03em}
.theme-ticket .b-head small{font-family:var(--mono)}
.theme-ticket .b-row .b-n{font-size:14pt;color:var(--accent)}
`,
};
