// Render a syllabus to one self-contained, print-ready HTML file.
// The server side writes every part. A small inline script then:
//   - shrinks the cover page text until it fits;
//   - splits the schedule and the policies across as many pages as they need,
//     repeating the table header on each page;
//   - numbers the pages and sets data-fit="ok" on <html> when every page fits.

import { esc, blocksToHtml, inline } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { buildModel } from './model.mjs';
import { dateParts, shortDate } from './dates.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9d9d6;min-height:100vh;padding:36px 16px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.doc{display:flex;flex-direction:column;align-items:center;gap:30px}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  font-size:calc(var(--k) * var(--scale, 1) * var(--fs, 9.4) * 1pt);line-height:1.42;overflow-wrap:anywhere;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18)}
.sheet h1,.sheet h2,.sheet p,.sheet ul,.sheet ol,.sheet dl{margin:0}
.sheet ul,.sheet ol{list-style:none}
.hd{flex:none}
.cols{flex:1 1 auto;min-height:0;display:grid;grid-template-rows:minmax(0,1fr)}
.main,.side{min-height:0;overflow:hidden;display:flex;flex-direction:column}
.main{justify-content:space-between}
.blk{min-width:0}
.blk p+p,.blk p+ul,.blk ul+p,.blk p+ol{margin-top:.6em}
.blk dd{min-width:0;margin:0 0 .5em}
.blk dd:last-child{margin-bottom:0}
.ft{flex:none;display:flex;justify-content:space-between;gap:1em;align-items:baseline}
.flow-body{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.flow-body .part+.part{margin-top:1.3em}
.running{flex:none;display:flex;justify-content:space-between;gap:1em}
.bar{display:flex;overflow:hidden}
.seg{display:flex;align-items:center;justify-content:center;min-width:0;overflow:hidden;white-space:nowrap;color:var(--bar-ink,#fff);font-weight:700}
.seg:nth-child(6n+1),.legend li:nth-child(6n+1) .sw{background:var(--c1)}
.seg:nth-child(6n+2),.legend li:nth-child(6n+2) .sw{background:var(--c2)}
.seg:nth-child(6n+3),.legend li:nth-child(6n+3) .sw{background:var(--c3)}
.seg:nth-child(6n+4),.legend li:nth-child(6n+4) .sw{background:var(--c4)}
.seg:nth-child(6n+5),.legend li:nth-child(6n+5) .sw{background:var(--c5)}
.seg:nth-child(6n+6),.legend li:nth-child(6n+6) .sw{background:var(--c6)}
.legend{display:grid;gap:.28em 1.2em}
.legend li{display:grid;grid-template-columns:auto 1fr auto;column-gap:.6em;align-items:baseline;align-content:start}
.legend .sw{width:.8em;height:.8em;align-self:start;margin-top:.3em;display:block}
.legend .det{grid-column:2 / 4;color:var(--muted);font-size:.88em}
.kd li{display:grid;grid-template-columns:3.2em 1fr;column-gap:.7em;align-items:center}
.kd time{white-space:nowrap;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1}
.kd .lb{min-width:0}
.kd .wd{display:block;color:var(--muted);font-size:.86em}
table.sched{width:100%;border-collapse:collapse;table-layout:fixed}
table.sched th,table.sched td{text-align:start;vertical-align:top;font-weight:inherit}
table.sched col.c-wk{width:9%}
table.sched col.c-dt{width:10%}
table.sched col.c-tp{width:32%}
table.sched col.c-rd{width:29%}
table.sched col.c-du{width:22%}
table.sched.nodates col.c-tp{width:40%}
table.sched.nord col.c-tp{width:46%}
table.sched.nodue col.c-rd{width:42%}
table.sched.nodates.nord col.c-tp{width:70%}
table.sched li+li{margin-top:.22em}
table.sched .dd{display:block;color:var(--muted);font-size:.9em}
.pols{display:grid;grid-template-columns:1fr 1fr;gap:1em 1.8em}
.pols article{min-width:0}
.pols h3{margin:0 0 .25em;font-size:1em}
.pols p+p{margin-top:.4em}
.wk-list li{display:grid;grid-template-columns:2.2em 1fr auto;column-gap:.5em;align-items:baseline}
.wk-list .dt{color:var(--muted);font-size:.9em;white-space:nowrap}
.g-grid{flex:1 1 auto;min-height:0;display:grid;grid-template-rows:minmax(0,1fr)}
.g-grid>*{min-height:0;overflow:hidden}
.g-right>.blk+.blk{margin-top:1.5em}
.glance .wk-list.cols2{column-count:2;column-gap:1.6em}
.glance .wk-list.cols2 li{break-inside:avoid}
.glance .wk-list .tp{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.glance .legend .det{display:none}
html[dir=rtl] .sheet *{letter-spacing:normal !important;text-transform:none !important}
.doc[data-preview]{zoom:.5;flex-direction:row;align-items:flex-start;gap:18px}
.preview-row{display:flex;flex-wrap:wrap;gap:44px;justify-content:center;align-items:flex-start}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:600 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--w)}
  body{background:none;padding:0;min-height:0;zoom:1 !important}
  .doc{display:block}
  .sheet{box-shadow:none;break-after:page;page-break-after:always}
  .doc>.sheet:last-child{break-after:auto;page-break-after:auto}
}`;

// The page script. It reads the flow sheet once, then rebuilds the pages after every
// font load, so the page count follows the fonts that really render.
const FIT_SCRIPT = `(function(){
var models=new Map();
function q(r,s){return r.querySelector(s)}
function qa(r,s){return Array.prototype.slice.call(r.querySelectorAll(s))}
function clipped(el){return el.scrollHeight>el.clientHeight+1}
function sheetClipped(s){if(clipped(s))return true;return qa(s,'[data-clip]').some(clipped)}
function capture(doc){
  var tpl=q(doc,'.sheet.flow');if(!tpl)return null;
  var table=q(tpl,'table.sched');
  var blank=tpl.cloneNode(true);q(blank,'.flow-body').innerHTML='';
  var m={blank:blank.outerHTML,h:{s:tpl.dataset.hSched,sc:tpl.dataset.hSchedCont,p:tpl.dataset.hPol,pc:tpl.dataset.hPolCont},
    thead:table?q(table,'colgroup').outerHTML+q(table,'thead').outerHTML:'',tcls:table?table.className:'',rows:table?qa(table,'tbody tr'):[],pols:qa(tpl,'.pols > *')};
  tpl.remove();return m;
}
function part(cls,head){var p=document.createElement('div');p.className='part '+cls;var h=document.createElement('h2');h.textContent=head;p.appendChild(h);return p}
function build(doc,m){
  qa(doc,'.sheet.flow').forEach(function(s){s.remove()});
  var bad=false,cur,tb,pp,pg,polPlaced=0;
  function sheet(){doc.insertAdjacentHTML('beforeend',m.blank);cur=doc.lastElementChild;cur.body=q(cur,'.flow-body')}
  function startSched(cont){var p=part('sched',cont?m.h.sc:m.h.s);p.insertAdjacentHTML('beforeend','<table class="'+m.tcls+'">'+m.thead+'<tbody></tbody></table>');cur.body.appendChild(p);tb=q(p,'tbody')}
  function startPol(cont){pp=part('pol',cont?m.h.pc:m.h.p);pg=document.createElement('div');pg.className='pols';pp.appendChild(pg);cur.body.appendChild(pp)}
  sheet();
  if(m.rows.length){
    startSched(false);
    m.rows.forEach(function(r){
      var row=r.cloneNode(true);tb.appendChild(row);
      if(clipped(cur.body)){
        if(tb.children.length>1){tb.removeChild(row);sheet();startSched(true);tb.appendChild(row);if(clipped(cur.body))bad=true}
        else bad=true;
      }
    });
  }
  if(m.pols.length){
    startPol(false);
    m.pols.forEach(function(p){
      var el=p.cloneNode(true);pg.appendChild(el);
      if(clipped(cur.body)){
        pg.removeChild(el);
        var first=polPlaced===0;
        if(first&&cur.body.children.length>1){pp.remove();sheet();startPol(false)}
        else if(!first){sheet();startPol(true)}
        pg.appendChild(el);
        if(clipped(cur.body))bad=true;
      }
      polPlaced++;
    });
  }
  return bad;
}
function shrink(s){
  var k=1;s.style.setProperty('--scale','1');
  if(!sheetClipped(s)&&!s.classList.contains('glance')){
    while(k<1.2){var n=Math.round((k+0.02)*100)/100;s.style.setProperty('--scale',String(n));if(sheetClipped(s)){s.style.setProperty('--scale',String(k));break}k=n}
  }
  while(sheetClipped(s)&&k>0.56){k=Math.round((k-0.03)*100)/100;s.style.setProperty('--scale',String(k))}
  s.setAttribute('data-scale',String(k));return !sheetClipped(s);
}
function fit(){
  document.body.style.zoom='';
  var bad=0,total=0;
  qa(document,'.doc').forEach(function(doc){
    if(!models.has(doc))models.set(doc,capture(doc));
    qa(doc,'.sheet.cover, .sheet.glance').forEach(function(s){if(!shrink(s))bad++});
    var m=models.get(doc);
    if(m&&build(doc,m))bad++;
    if(doc.hasAttribute('data-preview')){
      var flows=qa(doc,'.sheet.flow');flows.slice(1).forEach(function(s){s.remove()});
      qa(doc,'.sheet.glance').forEach(function(s){s.remove()});
    }
    var sheets=qa(doc,'.sheet');total+=sheets.length;
    sheets.forEach(function(s,i){var p=q(s,'.pg');if(p)p.textContent=doc.dataset.page+' '+(i+1)+' '+doc.dataset.of+' '+sheets.length});
    qa(doc,'.sheet.flow').forEach(function(s){s.setAttribute('data-scale','1');if(sheetClipped(s))bad++});
    doc.setAttribute('data-pages',String(sheets.length));
  });
  document.documentElement.setAttribute('data-pages',String(total));
  document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');
  var sh=q(document,'.sheet');
  if(sh&&!window.matchMedia('print').matches&&!q(document,'.doc[data-preview]')){var need=sh.offsetWidth+32;if(need>innerWidth)document.body.style.zoom=String(innerWidth/need)}
}
fit();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
addEventListener('load',fit);addEventListener('beforeprint',fit);addEventListener('resize',function(){document.body.style.zoom='';fit()});
})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const num = (n) => String(Math.round(n * 1000) / 1000);

// ---- parts -------------------------------------------------------------

function kicker(m) {
  const bits = [m.code && `<span class="code" dir="auto">${esc(m.code)}</span>`, m.term && `<span class="term" dir="auto">${esc(m.term)}</span>`].filter(Boolean);
  return bits.length ? `<p class="kick">${bits.join('')}</p>` : '';
}

function header(m, extra = '') {
  return `<header class="hd">${kicker(m)}<h1 dir="auto">${esc(m.title)}</h1>${m.institution ? `<p class="inst" dir="auto">${esc(m.institution)}</p>` : ''}<span class="orn" aria-hidden="true"></span>${extra}</header>`;
}

function footer(m) {
  const left = [m.code, m.term].filter(Boolean).join(' · ') || m.title;
  return `<footer class="ft"><span class="ft-l" dir="auto">${esc(left)}</span><span class="pg"></span></footer>`;
}

function who(m) {
  const i = m.instructor;
  const rows = [
    [m.labels.email, i.email],
    [m.labels.office, i.office],
    [m.labels.hours, i.hours],
  ].filter(([, v]) => v);
  return `<section class="blk who"><h2>${esc(m.labels.instructor)}</h2><p class="nm" dir="auto">${esc(i.name)}</p>${i.role ? `<p class="role" dir="auto">${esc(i.role)}</p>` : ''}${
    rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd dir="auto">${esc(v)}</dd>`).join('')}</dl>` : ''
  }</section>`;
}

