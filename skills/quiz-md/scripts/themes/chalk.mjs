// chalk: the board behind the bar. Blackboard bands with chalk lettering,
// white paper below so the sheets stay cheap to print.

export default {
  id: 'chalk',
  label: 'Chalk',
  mood: 'blackboard bands with chalk lettering over clean white paper',
  fonts: ['Fredericka+the+Great', 'Cabin:ital,wght@0,400..700;1,400..700'],
  css: `
.theme-chalk{--paper:#fff;--ink:#22262a;--muted:#6a7076;--accent:#22262a;--line:#22262a;--cut:#9aa0a6;--head-bg:#23282c;--head-ink:#f4f1e8;--total-bg:#f1efe9;
  --display:"Fredericka the Great","Cabin","Noto Naskh Arabic",Georgia,serif;--body:"Cabin","Noto Naskh Arabic","Helvetica Neue",Arial,sans-serif;--display-weight:400}
.theme-chalk .frame{display:none}
.theme-chalk .page:not(.cues){padding:0 16mm 13mm}
.theme-chalk .sheet-head,.theme-chalk .doc-head{margin:0 -16mm;padding:13mm 16mm 8mm;background:
  radial-gradient(ellipse 60% 90% at 25% 30%,rgba(255,255,255,.07),transparent 70%),
  radial-gradient(ellipse 50% 80% at 85% 80%,rgba(255,255,255,.05),transparent 70%),#23282c;color:#f4f1e8;border-bottom:0}
.theme-chalk .sheet-head .quiz-name,.theme-chalk .doc-head .quiz-name{color:#f2cf63}
.theme-chalk .round-no,.theme-chalk .doc-h{color:#f4f1e8;font-size:42pt}
.theme-chalk .round-rule{border-bottom:1.6pt dashed rgba(244,241,232,.75)}
.theme-chalk .round-count{color:#c9cdd0}
.theme-chalk .round-title{font-size:16pt;color:#f2cf63;font-style:normal;font-weight:600}
.theme-chalk .stamp{border:1.6pt dashed #f2cf63;color:#f2cf63}
.theme-chalk .team-label,.theme-chalk .score,.theme-chalk .tb-label,.theme-chalk .lines .n,.theme-chalk .pic-line .n{font-family:var(--body);font-weight:700}
.theme-chalk .team-box,.theme-chalk .score-box{border:1.6pt solid var(--line);border-radius:2.5mm}
.theme-chalk .lines .rule,.theme-chalk .tb-row .rule,.theme-chalk .pic-line .rule{border-bottom:1pt dashed #6a7076}
.theme-chalk .pic-frame{border-radius:2.5mm}
.theme-chalk .cue{padding:0 9mm 8mm}
.theme-chalk .cue-head{margin:0 -9mm .7em;padding:7mm 9mm .6em;background:#23282c;border-bottom:0}
.theme-chalk .cue-kicker{color:#c9cdd0}
.theme-chalk .cue-h{color:#f4f1e8;font-size:1.65em}
.theme-chalk .cue-sub{color:#f2cf63;font-style:normal;font-weight:600}
.theme-chalk .a{color:#22262a}
.theme-chalk .a-tag{background:#23282c;color:#f2cf63;border-color:#23282c;font-family:var(--body)}
.theme-chalk .cue-list .n,.theme-chalk .order-list .n{font-family:var(--body)}
.theme-chalk .key-h{font-size:1.25em}
.theme-chalk .board-grid{border-radius:2.5mm;overflow:hidden;border-width:1.6pt}
.theme-chalk .b-head{font-family:var(--body)}
.theme-chalk .b-row .b-n{font-family:var(--body)}
`,
};
