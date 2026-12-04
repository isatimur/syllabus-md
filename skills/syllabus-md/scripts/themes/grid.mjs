// Grid: a design-school syllabus. Condensed black headline, mono labels, ruled cells,
// a yellow fact column, and a heavy table. Everything snaps to the rules.

export default {
  id: 'grid',
  label: 'Design-school grid',
  mood: 'Heavy condensed headline, mono labels, black rules and a yellow fact column. Loud, exact, confident.',
  fonts: ['Archivo:wdth,wght@62..125,400..900', 'JetBrains+Mono:wght@400;500;700'],
  css: `
.theme-grid{--ink:#0a0a0a;--paper:#fff;--muted:#5d5d5d;--rule:#0a0a0a;--accent:#2427ff;--hl:#ffe600;--fs:9.2;--bar-ink:#fff;
  --c1:#2427ff;--c2:#0a0a0a;--c3:#e5331b;--c4:#0b7a55;--c5:#7a2cff;--c6:#c26a00}
.theme-grid .sheet{background:var(--paper);color:var(--ink);font-family:"Archivo","Noto Sans Arabic",Helvetica,Arial,sans-serif;padding:0}
.theme-grid .hd{padding:calc(var(--k)*13mm) calc(var(--k)*13mm) calc(var(--k)*6mm);border-bottom:calc(var(--k)*1.4mm) solid var(--ink);position:relative}
.theme-grid .hd::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;height:calc(var(--k)*5mm);background:var(--accent)}
.theme-grid .hd{padding-top:calc(var(--k)*17mm)}
.theme-grid .kick{display:flex;gap:.6em;margin-bottom:1.1em;font:700 .8em/1 "JetBrains Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em}
.theme-grid .kick span{border:1.3pt solid var(--ink);padding:.5em .7em .45em}
.theme-grid .kick .code{background:var(--ink);color:#fff}
.theme-grid h1{font-family:"Archivo",Helvetica,sans-serif;font-weight:900;font-stretch:72%;font-size:4.7em;line-height:.9;letter-spacing:-.015em;text-transform:uppercase;text-wrap:balance}
.theme-grid .inst{margin-top:1em;font:500 .85em/1.2 "JetBrains Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.04em}
.theme-grid .badge{position:absolute;inset-block-start:calc(var(--k)*9mm);inset-inline-end:calc(var(--k)*13mm);background:var(--hl);color:var(--ink);font:700 .8em/1 "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.06em;padding:.6em .8em;border:1.3pt solid var(--ink)}
.theme-grid .cols{grid-template-columns:minmax(0,1fr) calc(var(--k)*62mm)}
.theme-grid .main{padding:calc(var(--k)*7mm) calc(var(--k)*9mm) calc(var(--k)*4mm) calc(var(--k)*13mm);gap:1.5em}
.theme-grid .side{background:var(--hl);border-inline-start:calc(var(--k)*1.4mm) solid var(--ink);padding:calc(var(--k)*7mm) calc(var(--k)*8mm) calc(var(--k)*4mm);gap:1.3em}
.theme-grid .blk h2,.theme-grid .part h2{font:700 .78em/1 "JetBrains Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em;margin-bottom:.9em;display:flex;align-items:center;gap:.7em}
.theme-grid .blk h2::after,.theme-grid .part h2::after{content:"";flex:1;height:1.3pt;background:var(--ink)}
.theme-grid .prose{font-size:1.04em;line-height:1.45}
.theme-grid .outcomes ol{counter-reset:o}
.theme-grid .outcomes li{counter-increment:o;position:relative;padding:.5em 0;padding-inline-start:2.9em;border-top:.8pt solid var(--ink);line-height:1.35}
.theme-grid .outcomes li:last-child{border-bottom:.8pt solid var(--ink)}
.theme-grid .outcomes li::before{content:counter(o,decimal-leading-zero);position:absolute;inset-inline-start:0;top:.62em;font:700 .86em/1.6 "JetBrains Mono",monospace;color:var(--accent)}.theme-grid .bar{height:calc(var(--k)*11mm);border:1.5pt solid var(--ink);margin-bottom:1em}
.theme-grid .seg{font:800 1.12em/1 "Archivo",sans-serif;font-stretch:80%}
.theme-grid .legend{grid-template-columns:1fr 1fr;row-gap:.5em}
.theme-grid .legend .sw{width:.9em;height:.9em;border:1pt solid var(--ink)}
.theme-grid .legend .nm{font-weight:700;text-transform:uppercase;font-size:.88em;letter-spacing:.02em}
.theme-grid .legend .pc{font:700 .86em/1 "JetBrains Mono",monospace}
.theme-grid .who .nm{font:900 1.55em/1 "Archivo",sans-serif;font-stretch:78%;text-transform:uppercase}
.theme-grid .who .role{margin-top:.3em;font-size:.9em}
.theme-grid .who dl,.theme-grid .meets dl{margin-top:.8em;row-gap:.5em;font-size:.95em}
.theme-grid dt{font:700 .68em/1.6"JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.theme-grid .meets dd.wide{font-weight:700;font-size:1.05em}
.theme-grid .kd{display:grid;gap:.55em}
.theme-grid .kd time{width:3.1em;background:var(--ink);color:#fff;padding:.4em 0 .35em}
.theme-grid .kd .mo{font:700 .6em/1 "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.08em;color:var(--hl)}
.theme-grid .kd .dy{font:900 1.5em/1 "Archivo",sans-serif;font-stretch:80%}
.theme-grid .kd .lb{font-weight:600;line-height:1.25}
.theme-grid .kd .wd{font:500 .72em/1.4 "JetBrains Mono",monospace;color:var(--ink);text-transform:uppercase}
.theme-grid .more{margin-top:.7em;font:500 .78em/1.3 "JetBrains Mono",monospace}
.theme-grid .mats li{padding-inline-start:1.2em;position:relative;line-height:1.3}
.theme-grid .mats li+li{margin-top:.4em}
.theme-grid .mats li::before{content:"";position:absolute;inset-inline-start:0;top:.42em;width:.6em;height:.6em;background:var(--ink)}
.theme-grid .ft{padding:calc(var(--k)*3.2mm) calc(var(--k)*13mm);background:var(--ink);color:#fff;font:500 .78em/1 "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.theme-grid .running{padding:calc(var(--k)*8mm) calc(var(--k)*13mm) calc(var(--k)*3.5mm);font:700 .78em/1 "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.06em;border-bottom:calc(var(--k)*1.4mm) solid var(--ink);border-top:calc(var(--k)*5mm) solid var(--accent);padding-top:calc(var(--k)*4mm)}
.theme-grid .flow-body{padding:calc(var(--k)*7mm) calc(var(--k)*13mm) calc(var(--k)*4mm)}
.theme-grid table.sched{border:1.5pt solid var(--ink)}
.theme-grid table.sched thead th{background:var(--ink);color:#fff;font:700 .72em/1 "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.08em;padding:.9em .8em .8em}
.theme-grid table.sched tbody th,.theme-grid table.sched tbody td{padding:.7em .8em;border-top:.8pt solid var(--ink)}
.theme-grid table.sched td+td,.theme-grid table.sched th+td,.theme-grid table.sched thead th+th{border-inline-start:.8pt solid var(--ink)}
.theme-grid table.sched .c-wk{text-align:center}
.theme-grid table.sched .n{font:900 1.7em/1 "Archivo",sans-serif;font-stretch:75%;color:var(--accent)}
.theme-grid table.sched .tp{font-weight:700;line-height:1.25}
.theme-grid table.sched .c-dt{font:500 .85em/1.3 "JetBrains Mono",monospace;white-space:nowrap}
.theme-grid table.sched .c-rd{font-size:.94em}
.theme-grid table.sched .c-du .it{font-weight:600}
.theme-grid table.sched .c-du .key .it{background:var(--hl);padding:0 .25em;box-shadow:0 0 0 .1em var(--hl)}
.theme-grid table.sched .dd{font:500 .8em/1.4 "JetBrains Mono",monospace;margin-top:.15em}
.theme-grid table.sched tr.brk td{background:repeating-linear-gradient(135deg,#fff,#fff .45em,#e9e9e9 .45em,#e9e9e9 .9em);font-weight:700;text-transform:uppercase;font-size:.88em;letter-spacing:.04em}
.theme-grid .pols{gap:1.2em 1.6em}
.theme-grid .pols article{border-top:2.4pt solid var(--ink);padding-top:.55em}
.theme-grid .pols h3{font:700 .8em/1.2 "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.05em;margin-bottom:.5em}
.theme-grid .g-grid{grid-template-columns:minmax(0,1fr) minmax(0,.95fr)}
.theme-grid .g-left{padding:calc(var(--k)*6mm) calc(var(--k)*8mm) calc(var(--k)*3mm) calc(var(--k)*13mm);display:flex;flex-direction:column;gap:1.25em}
.theme-grid .g-right{background:var(--hl);border-inline-start:calc(var(--k)*1.4mm) solid var(--ink);padding:calc(var(--k)*6mm) calc(var(--k)*13mm) calc(var(--k)*3mm) calc(var(--k)*8mm)}
.theme-grid .wk-list li{padding:.4em 0;border-top:.8pt solid var(--ink)}
.theme-grid .wk-list .n{font:900 1.1em/1 "Archivo",sans-serif;font-stretch:75%;color:var(--accent)}
.theme-grid .wk-list .tp{font-weight:600}
.theme-grid .wk-list .dt{font:500 .8em/1.3 "JetBrains Mono",monospace;color:var(--ink)}
`,
};