function meets(m) {
  const rows = [
    [m.labels.meets, m.meets],
    [m.labels.credits, m.credits],
    [m.labels.prerequisites, m.prerequisites],
  ].filter(([, v]) => v);
  if (!rows.length) return '';
  return `<section class="blk meets"><h2>${esc(m.labels.meets)}</h2><dl>${rows
    .map(([k, v], i) => (i === 0 ? `<dd class="wide" dir="auto">${esc(v)}</dd>` : `<dt>${esc(k)}</dt><dd dir="auto">${esc(v)}</dd>`))
    .join('')}</dl></section>`;
}

function keyDates(m) {
  if (!m.keyDates.length) return '';
  const items = m.keyDates
    .map((e) => {
      const p = dateParts(e.date, m.lang);
      return `<li><time datetime="${esc(e.date)}" class="cal"><span class="mo">${esc(p.month)}</span><span class="dy">${esc(p.day)}</span></time><span class="lb"><span dir="auto">${esc(e.label)}</span><span class="wd">${esc(p.weekday)}</span></span></li>`;
    })
    .join('');
  const more = m.moreDates ? `<p class="more">+${m.moreDates} ${esc(m.labels.moreDates)}</p>` : '';
  return `<section class="blk dates"><h2>${esc(m.labels.keyDates)}</h2><ul class="kd">${items}</ul>${more}</section>`;
}

