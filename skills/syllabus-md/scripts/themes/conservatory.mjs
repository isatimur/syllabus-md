// Conservatory: an arts-school syllabus. Italic Garamond title, a gold ornament,
// a three-part band of facts above the text, and a quiet table with gold hairlines.

export default {
  id: 'conservatory',
  label: 'Conservatory',
  mood: 'Italic Garamond title, gold hairlines and an aubergine ink. Elegant, hushed, made for the arts.',
  fonts: ['Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600', 'Jost:wght@300;400;500;600'],
  css: `
.theme-conservatory{--ink:#2b1836;--paper:#fbf9fc;--muted:#7a6a85;--rule:#e1d6c0;--accent:#7a2e4e;--gold:#a47f2a;--fs:9.6;--bar-ink:#fff;
  --c1:#7a2e4e;--c2:#a47f2a;--c3:#3b2252;--c4:#4f6f62;--c5:#4f6489;--c6:#8c5a8f}
.theme-conservatory .sheet{background:var(--paper);color:var(--ink);font-family:"Cormorant Garamond","Noto Naskh Arabic",Garamond,Georgia,serif;font-size:calc(var(--k) * var(--scale, 1) * var(--fs, 9.6) * 1.06pt);padding:calc(var(--k)*15mm) calc(var(--k)*18mm) calc(var(--k)*9mm);border:calc(var(--k)*3mm) solid var(--paper);outline:.6pt solid var(--gold);outline-offset:calc(var(--k)*-6.5mm)}
.theme-conservatory .hd{text-align:center;padding-bottom:calc(var(--k)*4mm)}
.theme-conservatory .kick{display:flex;justify-content:center;align-items:center;gap:1.4em;font:500 .7em/1 "Jost",sans-serif;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin-bottom:1.6em}
.theme-conservatory .kick::before,.theme-conservatory .kick::after{content:"";width:4em;height:.6pt;background:var(--gold)}
.theme-conservatory .kick::before{order:0}
.theme-conservatory .kick::after{order:3}
.theme-conservatory .kick .code{order:1}
.theme-conservatory .kick .term{order:2;color:var(--muted)}
.theme-conservatory h1{font:italic 500 3.35em/1.02 "Cormorant Garamond",Georgia,serif;letter-spacing:-.01em;text-wrap:balance}
.theme-conservatory .inst{font:400 .7em/1 "Jost",sans-serif;letter-spacing:.3em;text-transform:uppercase;color:var(--muted);margin-top:1.5em}
.theme-conservatory .orn{display:block;position:relative;height:.6pt;background:linear-gradient(90deg,transparent,var(--gold) 20%,var(--gold) 80%,transparent);margin:calc(var(--k)*5mm) auto 0;width:78%}
.theme-conservatory .orn::after{content:"";position:absolute;inset-inline-start:50%;top:50%;width:.6em;height:.6em;background:var(--paper);border:.9pt solid var(--gold);transform:translate(-50%,-50%) rotate(45deg)}
.theme-conservatory .badge{display:inline-block;margin-top:1.3em;font:500 .7em/1 "Jost",sans-serif;letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.theme-conservatory .cols{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);row-gap:calc(var(--k)*5mm);margin-top:calc(var(--k)*3mm)}
.theme-conservatory .side{order:-1;display:grid;grid-template-columns:1fr 1fr 1.12fr;column-gap:calc(var(--k)*8mm);row-gap:1.4em;padding-bottom:calc(var(--k)*5mm);border-bottom:.6pt solid var(--rule);overflow:visible}
.theme-conservatory .who{grid-column:1;grid-row:1}
.theme-conservatory .meets{grid-column:2;grid-row:1}
.theme-conservatory .dates{grid-column:3;grid-row:1 / span 2}
.theme-conservatory .mats{grid-column:1 / span 2;grid-row:2}
.theme-conservatory .main{display:grid;grid-template-columns:1.12fr 1fr;column-gap:calc(var(--k)*9mm);row-gap:1.3em;align-content:space-between;grid-auto-rows:min-content}
.theme-conservatory .about{grid-column:1}
.theme-conservatory .outcomes{grid-column:2}
.theme-conservatory .grading{grid-column:1 / -1;align-self:end;margin-top:.5em}
.theme-conservatory .blk h2,.theme-conservatory .part h2{font:500 .66em/1 "Jost",sans-serif;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin-bottom:1.1em;padding-bottom:.9em;border-bottom:.6pt solid var(--rule)}
.theme-conservatory .prose{font-size:1.1em;line-height:1.38}
.theme-conservatory .prose p:first-child::first-line{font-style:italic}
.theme-conservatory .outcomes ol{counter-reset:o}
.theme-conservatory .outcomes li{counter-increment:o;position:relative;padding-inline-start:1.7em;font-size:1.06em;line-height:1.28}
.theme-conservatory .outcomes li+li{margin-top:.45em}
.theme-conservatory .outcomes li::before{content:counter(o,lower-roman);position:absolute;inset-inline-start:0;font-style:italic;color:var(--accent);font-weight:600}
.theme-conservatory .bar{height:calc(var(--k)*6.5mm);margin-bottom:1em;border:.6pt solid var(--gold);padding:1.2pt;gap:1.2pt}
.theme-conservatory .seg{font:500 .72em/1 "Jost",sans-serif;letter-spacing:.08em}
.theme-conservatory .legend{grid-template-columns:1fr 1fr 1fr;gap:.45em 1.6em}
.theme-conservatory .legend .nm{font-size:1.06em}
.theme-conservatory .legend .pc{font:500 .74em/1.8 "Jost",sans-serif;letter-spacing:.1em;color:var(--gold)}
.theme-conservatory .legend .det{font-style:italic}
.theme-conservatory .who .nm{font:italic 500 1.35em/1.1 "Cormorant Garamond",serif}
.theme-conservatory .who .role{color:var(--muted);font-style:italic}
.theme-conservatory .who dl,.theme-conservatory .meets dl{margin-top:.6em;row-gap:.25em;font-size:1em;line-height:1.25}
.theme-conservatory dt{font:500 .6em/1.9 "Jost",sans-serif;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.theme-conservatory .meets dd.wide{font-style:italic;font-size:1.08em;line-height:1.28}
.theme-conservatory .kd{display:grid;gap:.5em}
.theme-conservatory .kd time{border-inline-end:.6pt solid var(--gold);padding-inline-end:.6em}
.theme-conservatory .kd .mo{font:500 .6em/1 "Jost",sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
.theme-conservatory .kd .dy{font:italic 500 1.5em/1.1 "Cormorant Garamond",serif;color:var(--accent)}
.theme-conservatory .kd .lb{line-height:1.15;font-size:1.02em}
.theme-conservatory .kd .wd{font:400 .62em/1.6 "Jost",sans-serif;letter-spacing:.14em;text-transform:uppercase}
.theme-conservatory .more{margin-top:.6em;font-style:italic;color:var(--muted);font-size:.92em}
.theme-conservatory .mats ul{display:grid;grid-template-columns:1fr 1fr;gap:.25em 1.6em}
.theme-conservatory .mats li{position:relative;padding-inline-start:1.1em;line-height:1.22;font-size:1.02em}
.theme-conservatory .mats li::before{content:"";position:absolute;inset-inline-start:.1em;top:.5em;width:.35em;height:.35em;background:var(--gold);transform:rotate(45deg)}
.theme-conservatory .ft{margin-top:calc(var(--k)*3mm);padding-top:.8em;font:400 .62em/1 "Jost",sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--muted);border-top:.6pt solid var(--rule)}
.theme-conservatory .running{font:400 .62em/1 "Jost",sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--muted);padding-bottom:1.2em;margin-bottom:calc(var(--k)*4mm);border-bottom:.6pt solid var(--gold)}
.theme-conservatory table.sched thead th{font:500 .62em/1 "Jost",sans-serif;letter-spacing:.26em;text-transform:uppercase;color:var(--gold);padding:0 .9em .9em 0;border-bottom:.6pt solid var(--gold)}
.theme-conservatory table.sched tbody th,.theme-conservatory table.sched tbody td{padding:.62em .9em .62em 0;border-bottom:.6pt solid var(--rule)}
.theme-conservatory table.sched .n{font:italic 500 1.55em/1 "Cormorant Garamond",serif;color:var(--accent)}
.theme-conservatory table.sched .tp{font-weight:600;font-size:1.12em;line-height:1.14}
.theme-conservatory table.sched .c-dt{font:400 .68em/1.7 "Jost",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);white-space:nowrap}
.theme-conservatory table.sched .c-rd{font-style:italic;font-size:1.02em;line-height:1.2;color:#4b3a58}
.theme-conservatory table.sched .c-du li{line-height:1.15}
.theme-conservatory table.sched .c-du .it{font-size:1.02em}
.theme-conservatory table.sched .c-du .key .it{font-weight:700;color:var(--accent)}
.theme-conservatory table.sched .dd{font:400 .64em/1.6 "Jost",sans-serif;letter-spacing:.12em;text-transform:uppercase}
.theme-conservatory table.sched tr.brk td{font-style:italic;color:var(--muted);text-align:center;letter-spacing:.04em}
.theme-conservatory .pols{gap:1.1em 2em}
.theme-conservatory .pols h3{font:italic 600 1.12em/1.15 "Cormorant Garamond",serif;color:var(--accent);margin-bottom:.25em}
.theme-conservatory .pols p{line-height:1.3;font-size:1.04em}
.theme-conservatory .g-grid{grid-template-columns:minmax(0,1fr) minmax(0,.92fr);column-gap:calc(var(--k)*9mm);margin-top:calc(var(--k)*4mm)}
.theme-conservatory .g-left{display:flex;flex-direction:column;gap:1.25em}
.theme-conservatory .wk-list li{padding:.34em 0;border-bottom:.6pt solid var(--rule)}
.theme-conservatory .wk-list .n{font:italic 500 1.2em/1 "Cormorant Garamond",serif;color:var(--accent)}
.theme-conservatory .wk-list .tp{font-size:1.05em}
.theme-conservatory .wk-list .dt{font:400 .64em/2 "Jost",sans-serif;letter-spacing:.1em;text-transform:uppercase}
`,
};
