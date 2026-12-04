// Terminal: a coding-bootcamp syllabus. A dark window, monospace everywhere, prompts for
// headings, bright blocks for the grading bar. Print it with background graphics on.

export default {
  id: 'terminal',
  label: 'Bootcamp terminal',
  mood: 'A dark terminal window: monospace type, prompt headings, phosphor green and amber. Direct and a little playful.',
  fonts: ['JetBrains+Mono:ital,wght@0,400;0,500;0,700;1,400'],
  css: `
.theme-terminal{--ink:#d6dfe9;--paper:#0b0f14;--panel:#121a24;--muted:#7f8da1;--rule:#243244;--accent:#7ee787;--amber:#ffb86b;--cyan:#6ad4ff;--fs:8.8;--bar-ink:#0b0f14;
  --c1:#7ee787;--c2:#6ad4ff;--c3:#ffb86b;--c4:#ff7ab6;--c5:#b69cff;--c6:#f2e46d}
.theme-terminal .sheet{background:var(--paper);color:var(--ink);font-family:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;padding:calc(var(--k)*13mm) calc(var(--k)*14mm) calc(var(--k)*8mm);line-height:1.5}
.theme-terminal .hd{background:var(--panel);border:1pt solid var(--rule);border-radius:calc(var(--k)*2.4mm);padding:calc(var(--k)*13mm) calc(var(--k)*8mm) calc(var(--k)*7mm);position:relative;margin-bottom:calc(var(--k)*6mm)}
.theme-terminal .hd::before{content:"";position:absolute;inset-block-start:calc(var(--k)*4.4mm);inset-inline-start:calc(var(--k)*6mm);width:.9em;height:.9em;border-radius:50%;background:#ff5f57;box-shadow:1.6em 0 0 #febc2e,3.2em 0 0 #28c840}
.theme-terminal .hd::after{content:"syllabus.md";position:absolute;inset-block-start:calc(var(--k)*4mm);inset-inline-end:calc(var(--k)*6mm);color:var(--muted);font-size:.82em}
.theme-terminal .kick{display:flex;gap:1.2em;color:var(--muted);font-size:.9em;margin-bottom:.9em}
.theme-terminal .kick::before{content:"//";color:var(--muted)}
.theme-terminal .kick .code{color:var(--amber);font-weight:700}
.theme-terminal h1{font:700 2.55em/1.12 "JetBrains Mono",monospace;letter-spacing:-.03em;text-wrap:balance}
.theme-terminal h1::before{content:"$ ";color:var(--accent)}
.theme-terminal h1::after{content:"";display:inline-block;width:.5em;height:.95em;margin-inline-start:.2em;background:var(--accent);vertical-align:-.12em}
.theme-terminal .inst{margin-top:.9em;color:var(--cyan);font-size:.95em}
.theme-terminal .inst::before{content:"# "}
.theme-terminal .badge{display:inline-block;margin-top:.9em;border:1pt solid var(--accent);color:var(--accent);padding:.25em .8em;border-radius:.3em;font-size:.86em}
.theme-terminal .cols{grid-template-columns:minmax(0,1fr) calc(var(--k)*56mm);column-gap:calc(var(--k)*7mm)}
.theme-terminal .main{gap:1.45em}
.theme-terminal .side{gap:1.3em}
.theme-terminal .blk h2,.theme-terminal .part h2{font:700 1em/1.2 "JetBrains Mono",monospace;color:var(--accent);margin-bottom:.8em}
.theme-terminal .blk h2::before,.theme-terminal .part h2::before{content:"## ";color:var(--muted);font-weight:400}
.theme-terminal .prose{font-size:1.02em;line-height:1.55}
.theme-terminal .prose code,.theme-terminal li code,.theme-terminal td code{background:#1b2634;color:var(--amber);padding:.08em .35em;border-radius:.25em}
.theme-terminal .outcomes ol{counter-reset:o}
.theme-terminal .outcomes li{counter-increment:o;position:relative;padding-inline-start:2.9em;line-height:1.42}
.theme-terminal .outcomes li+li{margin-top:.5em}
.theme-terminal .outcomes li::before{content:"[" counter(o) "]";position:absolute;inset-inline-start:0;color:var(--amber);font-weight:700}
.theme-terminal .bar{height:calc(var(--k)*8mm);border-radius:.35em;gap:2pt;margin-bottom:1em}
.theme-terminal .seg{font-weight:700;font-size:.95em;border-radius:.2em}
.theme-terminal .legend{grid-template-columns:1fr 1fr;row-gap:.45em}
.theme-terminal .legend .sw{border-radius:.15em}
.theme-terminal .legend .pc{color:var(--accent);font-weight:700}
.theme-terminal .who .nm{font-size:1.2em;font-weight:700;color:#fff}
.theme-terminal .who .role{color:var(--muted)}
.theme-terminal .who dl,.theme-terminal .meets dl{margin-top:.7em;row-gap:.35em;font-size:.94em}
.theme-terminal dt{color:var(--muted)}
.theme-terminal dt::after{content:":"}
.theme-terminal .meets dd.wide{color:var(--amber);font-weight:500}
.theme-terminal .kd{display:grid;gap:.5em}
.theme-terminal .kd li{grid-template-columns:auto 1fr}
.theme-terminal .kd time{flex-direction:row;gap:.4em;color:var(--accent);font-weight:700;min-width:4.4em;justify-content:flex-start}
.theme-terminal .kd time::before{content:"["}
.theme-terminal .kd time::after{content:"]"}
.theme-terminal .kd .mo{text-transform:uppercase}
.theme-terminal .kd .lb{line-height:1.3}
.theme-terminal .kd .wd{display:none}
.theme-terminal .more{margin-top:.7em;color:var(--muted)}
.theme-terminal .mats li{padding-inline-start:1.5em;position:relative;line-height:1.38}
.theme-terminal .mats li+li{margin-top:.4em}
.theme-terminal .mats li::before{content:"+";position:absolute;inset-inline-start:0;color:var(--accent);font-weight:700}
.theme-terminal .ft{margin-top:calc(var(--k)*3mm);padding-top:.9em;border-top:1pt dashed var(--rule);color:var(--muted);font-size:.84em}
.theme-terminal .ft-l::before{content:"~/ ";color:var(--accent)}
.theme-terminal .running{color:var(--muted);font-size:.84em;padding-bottom:.9em;border-bottom:1pt dashed var(--rule);margin-bottom:calc(var(--k)*5mm)}
.theme-terminal .running span:first-child::before{content:"$ cat ";color:var(--accent)}
.theme-terminal table.sched{font-size:.94em}
.theme-terminal table.sched thead th{color:var(--muted);font-weight:500;font-size:.88em;padding:0 .8em .7em 0;border-bottom:1pt solid var(--rule);text-transform:lowercase}
.theme-terminal table.sched tbody th,.theme-terminal table.sched tbody td{padding:.7em .8em .7em 0;border-bottom:1pt dashed var(--rule)}
.theme-terminal table.sched .n{color:var(--accent);font-weight:700;font-size:1.05em}
.theme-terminal table.sched .n::before{content:"w";color:var(--muted);font-weight:400}
.theme-terminal table.sched .tp{font-weight:700;color:#fff;line-height:1.32}
.theme-terminal table.sched .c-dt{color:var(--muted);white-space:nowrap}
.theme-terminal table.sched .c-rd{color:#aab6c6;font-size:.94em}
.theme-terminal table.sched .c-rd li::before{content:"> ";color:var(--muted)}
.theme-terminal table.sched .c-du .it{color:var(--cyan)}
.theme-terminal table.sched .c-du .key .it{color:var(--paper);background:var(--amber);padding:.05em .4em;border-radius:.2em;font-weight:700}
.theme-terminal table.sched .dd{color:var(--muted);margin-top:.1em}
.theme-terminal table.sched tr.brk td{color:var(--muted);font-style:italic}
.theme-terminal .pols{gap:1.2em 1.8em}
.theme-terminal .pols h3{font-size:.98em;color:var(--amber);margin-bottom:.4em}
.theme-terminal .pols h3::before{content:"> ";color:var(--muted)}
.theme-terminal .pols p{line-height:1.5;font-size:.96em}
.theme-terminal .g-grid{grid-template-columns:minmax(0,1fr) minmax(0,.95fr);column-gap:calc(var(--k)*7mm)}
.theme-terminal .g-left{display:flex;flex-direction:column;gap:1.25em}
.theme-terminal .wk-list li{padding:.32em 0;border-bottom:1pt dashed var(--rule);grid-template-columns:2.8em 1fr auto}
.theme-terminal .wk-list .n{color:var(--accent);font-weight:700}
.theme-terminal .wk-list .n::before{content:"w";color:var(--muted);font-weight:400}
.theme-terminal .wk-list .brk{color:var(--muted)}
`,
};