function materials(m) {
  if (!m.materials.length) return '';
  return `<section class="blk mats"><h2>${esc(m.labels.materials)}</h2><ul>${m.materials.map((t) => `<li dir="auto">${inline(t)}</li>`).join('')}</ul></section>`;
}

function grading(m) {
  const label = m.grading.map((g) => `${g.name} ${num(g.weight)}%`).join(', ');
  const bar = m.grading
    .map((g) => `<span class="seg" style="flex:${num(g.weight)} 1 0%"><span class="v">${num(g.weight)}</span></span>`)
    .join('');
  const legend = m.grading
    .map((g) => `<li><span class="sw"></span><span class="nm" dir="auto">${esc(g.name)}</span><span class="pc">${num(g.weight)}%</span>${g.detail ? `<span class="det" dir="auto">${inline(g.detail)}</span>` : ''}</li>`)
    .join('');
  return `<section class="blk grading"><h2>${esc(m.labels.grading)}</h2><div class="bar" role="img" aria-label="${esc(label)}">${bar}</div><ul class="legend">${legend}</ul></section>`;
}

function cover(m, theme) {
  const about = m.description ? `<section class="blk about"><h2>${esc(m.labels.about)}</h2><div class="prose">${blocksToHtml(m.description)}</div></section>` : '';
  const outcomes = m.outcomes.length
    ? `<section class="blk outcomes"><h2>${esc(m.labels.outcomes)}</h2><ol>${m.outcomes.map((t) => `<li dir="auto">${inline(t)}</li>`).join('')}</ol></section>`
    : '';
  return `<section class="sheet cover">${header(m)}<div class="cols"><div class="main" data-clip>${about}${outcomes}${grading(m)}${theme.materialsInMain ? materials(m) : ''}</div><aside class="side" data-clip>${who(m)}${meets(m)}${keyDates(m)}${theme.materialsInMain ? '' : materials(m)}</aside></div>${footer(m)}</section>`;
}

