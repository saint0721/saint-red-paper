#!/usr/bin/env node
'use strict';
// Text contrast check for Saint Red Paper, run against a live Obsidian (desktop, CLI enabled):
//
//   node tools/contrast-check.js [--vault PATH] [--out DIR]
//
// Builds theme.css from src/, lays out the notes in tests/visual/ in reading view with the working copy, in the light
// and the dark scheme, and lists every text whose contrast with its background is below WCAG AA: 4.5:1, or 3:1 for
// large text (24px, or 18.66px bold). Exit code 1 when anything is below. Like visual-check.js it only opens its own
// temporary copies (zz-srp-contrast/), and puts back the theme file, the color scheme, and the active tab.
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
const OUT = path.resolve(opt('--out', fs.mkdtempSync(path.join(os.tmpdir(), 'srp-contrast-'))));
fs.mkdirSync(OUT, { recursive: true });
const TMP = 'zz-srp-contrast';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = (cmd, a) => execFileSync(cmd, a, { encoding: 'utf8', cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] });

let seq = 0;
async function ev(body, wait = 60000) {
  const file = path.join(OUT, `ev-${++seq}.json`);
  const code = `(async()=>{let r;try{r=await (async()=>{${body}})();}catch(e){r={error:String(e&&e.stack||e)}}require('fs').writeFileSync(${JSON.stringify(file)},JSON.stringify(r===undefined?null:r));return 'ok'})()`;
  try { execFileSync(OBSIDIAN, ['vault=' + path.basename(VAULT), 'eval', 'code=' + code], { timeout: 40000, stdio: 'ignore' }); } catch (e) { /* the file decides */ }
  const t0 = Date.now();
  while (Date.now() - t0 < wait) { if (fs.existsSync(file)) { const r = JSON.parse(fs.readFileSync(file, 'utf8')); if (r && r.error) throw new Error(r.error); return r; } await sleep(250); }
  throw new Error('Obsidian did not answer: ' + body.slice(0, 80));
}

// In the page: every element that holds text of its own, its text color against the first opaque background behind
// it (alpha composited), and the WCAG contrast ratio.
const MEASURE = `
const parse=(c)=>{const m=c.match(/[\\d.]+/g);if(!m)return null;return {r:+m[0],g:+m[1],b:+m[2],a:m[3]===undefined?1:+m[3]};};
const over=(f,b)=>({r:f.r*f.a+b.r*(1-f.a),g:f.g*f.a+b.g*(1-f.a),b:f.b*f.a+b.b*(1-f.a),a:1});
const bgOf=(e)=>{const stack=[];for(let x=e;x;x=x.parentElement){const c=parse(getComputedStyle(x).backgroundColor);if(c&&c.a>0){stack.push(c);if(c.a>=1)break;}}let b={r:255,g:255,b:255,a:1};if(document.body.classList.contains('theme-dark'))b={r:0,g:0,b:0,a:1};for(let i=stack.length-1;i>=0;i--)b=over(stack[i],b);return b;};
const lum=(c)=>{const f=(v)=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
const out=[];
for(const e of sc.querySelectorAll('*')){
  const own=[...e.childNodes].filter((n)=>n.nodeType===3&&n.textContent.trim()).map((n)=>n.textContent.trim()).join(' ');
  if(!own)continue;
  const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;
  const fg=parse(cs.color);if(!fg)continue;
  const bg=bgOf(e),col=fg.a<1?over(fg,bg):fg,r=ratio(col,bg);
  const px=parseFloat(cs.fontSize),bold=+cs.fontWeight>=700,large=px>=24||(bold&&px>=18.66);
  const need=large?3:4.5;
  if(r<need)out.push({plugin:!!e.closest('[class*="code-styler"]'),el:e.tagName+'.'+[...e.classList].slice(0,2).join('.'),text:own.slice(0,40),ratio:Math.round(r*100)/100,need,color:cs.color,bg:'rgb('+[bg.r,bg.g,bg.b].map(Math.round).join(', ')+')',size:Math.round(px*10)/10});
}
return out;`;

