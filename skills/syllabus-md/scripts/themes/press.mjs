// Press: a university press syllabus. Caslon headings, book serif text, hairline rules,
// one oxblood accent. Centred title over a double rule; a ruled sidebar of facts.
// All sizes scale with --k (page width / 210 mm), so the page fills A4 or Letter.

export default {
  id: 'press',
  label: 'University press',
  mood: 'Caslon title, book serif text, hairline rules and one oxblood accent. Calm, scholarly, trusted.',
  fonts: ['Libre+Caslon+Text:ital,wght@0,400;0,700;1,400', 'Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400', 'Noto+Naskh+Arabic:wght@400;700'],
  css: `
.theme-press{--ink:#1b1a2a;--paper:#fff;--muted:#6b6879;--rule:#d3d0da;--accent:#7b1e2e;--fs:9.5;--bar-ink:#fff;
  --c1:#7b1e2e;--c2:#2d4a66;--c3:#8a6d2f;--c4:#3f6a52;--c5:#5a4778;--c6:#6b7482}
.theme-press .sheet{background:var(--paper);color:var(--ink);font-family:"Source Serif 4","Noto Naskh Arabic",Georgia,"Times New Roman",serif;
  padding:calc(var(--k)*15mm) calc(var(--k)*17mm) calc(var(--k)*9mm)}
.theme-press .hd{text-align:center;padding-bottom:calc(var(--k)*5.5mm)}
.theme-press .kick{display:flex;justify-content:center;gap:1.1em;font:700 .76em/1 "Libre Caslon Text",Georgia,serif;letter-spacing:.24em;text-transform:uppercase;color:var(--accent);margin-bottom:1.3em}
.theme-press .kick .term::before{content:"\\2022";margin-inline-end:1.1em;color:var(--muted)}
.theme-press h1{font:400 3.05em/1.06 "Libre Caslon Text",Georgia,serif;letter-spacing:-.012em;text-wrap:balance}
.theme-press .inst{font-style:italic;color:var(--muted);margin-top:.7em;font-size:1.08em}
.theme-press .orn{display:block;height:.3em;margin-top:calc(var(--k)*5mm);border-top:2.2pt solid var(--ink);border-bottom:.6pt solid var(--ink)}
.theme-press .badge{display:inline-block;margin-top:1em;font:700 .74em/1 "Libre Caslon Text",serif;letter-spacing:.24em;text-transform:uppercase;color:var(--accent)}
.theme-press .cols{grid-template-columns:minmax(0,1fr) calc(var(--k)*55mm);column-gap:calc(var(--k)*8mm);margin-top:calc(var(--k)*6mm)}
.theme-press .main{gap:1.5em}
.theme-press .side{gap:1.35em;border-inline-start:.6pt solid var(--rule);padding-inline-start:calc(var(--k)*6mm)}
.theme-press .blk h2,.theme-press .part h2{font:700 .72em/1 "Libre Caslon Text",Georgia,serif;letter-spacing:.22em;text-transform:uppercase;color:var(--accent);padding-bottom:.7em;margin-bottom:.95em;border-bottom:.6pt solid var(--rule)}
.theme-press .prose{font-size:1.02em;line-height:1.5;hyphens:auto}
.theme-press .prose p:first-child{font-size:1.07em}
.theme-press .outcomes ol{counter-reset:o}
.theme-press .outcomes li{counter-increment:o;position:relative;padding-inline-start:2em;line-height:1.4}
.theme-press .outcomes li+li{margin-top:.5em}
.theme-press .outcomes li::before{content:counter(o);position:absolute;inset-inline-start:0;top:-.08em;font:italic 400 1.3em/1 "Libre Caslon Text",Georgia,serif;color:var(--accent);width:1.2em;text-align:center}
.theme-press .bar{height:calc(var(--k)*8mm);margin-bottom:1.1em}
.theme-press .seg{font:700 .86em/1 "Libre Caslon Text",serif;border-inline-end:1.2pt solid var(--paper)}
.theme-press .seg:last-child{border-inline-end:0}
.theme-press .legend{grid-template-columns:1fr 1fr}
.theme-press .legend .nm{font-weight:600}
.theme-press .legend .pc{font-family:"Libre Caslon Text",serif;font-size:.95em}
.theme-press .who .nm{font:400 1.32em/1.15 "Libre Caslon Text",Georgia,serif}
.theme-press .who .role,.theme-press .meets dd.wide{font-style:italic;color:var(--muted)}
.theme-press .who dl,.theme-press .meets dl{margin-top:.8em;row-gap:.45em}
.theme-press dt{font:700 .7em/1.6"Libre Caslon Text",serif;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.theme-press .meets dd.wide{font-size:1.02em;color:var(--ink);font-style:normal}
.theme-press .kd{display:grid;gap:.75em}
.theme-press .kd time{border-inline-end:.6pt solid var(--rule);padding-inline-end:.7em;margin-inline-end:.15em}
.theme-press .kd .mo{font:700 .66em/1 "Libre Caslon Text",serif;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.theme-press .kd .dy{font:400 1.7em/1.05 "Libre Caslon Text",serif}
.theme-press .kd .lb{line-height:1.3}
.theme-press .more{margin-top:.8em;font-style:italic;color:var(--muted);font-size:.9em}
.theme-press .mats li{padding-inline-start:1em;position:relative;line-height:1.35}
.theme-press .mats li+li{margin-top:.45em}
.theme-press .mats li::before{content:"\\2014";position:absolute;inset-inline-start:0;color:var(--accent)}
.theme-press .ft{margin-top:calc(var(--k)*3mm);padding-top:.8em;border-top:.6pt solid var(--rule);font:400 .78em/1 "Libre Caslon Text",serif;letter-spacing:.1em;color:var(--muted)}
.theme-press .running{font:400 .78em/1 "Libre Caslon Text",serif;letter-spacing:.1em;color:var(--muted);padding-bottom:.9em;margin-bottom:calc(var(--k)*5mm);border-bottom:.6pt solid var(--rule)}
.theme-press table.sched{font-size:.97em}
.theme-press table.sched thead th{font:700 .7em/1 "Libre Caslon Text",serif;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);padding:0 .8em .8em 0;border-bottom:1.8pt solid var(--ink)}
.theme-press table.sched tbody th,.theme-press table.sched tbody td{padding:.8em .8em .8em 0;border-bottom:.5pt solid var(--rule)}
.theme-press table.sched .n{font:italic 400 1.6em/1 "Libre Caslon Text",serif;color:var(--accent)}
.theme-press table.sched .tp{font-weight:600;line-height:1.3}
.theme-press table.sched .c-dt{color:var(--muted);font-size:.92em;white-space:nowrap}
.theme-press table.sched .c-rd{font-style:italic;color:#3c3a4a;font-size:.95em}
.theme-press table.sched .c-du li{line-height:1.3}
.theme-press table.sched .c-du .key .it{font-weight:700;color:var(--accent)}
.theme-press table.sched tr.brk td{background:#f5f3f7;font-style:italic;color:var(--muted)}
.theme-press .pols{gap:1.3em 2em}
.theme-press .pols h3{font:700 .86em/1.2 "Libre Caslon Text",serif;letter-spacing:.04em;margin-bottom:.4em;color:var(--accent)}
.theme-press .pols p{line-height:1.45}
.theme-press .g-grid{grid-template-columns:minmax(0,1fr) minmax(0,.9fr);column-gap:calc(var(--k)*9mm);margin-top:calc(var(--k)*6mm)}
.theme-press .g-left{display:flex;flex-direction:column;gap:1.4em}
.theme-press .wk-list li{padding:.42em 0;border-bottom:.5pt solid var(--rule)}
.theme-press .wk-list .n{font:italic 400 1.15em/1 "Libre Caslon Text",serif;color:var(--accent)}
.theme-press .wk-list .brk{color:var(--muted);font-style:italic}
`,
};