function glance(m) {
  const weeks = m.weeks
    .map((w) => `<li class="${w.brk ? 'brk' : ''}"><span class="n">${esc(w.n)}</span><span class="tp" dir="auto">${inline(w.topic)}</span>${w.date ? `<span class="dt">${esc(shortDate(w.date, m.lang))}</span>` : '<span></span>'}</li>`)
    .join('');
  return `<section class="sheet glance">${header(m, `<span class="badge">${esc(m.labels.glance)}</span>`)}<div class="g-grid"><div class="g-left" data-clip>${who(m)}${meets(m)}${grading(m)}</div><div class="g-right" data-clip><section class="blk wks"><h2>${esc(m.labels.schedule)}</h2><ol class="wk-list${m.weeks.length > 12 ? ' cols2' : ''}">${weeks}</ol></section>${keyDates(m)}</div></div>${footer(m)}</section>`;
}

function flowSheet(m) {
  const hasRd = m.weeks.some((w) => w.readings.length);
  const hasDue = m.weeks.some((w) => w.due.length);
  const cols = [`<th scope="col">${esc(m.labels.week)}</th>`];
  const widths = ['c-wk'];
  if (m.hasDates) (cols.push(`<th scope="col">${esc(m.labels.dates)}</th>`), widths.push('c-dt'));
  cols.push(`<th scope="col">${esc(m.labels.topic)}</th>`);
  widths.push('c-tp');
  if (hasRd) (cols.push(`<th scope="col">${esc(m.labels.readings)}</th>`), widths.push('c-rd'));
  if (hasDue) (cols.push(`<th scope="col">${esc(m.labels.due)}</th>`), widths.push('c-du'));
  const colgroup = `<colgroup>${widths.map((c) => `<col class="${c}">`).join('')}</colgroup>`;
  const span = cols.length - 1 - (m.hasDates ? 1 : 0);
  const rows = m.weeks
    .map((w) => {
      const head = `<th class="c-wk" scope="row"><span class="n">${esc(w.n)}</span></th>${m.hasDates ? `<td class="c-dt">${w.date ? esc(shortDate(w.date, m.lang)) : ''}</td>` : ''}`;
      if (w.brk) return `<tr class="wk brk">${head}<td class="c-tp" colspan="${span}"><span class="tp" dir="auto">${inline(w.topic)}</span></td></tr>`;
      const rd = hasRd ? `<td class="c-rd">${w.readings.length ? `<ul>${w.readings.map((r) => `<li dir="auto">${inline(r)}</li>`).join('')}</ul>` : ''}</td>` : '';
      const du = hasDue
        ? `<td class="c-du">${w.due.length ? `<ul>${w.due.map((d) => `<li class="${d.key ? 'key' : ''}"><span class="it" dir="auto">${inline(d.item)}</span>${d.date ? `<time class="dd" datetime="${esc(d.date)}">${esc(dateParts(d.date, m.lang).long)}</time>` : ''}</li>`).join('')}</ul>` : ''}</td>`
        : '';
      return `<tr class="wk">${head}<td class="c-tp"><span class="tp" dir="auto">${inline(w.topic)}</span></td>${rd}${du}</tr>`;
    })
    .join('');
  const cls = ['sched', m.hasDates ? '' : 'nodates', hasRd ? '' : 'nord', hasDue ? '' : 'nodue'].filter(Boolean).join(' ');
  const pols = m.policies.length
    ? `<div class="part pol"><h2>${esc(m.labels.policies)}</h2><div class="pols">${m.policies.map((p) => `<article><h3 dir="auto">${esc(p.title)}</h3>${blocksToHtml(p.text)}</article>`).join('')}</div></div>`
    : '';
  const running = [m.code, m.title].filter(Boolean).join(' · ');
  return `<section class="sheet flow" data-h-sched="${esc(m.labels.schedule)}" data-h-sched-cont="${esc(m.labels.scheduleCont)}" data-h-pol="${esc(m.labels.policies)}" data-h-pol-cont="${esc(m.labels.policiesCont)}"><div class="running"><span dir="auto">${esc(running)}</span><span dir="auto">${esc(m.term)}</span></div><div class="flow-body" data-clip><div class="part sched"><h2>${esc(m.labels.schedule)}</h2><table class="${cls}">${colgroup}<thead><tr>${cols.join('')}</tr></thead><tbody>${rows}</tbody></table></div>${pols}</div>${footer(m)}</section>`;
}

