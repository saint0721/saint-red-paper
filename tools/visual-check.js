#!/usr/bin/env node
'use strict';
// Visual regression check for Saint Red Paper, run against a live Obsidian (desktop, with its CLI enabled and
// SRP Citations installed in the vault).
//
//   node tools/visual-check.js [--base REF] [--vault PATH] [--out DIR] [--keep] [--dark] [--phone]
//
// Builds theme.css from src/, then lays out the notes in tests/visual/ with the theme at REF (default: the latest
// tag) and with the working copy, in reading view, Live Preview, and Obsidian's own PDF export, and reports what
// differs: computed styles element by element, and PDF pages pixel by pixel. Exit code 1 when anything differs.
//
// It only ever opens its own temporary copies (folder zz-srp-visual/ in the vault, removed at the end), restores the
// theme file, the save dialog, and the active tab when it finishes or fails, and never types into a note.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const REPO = path.resolve(__dirname, '..');
const VAULT = path.resolve(opt('--vault', process.env.SRP_VAULT || path.join(os.homedir(), 'Workspace', 'Obsidian')));
const THEME = path.join(VAULT, '.obsidian', 'themes', 'Saint Red Paper', 'theme.css');
const OBSIDIAN = process.env.OBSIDIAN_CLI || '/Applications/Obsidian.app/Contents/MacOS/obsidian';
const OUT = path.resolve(opt('--out', fs.mkdtempSync(path.join(os.tmpdir(), 'srp-visual-'))));
fs.mkdirSync(OUT, { recursive: true });
const TMP = 'zz-srp-visual';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = (cmd, a, o = {}) => execFileSync(cmd, a, Object.assign({ encoding: 'utf8', cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] }, o));

// Run code in Obsidian. The CLI's own output is unreliable for long calls, so every call writes its result to a file.
let seq = 0;
async function ev(body, wait = 30000) {
  const file = path.join(OUT, `ev-${++seq}.json`);
  const code = `(async()=>{let r;try{r=await (async()=>{${body}})();}catch(e){r={error:String(e&&e.stack||e)}}require('fs').writeFileSync(${JSON.stringify(file)},JSON.stringify(r===undefined?null:r));return 'ok'})()`;
  // name the vault: with more than one vault open, the CLI would otherwise talk to the last one focused
  try { execFileSync(OBSIDIAN, ['vault=' + path.basename(VAULT), 'eval', 'code=' + code], { timeout: 40000, stdio: 'ignore' }); } catch (e) { /* the file decides */ }
  const t0 = Date.now();
  while (Date.now() - t0 < wait) { if (fs.existsSync(file)) { const r = JSON.parse(fs.readFileSync(file, 'utf8')); if (r && r.error) throw new Error(r.error); return r; } await sleep(250); }
  throw new Error('Obsidian did not answer: ' + body.slice(0, 80));
}