(async () => {
  if (!fs.existsSync(THEME)) { console.error(`no theme at ${THEME}`); process.exit(2); }
  sh('./build.sh', []);
  const original = fs.readFileSync(THEME, 'utf8');
  let failed = false, total = 0;
  try {
    fs.mkdirSync(path.join(VAULT, TMP), { recursive: true });
    for (const f of fs.readdirSync(path.join(REPO, 'tests', 'visual'))) fs.copyFileSync(path.join(REPO, 'tests', 'visual', f), path.join(VAULT, TMP, f));
    fs.writeFileSync(THEME, fs.readFileSync(path.join(REPO, 'theme.css'), 'utf8'));
    await sleep(1500);
    await ev(`window.__srpcActive=app.workspace.activeLeaf;window.__srpcScheme=app.vault.getConfig('theme');const t=app.customCss.theme;app.customCss.setTheme('');await new Promise(r=>setTimeout(r,300));app.customCss.setTheme(t);await new Promise(r=>setTimeout(r,1200));return 1;`);
    for (const scheme of ['moonstone', 'obsidian']) {
      for (const name of fs.readdirSync(path.join(REPO, 'tests', 'visual')).filter((f) => f.endsWith('.md'))) {
        const rows = await ev(`app.changeTheme(${JSON.stringify(scheme)});await new Promise(r=>setTimeout(r,600));
          const leaf=app.workspace.getLeaf('tab');await leaf.setViewState({type:'markdown',state:{file:${JSON.stringify(TMP + '/' + name)},mode:'preview'}});
          await new Promise(r=>setTimeout(r,1500));const sc=leaf.view.containerEl.querySelector('.markdown-preview-view'),seen=new Map();
          for(let y=0;y<=sc.scrollHeight+400;y+=350){sc.scrollTop=y;await new Promise(r=>setTimeout(r,300));
            const part=(()=>{${MEASURE}})();for(const x of part){const k=x.el+'|'+x.text;if(!seen.has(k))seen.set(k,x);}}
          leaf.detach();return [...seen.values()];`, 120000);
        const label = `${scheme === 'obsidian' ? 'dark' : 'light'} ${name}`;
        // text styled by another plugin (Code Styler paints its own code background) is listed, not counted
        const own = rows.filter((x) => !x.plugin), other = rows.filter((x) => x.plugin);
        if (other.length) { console.log(`${label}: ${other.length} below WCAG AA in code styled by Code Styler (its colour settings, not the theme)`); for (const x of other) console.log(`  ${x.ratio}:1 ${x.el} "${x.text}" ${x.color} on ${x.bg}`); }
        if (!own.length) { console.log(`${label}: all theme text passes`); continue; }
        total += own.length;
        console.log(`\n${label}: ${own.length} below WCAG AA`);
        for (const x of own) console.log(`  ${x.ratio}:1 (needs ${x.need}) ${x.el} "${x.text}" ${x.color} on ${x.bg}, ${x.size}px`);
      }
    }
  } catch (e) { failed = true; console.error(e.message); }
  finally {
    fs.writeFileSync(THEME, original);
    fs.rmSync(path.join(VAULT, TMP), { recursive: true, force: true });
    await ev(`if(window.__srpcScheme)app.changeTheme(window.__srpcScheme);const t=app.customCss.theme;app.customCss.setTheme('');await new Promise(r=>setTimeout(r,300));app.customCss.setTheme(t);
      for(const l of app.workspace.getLeavesOfType('markdown'))if(l.view.file&&l.view.file.path.startsWith(${JSON.stringify(TMP + '/')}))l.detach();
      if(window.__srpcActive)app.workspace.setActiveLeaf(window.__srpcActive,{focus:true});return 1;`).catch(() => {});
  }
  if (failed) process.exit(2);
  console.log(total ? `\n${total} texts below WCAG AA` : '\nall text passes WCAG AA in light and dark');
  process.exit(total ? 1 : 0);
})();