function doc(m, theme, { glance: withGlance, preview = false } = {}) {
  return `<div class="doc theme-${theme.id}"${preview ? ' data-preview' : ''} data-page="${esc(m.labels.page)}" data-of="${esc(m.labels.of)}">${withGlance ? glance(m) : ''}${cover(m, theme)}${flowSheet(m)}</div>`;
}

function page({ m, themes, paper, body, webfonts }) {
  const title = [m.code, m.title].filter(Boolean).join(' · ');
  const k = (paper.w / 210).toFixed(4);
  return `<!doctype html>
<html lang="${esc(m.lang)}" dir="${m.dir}" data-fit="pending" data-pages="0">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--w:${paper.w}mm;--h:${paper.h}mm;--k:${k}}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render a syllabus. Options override the document's theme, paper and glance setting. */
export function renderSyllabus(source, { theme, paper, glance: withGlance, webfonts = true } = {}) {
  const t = pickTheme(theme || source.theme || DEFAULT_THEME);
  const p = pickPaper(paper || source.paper || DEFAULT_PAPER);
  const m = buildModel(source);
  return page({ m, themes: [t], paper: p, body: doc(m, t, { glance: withGlance ?? m.glance }), webfonts });
}

/** Render the cover and the first schedule page in several themes side by side, for the user to pick one. */
export function renderPreview(source, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || source.paper || DEFAULT_PAPER);
  const m = buildModel(source);
  const body = `<div class="preview-row">${list
    .map((t) => `<figure class="preview">${doc(m, t, { glance: false, preview: true })}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}</div>`;
  return page({ m, themes: list, paper: p, body, webfonts });
}