const PROPS = ['color', 'background-color', 'background-image', 'border-top-width', 'border-bottom-width', 'border-left-width', 'border-right-width', 'border-top-color', 'border-bottom-color', 'border-radius', 'box-shadow', 'padding-top', 'padding-bottom', 'padding-left', 'padding-right', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-indent', 'text-decoration-line', 'display', 'width', 'height', 'opacity', 'counter-increment'];
// computed styles of every element under `root` (and its ::before/::after), one entry per element in document order
const FP = `const P=${JSON.stringify(PROPS)};const one=(x)=>{const cs=getComputedStyle(x),b=getComputedStyle(x,'::before'),a=getComputedStyle(x,'::after');return {tag:x.tagName,cls:[...x.classList].join('.'),text:(x.childNodes.length===1&&x.firstChild.nodeType===3?x.textContent.slice(0,40):''),v:P.map((p)=>cs.getPropertyValue(p)),b:[b.content,b.color,b.backgroundColor,b.marginLeft,b.width].join('|'),a:[a.content,a.color,a.backgroundColor,a.width].join('|')};};const fp=(root)=>[...root.querySelectorAll('*')].slice(0,6000).map(one);`;

// Both views draw only what is near the viewport. Nothing is resized: each view is scrolled through and every block
// (a section of reading view, a line of Live Preview) is measured the first time it shows, then put back in order.
// (An earlier version stretched the scroller's ancestors, which are shared by the whole workspace: never do that.)

// --phone: reading view and Live Preview in a 400px popout window (the theme's narrow-screen rules key on width; the
// user's own window is not switched to mobile, which would reload it); no PDF. Anything wider than the screen that is not
// inside a scrolling box is listed as overflow.
const PHONE = args.includes('--phone');
const OPEN = PHONE
  ? `const leaf=app.workspace.openPopoutLeaf({size:{width:400,height:820}});await new Promise(r=>setTimeout(r,1500));`
  : `const leaf=app.workspace.getLeaf('tab');`;
const PHONE_SIZE = PHONE
  ? `{const w=leaf.view.containerEl.win;const {BrowserWindow}=require('electron').remote,me=require('electron').remote.getCurrentWindow().id;
     const bw=BrowserWindow.getAllWindows().find(b=>b.id!==me&&b.webContents.getURL()===w.location.href)||BrowserWindow.getAllWindows().find(b=>b.id!==me);
     if(bw){bw.setMinimumSize(320,400);bw.setContentSize(400,820);bw.webContents.setBackgroundThrottling(false);bw.showInactive();}await new Promise(r=>setTimeout(r,1500));
     // a popout in the background does not lay out reading view sections by itself
     if(leaf.view.getMode()==='preview'){leaf.view.previewMode.rerender(true);await new Promise(r=>setTimeout(r,1500));}}`
  : '';
// elements that stick out past the right edge of the view and are not inside a box that scrolls or clips them
const OVER = `const over=(sc)=>{const R=sc.getBoundingClientRect().right,res=[];for(const e of sc.querySelectorAll('*')){const r=e.getBoundingClientRect();if(!r.width||r.right<=R+1)continue;
  let held=false;for(let a=e.parentElement;a&&a!==sc;a=a.parentElement){if(getComputedStyle(a).overflowX!=='visible'&&a.getBoundingClientRect().right<=R+1){held=true;break;}}
  if(!held)res.push(e.tagName+'.'+[...e.classList].slice(0,2).join('.')+' +'+Math.round(r.right-R)+'px "'+(e.textContent||'').trim().slice(0,30)+'"');}return res;};`;

async function measure(tag) {
  const out = {};
  for (const name of fs.readdirSync(path.join(REPO, 'tests', 'visual')).filter((f) => f.endsWith('.md'))) {
    const note = `${TMP}/${name}`, key = name.replace(/\.md$/, '');
    // reading view: scroll through so every section is rendered, then measure from the top
    out[`read-${key}`] = await ev(`${FP}${OVER}
      ${OPEN}await leaf.setViewState({type:'markdown',state:{file:${JSON.stringify(note)},mode:'preview'}});${PHONE_SIZE}
      await new Promise(r=>setTimeout(r,1500));const sc=leaf.view.containerEl.querySelector('.markdown-preview-view'),seen=new Map(),ov=new Set();
      // a first pass renders every section (and lets SRP Citations mark it); the second pass measures
      for(let y=0;y<=sc.scrollHeight+400;y+=350){sc.scrollTop=y;await new Promise(r=>setTimeout(r,250));}
      sc.scrollTop=0;await new Promise(r=>setTimeout(r,800));
      for(let y=0;y<=sc.scrollHeight+400;y+=350){sc.scrollTop=y;await new Promise(r=>setTimeout(r,300));
        const blocks=[...sc.querySelectorAll('.markdown-preview-sizer > div')];
        blocks.forEach((d,k)=>{if(!d.childElementCount)return;const key=String(k).padStart(5,'0');if(!seen.has(key))seen.set(key,[d,...d.querySelectorAll('*')].map(one));});
        over(sc).forEach((x)=>ov.add(x));}
      window.__srpvOver=window.__srpvOver||{};window.__srpvOver[${JSON.stringify(tag + '-read-')}+${JSON.stringify(key)}]=[...ov];
      const r=[...seen.keys()].sort().flatMap((k)=>seen.get(k));leaf.detach();return r;`, 90000);
    // Live Preview (a temporary copy, so nothing real can be typed into)
    out[`live-${key}`] = await ev(`${FP}${OVER}
      ${OPEN}await leaf.setViewState({type:'markdown',state:{file:${JSON.stringify(note)},mode:'source',source:false}});${PHONE_SIZE}
      await new Promise(r=>setTimeout(r,1500));const cm=leaf.view.editor.cm,sc=cm.scrollDOM,seen=new Map(),ov=new Set();
      for(let y=0;y<=sc.scrollHeight+400;y+=350){sc.scrollTop=y;await new Promise(r=>setTimeout(r,200));}
      sc.scrollTop=0;await new Promise(r=>setTimeout(r,800));
      // the editor draws only what is on screen: scroll through and keep each line (by its line number) the first time it shows
      for(let y=0;y<=sc.scrollHeight+400;y+=350){sc.scrollTop=y;await new Promise(r=>setTimeout(r,300));
        for(const ln of cm.contentDOM.children){let no;try{no=cm.state.doc.lineAt(cm.posAtDOM(ln)).number}catch(e){continue}
          const k=String(no).padStart(6,'0')+':'+ln.className.split(' ').sort().join('.');if(!seen.has(k))seen.set(k,[ln,...ln.querySelectorAll('*')].map(one));}
        over(sc).forEach((x)=>ov.add(x));}
      window.__srpvOver=window.__srpvOver||{};window.__srpvOver[${JSON.stringify(tag + '-live-')}+${JSON.stringify(key)}]=[...ov];
      const r=[...seen.keys()].sort().flatMap((k)=>seen.get(k));leaf.detach();return r;`, 90000);
    if (PHONE) continue;
    // PDF through Obsidian's own export (the save dialog answers once, then is put back)
    const pdf = path.join(OUT, `${tag}-${key}.pdf`);
    await ev(`const f=app.vault.getAbstractFileByPath(${JSON.stringify(note)});window.__srpvLeaf=app.workspace.getLeaf('tab');await window.__srpvLeaf.openFile(f,{state:{mode:'preview'}});
      await new Promise(r=>setTimeout(r,1200));const d=require('electron').remote.dialog;window.__srpvSave=window.__srpvSave||d.showSaveDialog;
      let called=false;d.showSaveDialog=async()=>{called=true;d.showSaveDialog=window.__srpvSave;return {canceled:false,filePath:${JSON.stringify(pdf)}}};
      // other plugins may show their own dialog first (Writing Tracker's pre-export check): press each dialog's main
      // button until the export asks where to save
      app.commands.executeCommandById('workspace:export-pdf');let clicks=0;
      for(let i=0;i<80&&!called;i++){await new Promise(r=>setTimeout(r,250));const b=document.querySelector('.modal-container .modal button.mod-cta');if(b){b.click();clicks++;}}
      return clicks;`, 40000);
    const t0 = Date.now(); while (!fs.existsSync(pdf) && Date.now() - t0 < 60000) await sleep(500);
    await sleep(1500);
    await ev(`if(window.__srpvLeaf)window.__srpvLeaf.detach();const d=require('electron').remote.dialog;if(window.__srpvSave)d.showSaveDialog=window.__srpvSave;return 1;`);
    if (fs.existsSync(pdf)) sh('pdftoppm', ['-r', '60', '-png', pdf, path.join(OUT, `${tag}-${key}-p`)]);
    out[`pdf-${key}`] = fs.existsSync(pdf) ? fs.readdirSync(OUT).filter((f) => f.startsWith(`${tag}-${key}-p`) && f.endsWith('.png')).sort() : null;
  }
  return out;
}

async function useTheme(css) {
  fs.writeFileSync(THEME, css);
  await ev(`const t=app.customCss.theme;app.customCss.setTheme('');await new Promise(r=>setTimeout(r,300));app.customCss.setTheme(t);await new Promise(r=>setTimeout(r,1500));return t;`);
}

function compareStyles(a, b) {
  const rows = [];
  const n = Math.min(a.length, b.length);
  if (a.length !== b.length) rows.push(`  element count ${a.length} -> ${b.length} (the comparison stops being reliable after the first insertion)`);
  for (let i = 0; i < n; i++) {
    const x = a[i], y = b[i], diffs = [];
    if (x.tag !== y.tag) { rows.push(`  #${i} element ${x.tag} -> ${y.tag}: structure changed, stopping here`); break; }
    PROPS.forEach((p, k) => { if (x.v[k] !== y.v[k]) diffs.push(`${p} ${x.v[k]} -> ${y.v[k]}`); });
    if (x.b !== y.b) diffs.push(`::before ${x.b} -> ${y.b}`);
    if (x.a !== y.a) diffs.push(`::after ${x.a} -> ${y.a}`);
    if (diffs.length) rows.push(`  ${x.tag}${y.cls ? '.' + y.cls.slice(0, 50) : ''}${x.text ? ` "${x.text}"` : ''}: ${diffs.slice(0, 4).join('; ')}${diffs.length > 4 ? ` (+${diffs.length - 4})` : ''}`);
  }
  return rows;
}

(async () => {
  if (!fs.existsSync(THEME)) { console.error(`no theme at ${THEME}`); process.exit(2); }
  let base = opt('--base');
  if (!base) { try { base = sh('git', ['describe', '--tags', '--abbrev=0']).trim(); } catch (e) { base = 'HEAD'; } }
  sh('./build.sh', []);
  const baseCss = sh('git', ['show', `${base}:theme.css`]), curCss = fs.readFileSync(path.join(REPO, 'theme.css'), 'utf8');
  const original = fs.readFileSync(THEME, 'utf8');
  console.log(`visual check: ${base} vs working copy${args.includes('--dark') ? ' (dark)' : ''}${PHONE ? ' (phone, 400px)' : ''} · vault ${VAULT} · out ${OUT}`);
  let A, B, failed = false, active = null, OVERFLOW = {};
  try {
    // the notes, as temporary copies in the vault
    fs.mkdirSync(path.join(VAULT, TMP), { recursive: true });
    for (const f of fs.readdirSync(path.join(REPO, 'tests', 'visual'))) fs.copyFileSync(path.join(REPO, 'tests', 'visual', f), path.join(VAULT, TMP, f));
    await sleep(1500);
    active = await ev(`window.__srpvActive=app.workspace.activeLeaf;return app.workspace.getActiveFile()&&app.workspace.getActiveFile().path;`);
    // --dark: reading view and Live Preview in the dark scheme (PDF export prints light either way); put back at the end
    if (args.includes('--dark')) await ev(`window.__srpvScheme=app.vault.getConfig('theme');app.changeTheme('obsidian');await new Promise(r=>setTimeout(r,800));return 1;`);
    await useTheme(baseCss); A = await measure('base');
    await useTheme(curCss); B = await measure('cur');
    OVERFLOW = await ev(`const o=window.__srpvOver||{};window.__srpvOver={};return o;`);
  } catch (e) { failed = true; console.error(e.message); }
  finally {
    if (args.includes('--dark')) await ev(`if(window.__srpvScheme)app.changeTheme(window.__srpvScheme);return 1;`).catch(() => {});
    await useTheme(original).catch(() => {});
    if (!args.includes('--keep')) fs.rmSync(path.join(VAULT, TMP), { recursive: true, force: true });
    await ev(`const d=require('electron').remote.dialog;if(window.__srpvSave)d.showSaveDialog=window.__srpvSave;
      for(const l of app.workspace.getLeavesOfType('markdown'))if(l.view.file&&l.view.file.path.startsWith(${JSON.stringify(TMP + '/')}))l.detach();
      if(window.__srpvActive)app.workspace.setActiveLeaf(window.__srpvActive,{focus:true});return 1;`).catch(() => {});
  }
  // the workspace must look as it did: the root split fills the window (a check on the tool itself)
  const lay = await ev(`const r=document.querySelector('.workspace-split.mod-root').getBoundingClientRect();return {h:Math.round(r.height),win:window.innerHeight};`).catch(() => null);
  if (lay && Math.abs(lay.h - lay.win) > 80) console.log(`WARNING: the workspace is ${lay.h}px tall in a ${lay.win}px window; something left a style behind`);
  if (failed || !A || !B) process.exit(2);
  let changed = 0;
  // how much each view measured, so that "no differences" cannot hide a view that measured nothing
  console.log(Object.keys(A).filter((k) => !k.startsWith('pdf-')).map((k) => `${k} ${(A[k] || []).length}/${(B[k] || []).length} elements`).join(' · '));
  for (const k of Object.keys(A)) {
    if (k.startsWith('pdf-')) {
      const pa = A[k] || [], pb = B[k] || [];
      if (pa.length !== pb.length) { changed++; console.log(`\n${k}: ${pa.length} -> ${pb.length} pages`); }
      for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
        let ae = '0';
        try { sh('magick', ['compare', '-metric', 'AE', path.join(OUT, pa[i]), path.join(OUT, pb[i]), path.join(OUT, `diff-${k}-${i + 1}.png`)]); }
        catch (e) { ae = String(e.stderr || '').trim().split(' ')[0]; }
        if (ae !== '0') { changed++; console.log(`\n${k} page ${i + 1}: ${ae} pixels differ (diff-${k}-${i + 1}.png)`); }
      }
      continue;
    }
    const rows = compareStyles(A[k], B[k]);
    if (rows.length) { changed++; console.log(`\n${k}: ${rows.length} difference${rows.length > 1 ? 's' : ''}`); console.log(rows.slice(0, 25).join('\n')); if (rows.length > 25) console.log(`  … ${rows.length - 25} more`); }
  }
  // overflow with the working copy: content wider than the view that nothing scrolls or clips
  for (const [k, list] of Object.entries(OVERFLOW || {})) {
    if (!k.startsWith('cur-') || !list.length) continue;
    changed++;
    console.log(`\n${k.replace(/^cur-/, '')}${PHONE ? ' (phone)' : ''}: ${list.length} element${list.length > 1 ? 's' : ''} wider than the view`);
    console.log(list.slice(0, 15).map((x) => '  ' + x).join('\n'));
  }
  console.log(changed ? `\n${changed} view${changed > 1 ? 's' : ''} differ from ${base} or overflow` : `\nno differences from ${base}${PHONE ? ' (phone)' : ''}, no overflow`);
  console.log(`active note left as ${active}`);
  process.exit(changed ? 1 : 0);
})();
