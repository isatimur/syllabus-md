// Friendly: a community-college syllabus. Rounded type, a teal banner, soft cards,
// sunny pills for due dates. Warm and easy to read on a phone or on paper.

export default {
  id: 'friendly',
  // The cover puts Materials under the grading card, so both columns end near the same height.
  materialsInMain: true,
  label: 'Community college',
  mood: 'Rounded type, a teal banner, soft cards and sunny date pills. Welcoming, clear, never stiff.',
  fonts: ['Fredoka:wght@500;600;700', 'Nunito:ital,wght@0,400;0,600;0,800;1,400', 'Noto+Sans+Arabic:wght@400;600;700'],
  css: `
.theme-friendly{--ink:#17324a;--paper:#f3f9f9;--card:#fff;--muted:#5d7385;--rule:#d5e5e7;--accent:#0f7c7a;--sun:#ffc233;--fs:9.5;--bar-ink:#fff;
  --c1:#0f7c7a;--c2:#2f80ed;--c3:#e5578b;--c4:#5a9e2f;--c5:#7a5ce0;--c6:#d98a00}
.theme-friendly .sheet{background:var(--paper);color:var(--ink);font-family:"Nunito","Noto Sans Arabic","Segoe UI",system-ui,sans-serif;padding:0 calc(var(--k)*13mm) calc(var(--k)*9mm)}
.theme-friendly .hd{background:var(--accent);color:#fff;margin:0 calc(var(--k)*-13mm);padding:calc(var(--k)*11mm) calc(var(--k)*13mm) calc(var(--k)*8mm);border-radius:0 0 calc(var(--k)*10mm) calc(var(--k)*10mm);position:relative;overflow:hidden}
.theme-friendly .hd::after{content:"";position:absolute;inset-inline-end:calc(var(--k)*-14mm);inset-block-start:calc(var(--k)*-16mm);width:calc(var(--k)*58mm);height:calc(var(--k)*58mm);border-radius:50%;background:rgba(255,194,51,.22)}
.theme-friendly .hd::before{content:"";position:absolute;inset-inline-end:calc(var(--k)*30mm);inset-block-end:calc(var(--k)*-12mm);width:calc(var(--k)*30mm);height:calc(var(--k)*30mm);border-radius:50%;background:rgba(255,255,255,.1)}
.theme-friendly .hd>*{position:relative;z-index:1}
.theme-friendly .kick{display:flex;gap:.6em;margin-bottom:1em;font-weight:800;font-size:.86em}
.theme-friendly .kick span{padding:.4em .95em;border-radius:99em;background:rgba(255,255,255,.18)}
.theme-friendly .kick .code{background:var(--sun);color:var(--ink)}
.theme-friendly h1{font:600 2.9em/1.06 "Fredoka","Noto Sans Arabic",sans-serif;text-wrap:balance;max-width:92%}
.theme-friendly .inst{margin-top:.6em;font-size:1.08em;font-weight:600;opacity:.92}
.theme-friendly .badge{display:inline-block;margin-top:.9em;padding:.4em 1em;border-radius:99em;background:var(--sun);color:var(--ink);font-weight:800;font-size:.86em}
.theme-friendly .cols{grid-template-columns:minmax(0,1fr) calc(var(--k)*58mm);column-gap:calc(var(--k)*7mm);margin-top:calc(var(--k)*7mm)}
.theme-friendly .main{gap:calc(var(--k)*3.4mm)}
.theme-friendly .side{gap:calc(var(--k)*3mm)}
.theme-friendly .blk{background:var(--card);border-radius:calc(var(--k)*4mm);padding:calc(var(--k)*3.6mm) calc(var(--k)*4.4mm);box-shadow:0 0 0 1pt var(--rule)}
.theme-friendly .blk h2,.theme-friendly .part h2{font:600 1.12em/1.1 "Fredoka","Noto Sans Arabic",sans-serif;color:var(--accent);margin-bottom:.7em;display:flex;align-items:center;gap:.5em}
.theme-friendly .blk h2::before,.theme-friendly .part h2::before{content:"";width:.8em;height:.8em;border-radius:50%;background:var(--sun);flex:none}
.theme-friendly .prose{line-height:1.5}
.theme-friendly .outcomes ol{counter-reset:o}
.theme-friendly .outcomes li{counter-increment:o;position:relative;padding-inline-start:2.3em;line-height:1.38}
.theme-friendly .outcomes li+li{margin-top:.55em}
.theme-friendly .outcomes li::before{content:counter(o);position:absolute;inset-inline-start:0;top:-.05em;width:1.6em;height:1.6em;border-radius:50%;background:#dff1ef;color:var(--accent);font:700 .95em/1.6em "Fredoka",sans-serif;text-align:center}
.theme-friendly .bar{height:calc(var(--k)*9mm);border-radius:99em;margin-bottom:1em;gap:.18em;background:transparent;overflow:visible}
.theme-friendly .seg{border-radius:.5em;font:600 .95em/1 "Fredoka",sans-serif}
.theme-friendly .seg:first-child{border-start-start-radius:99em;border-end-start-radius:99em}
.theme-friendly .seg:last-child{border-start-end-radius:99em;border-end-end-radius:99em}
.theme-friendly .legend{grid-template-columns:1fr 1fr}
.theme-friendly .legend .sw{border-radius:50%}
.theme-friendly .legend .nm{font-weight:800}
.theme-friendly .legend .pc{font:600 1em/1 "Fredoka",sans-serif}
.theme-friendly .who .nm{font:600 1.3em/1.15 "Fredoka","Noto Sans Arabic",sans-serif}
.theme-friendly .who .role{color:var(--muted);font-weight:600}
.theme-friendly .who dl,.theme-friendly .meets dl{margin-top:.7em;row-gap:.4em;font-size:.95em}
.theme-friendly dt{color:var(--muted);font-weight:800;font-size:.84em;line-height:1.5}
.theme-friendly .meets dd.wide{font-weight:700}
.theme-friendly .kd{display:grid;gap:.6em}
.theme-friendly .kd time{width:2.9em;background:var(--sun);color:var(--ink);border-radius:.7em;padding:.35em 0 .3em}
.theme-friendly .kd .mo{font-size:.62em;font-weight:800;text-transform:uppercase}
.theme-friendly .kd .dy{font:600 1.35em/1 "Fredoka",sans-serif}
.theme-friendly .kd .lb{font-weight:700;line-height:1.25}
.theme-friendly .more{margin-top:.7em;color:var(--muted);font-size:.88em;font-weight:600}
.theme-friendly .mats li{padding-inline-start:1.2em;position:relative;line-height:1.35}
.theme-friendly .mats li+li{margin-top:.4em}
.theme-friendly .mats li::before{content:"";position:absolute;inset-inline-start:.1em;top:.5em;width:.5em;height:.5em;border-radius:50%;background:var(--accent)}
.theme-friendly .ft{margin-top:calc(var(--k)*4mm);padding:0 .6em;font-size:.8em;font-weight:700;color:var(--muted)}
.theme-friendly .running{margin:0 calc(var(--k)*-13mm);padding:calc(var(--k)*7mm) calc(var(--k)*13mm) calc(var(--k)*4mm);background:var(--accent);color:#fff;font-weight:800;font-size:.9em;border-radius:0 0 calc(var(--k)*6mm) calc(var(--k)*6mm)}
.theme-friendly .flow-body{padding-top:calc(var(--k)*6mm)}
.theme-friendly table.sched{border-collapse:separate;border-spacing:0 .3em;margin-top:-.3em}
.theme-friendly table.sched thead th{font:600 .88em/1 "Fredoka","Noto Sans Arabic",sans-serif;color:var(--accent);padding:.5em .8em .3em}
.theme-friendly table.sched tbody th,.theme-friendly table.sched tbody td{background:var(--card);padding:.5em .8em;border-block:1pt solid var(--rule)}
.theme-friendly table.sched tbody th{border-inline-start:1pt solid var(--rule);border-start-start-radius:.9em;border-end-start-radius:.9em}
.theme-friendly table.sched tbody td:last-child{border-inline-end:1pt solid var(--rule);border-start-end-radius:.9em;border-end-end-radius:.9em}
.theme-friendly table.sched .n{display:inline-block;min-width:1.9em;height:1.9em;border-radius:50%;background:var(--accent);color:#fff;font:600 1em/1.9em "Fredoka",sans-serif;text-align:center}
.theme-friendly table.sched .tp{font-weight:800;line-height:1.28}
.theme-friendly table.sched .c-dt{color:var(--muted);font-weight:700;font-size:.92em;white-space:nowrap}
.theme-friendly table.sched .c-rd{font-size:.95em;color:#37506a}
.theme-friendly table.sched .c-du .it{font-weight:700}
.theme-friendly table.sched .c-du .key .it{background:var(--sun);padding:.05em .55em;border-radius:99em;display:inline-block}
.theme-friendly table.sched .dd{font-weight:600}
.theme-friendly table.sched tr.brk th,.theme-friendly table.sched tr.brk td{background:#e4f3f1;font-weight:700;color:var(--accent)}
.theme-friendly .pols{gap:calc(var(--k)*3.5mm)}
.theme-friendly .pols article{background:var(--card);border-radius:calc(var(--k)*3.5mm);padding:calc(var(--k)*3.6mm) calc(var(--k)*4.2mm);box-shadow:0 0 0 1pt var(--rule)}
.theme-friendly .pols h3{font:600 1.02em/1.2 "Fredoka","Noto Sans Arabic",sans-serif;color:var(--accent);margin-bottom:.4em}
.theme-friendly .g-grid{grid-template-columns:minmax(0,1fr) minmax(0,.92fr);column-gap:calc(var(--k)*6mm);margin-top:calc(var(--k)*6mm)}
.theme-friendly .g-left{display:flex;flex-direction:column;gap:calc(var(--k)*3.6mm)}
.theme-friendly .wk-list li{padding:.4em 0;border-bottom:1pt solid var(--rule)}
.theme-friendly .wk-list .n{font:600 1em/1 "Fredoka",sans-serif;color:var(--accent)}
.theme-friendly .wk-list .tp{font-weight:700}
`,
};
