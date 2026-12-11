// gameshow: Saturday-night television. Fat rounded display type, navy and
// buzzer yellow, thick outlines with hard drop shadows, numbers in roundels.

export default {
  id: 'gameshow',
  label: 'Gameshow',
  mood: 'navy and buzzer yellow, fat display type, thick outlines, numbers in roundels',
  fonts: ['Bowlby+One', 'Archivo:ital,wght@0,400..800;1,400..700'],
  css: `
.theme-gameshow{--paper:#fffdf5;--ink:#14213d;--muted:#56607a;--accent:#14213d;--line:#14213d;--cut:#9aa1b3;--head-bg:#14213d;--head-ink:#ffd23f;--total-bg:#fff1b8;
  --display:"Bowlby One","Archivo","Noto Naskh Arabic",Impact,sans-serif;--body:"Archivo","Noto Naskh Arabic","Helvetica Neue",Arial,sans-serif;--display-weight:400}
.theme-gameshow .frame{display:none}
.theme-gameshow .page:not(.cues){padding:13mm 15mm 13mm}
.theme-gameshow .sheet-head,.theme-gameshow .doc-head{background:#ffd23f;border:2.2pt solid var(--line);border-radius:5mm;padding:6mm 8mm 6mm;box-shadow:2mm 2mm 0 var(--line);margin-inline-end:2mm}
.theme-gameshow .quiz-name{color:var(--ink);letter-spacing:.1em;font-weight:700}
.theme-gameshow .round-no,.theme-gameshow .doc-h{font-size:34pt;letter-spacing:.01em}
.theme-gameshow .round-rule{border-bottom:0;height:3.2mm;transform:translateY(-1mm);background:radial-gradient(circle,var(--line) 1.1mm,transparent 1.2mm) 0 50%/5mm 3.2mm repeat-x}
.theme-gameshow .round-count{color:var(--ink);background:#fff;border:1.4pt solid var(--line);border-radius:10mm;padding:.8mm 3mm}
.theme-gameshow .round-title{font-style:normal;font-weight:700;font-size:15pt}
.theme-gameshow .stamp{background:#e63946;color:#fff;border:1.6pt solid var(--line);border-radius:10mm}
.theme-gameshow .team-label,.theme-gameshow .score,.theme-gameshow .tb-label{font-family:var(--body);font-weight:800;text-transform:uppercase;letter-spacing:.06em;font-size:11pt}
.theme-gameshow .team-box,.theme-gameshow .score-box{border:2.2pt solid var(--line);border-radius:3.5mm}
.theme-gameshow .lines li{gap:3.5mm}
.theme-gameshow .lines .n,.theme-gameshow .pic-line .n{display:flex;align-items:center;justify-content:center;width:8.6mm;min-width:8.6mm;height:8.6mm;max-height:86%;border-radius:50%;background:var(--line);color:#ffd23f;font-size:10pt}
.theme-gameshow .lines .rule{border-bottom:1.6pt solid var(--line);margin-bottom:1mm}
.theme-gameshow .pic-line{align-items:center}
.theme-gameshow .pic-line .rule{align-self:flex-end;border-bottom-width:1.6pt;margin-bottom:2mm}
.theme-gameshow .pic-frame{border:2.2pt solid var(--line);border-radius:3.5mm;overflow:hidden}
.theme-gameshow .cue{padding:9mm 9mm 8mm}
.theme-gameshow .cue-head{background:#ffd23f;border:1.8pt solid var(--line);border-radius:3mm;padding:.5em .7em .55em;box-shadow:1.2mm 1.2mm 0 var(--line);margin-inline-end:1.2mm;margin-bottom:.8em}
.theme-gameshow .cue-kicker{color:var(--ink)}
.theme-gameshow .cue-h{font-size:1.3em}
.theme-gameshow .cue-sub{font-style:normal;font-weight:700}
.theme-gameshow .a{color:#c1121f}
.theme-gameshow .a-tag{background:#c1121f;color:#fff;border-color:#c1121f;border-radius:1em;font-family:var(--body)}
.theme-gameshow .cue-list .n,.theme-gameshow .order-list .n{font-family:var(--body);font-weight:800}
.theme-gameshow .key-h{font-size:1em}
.theme-gameshow .board-grid{border-width:2.2pt;border-radius:4mm;overflow:hidden}
.theme-gameshow .b-head{font-size:10pt}
.theme-gameshow .b-row .b-n{font-family:var(--body);font-weight:800}
`,
};
