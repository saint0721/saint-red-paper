const { Plugin, MarkdownView, MarkdownRenderer, Component, Notice, setTooltip } = require('obsidian');
const { ViewPlugin, Decoration, WidgetType } = require('@codemirror/view');
const { RangeSetBuilder } = require('@codemirror/state');

const CITE = /\[\d+(?:\s*[,–-]\s*\d+)*\]/g;
const REF_LINE = /^(\s*(?:[-*+]\s+|\d+\.\s+)?)(\\?\[)(\d+)(\\?\])(\s*)(.*)$/;
const REF_HEADING = /^#{1,6}\s+.*(references|bibliography|참고문헌|출처)/i;
const TABLE_CAPTION = /^(\s*(?:표|Table|Tab\.)\s*[:：]\s*)(.+?)\s*$/;
const FIG_CAPTION = /^(\s*(?:그림|Figure|Fig\.)\s*[:：]\s*)(.+?)\s*$/;
const ID_TAG = /\s*\{#((?:tab|fig|box|def|hyp|rq):[^}\s]+)\}/;
const CITE_ANY = /\\?\[\d+(?:\s*[,\u2013-]\s*\d+)*\\?\]/g;
const XREF = /@((?:tab|fig|box|def|hyp|rq):[\w\-.ㄱ-힝]+)/g;
// Theorem-like boxes (amsthm style): each kind is numbered on its own, and `{#box:id}` / `{#def:id}` / `{#hyp:id}` /
// `{#rq:id}` on the title line lets the text cite it with @box:id etc. (cleveref style).
const BOX_LINE = /^\s*>\s*\[!(box|definition|hypothesis|rq)\][+-]?\s*(.*)$/i;
const BOX_KIND = { box: 'box', definition: 'def', hypothesis: 'hyp', rq: 'rq' };
const BOX_LABEL = { box: ['--srp-box-label', 'Box'], def: ['--srp-definition-label', 'Definition'], hyp: ['--srp-hypothesis-label', 'Hypothesis'], rq: ['--srp-rq-label', 'Research Question'] };
const IMG_EMBED = /!\[\[([^\]|]+?\.(?:png|jpe?g|gif|svg|webp|avif|bmp))(?:\|([^\]]*))?\]\]/gi;

// ---------- shared: labels from the note text ----------

function cssLabel(name, fallback) {
  const v = getComputedStyle(document.body).getPropertyValue(name).trim().replace(/^["']|["']$/g, '');
  return v || fallback;
}
// Headings written with their own number ("1. 바탕", "2.1 제목", "II. 개요") skip the theme's PDF heading number.
function markNumberedHeadings(el) {
  const hs = el.matches && el.matches('h2, h3') ? [el] : Array.from(el.querySelectorAll('h2, h3'));
  for (const h of hs) if (/^\s*(\d+(\.\d+)*|[IVX]+|[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+)\.?\s/.test(h.textContent)) h.classList.add('srp-numbered-heading');
}

function numberingOn() { return document.body.classList.contains('srp-print-numbering'); }
function tableLabel() { return cssLabel('--srp-table-label', 'Table'); }
function figureLabel() { return cssLabel('--srp-figure-label', 'Figure'); }
function splitId(text) {
  const m = ID_TAG.exec(text || '');
  return m ? { text: text.replace(ID_TAG, '').trim(), id: m[1] } : { text: (text || '').trim(), id: null };
}
function isCaptionText(alt, src) {
  return alt && alt !== src && !/^\d+(x\d+)?$/.test(alt);
}

// Tables and image embeds in reading order, numbered the same way the theme's PDF counters do.
function collectLabels(text) {
  const lines = text.split('\n');
  const tables = [], figures = [], boxes = [], ids = new Map(), refLines = new Set();
  let refHeading = -1;
  lines.forEach((l, i) => { if (REF_HEADING.test(l)) refHeading = i; });
  if (refHeading >= 0) {
    for (let i = refHeading + 1; i < lines.length; i++) {
      if (/^#{1,6}\s/.test(lines[i])) break;
      if (REF_LINE.test(lines[i])) refLines.add(i);
    }
  }
  let inFence = false, inFront = lines[0] === '---', offset = 0, figTableEnd = -1, claimedCap = -1;
  const bare = (k) => (lines[k] || '').replace(/^(\s*>\s?)+/, '');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const lineStart = offset;
    offset += raw.length + 1;
    if (inFront) { if (i > 0 && raw === '---') inFront = false; continue; }
    if (/^\s*(```|~~~)/.test(raw)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const bm = BOX_LINE.exec(raw);
    if (bm) {
      const kind = BOX_KIND[bm[1].toLowerCase()];
      const { text: title, id } = splitId(bm[2]);
      const entry = { line: i, kind, number: boxes.filter((x) => x.kind === kind).length + 1, title, id };
      boxes.push(entry);
      if (id) ids.set(id, { kind, number: entry.number, title });
    }
    const line = raw.replace(/^(\s*>\s?)+/, '');
    const prev = i > 0 ? lines[i - 1].replace(/^(\s*>\s?)+/, '') : '';
    if (/^\s*\|/.test(line) && !/^\s*\|/.test(prev)) {
      let end = i;
      while (end + 1 < lines.length && /^\s*\|/.test(bare(end + 1))) end++;
      // A table that holds images is a figure laid out with a table (centered): its caption is `그림: …`
      // directly above or below it, styled like a table caption, and it is numbered with the figures.
      if (/!\[\[[^\]]+?\.(?:png|jpe?g|gif|svg|webp|avif|bmp)/i.test(lines.slice(i, end + 1).join('\n'))) {
        let cap = null;
        for (let j = i - 1; j >= 0 && j >= i - 2; j--) {
          const mm = FIG_CAPTION.exec(bare(j));
          if (mm && j !== claimedCap) { cap = { line: j, above: true, ...splitId(mm[2]) }; break; }
          if (mm) break; // that caption already belongs to the figure above
          if (bare(j).trim()) break;
        }
        if (!cap) for (let j = end + 1; j < lines.length && j <= end + 2; j++) {
          const mm = FIG_CAPTION.exec(bare(j));
          if (mm) { cap = { line: j, above: false, ...splitId(mm[2]) }; break; }
          if (bare(j).trim()) break;
        }
        const entry = { line: i, end, number: figures.length + 1, figTable: true, caption: cap ? cap.text : '', capInfo: cap, id: cap ? cap.id : null };
        figures.push(entry);
        if (cap && cap.id) ids.set(cap.id, { kind: 'fig', number: entry.number });
        figTableEnd = end;
        if (cap) claimedCap = cap.line;
        continue;
      }
      let cap = null;
      for (let j = i - 1; j >= 0 && j >= i - 2; j--) {
        const t = lines[j].replace(/^(\s*>\s?)+/, '');
        const m = TABLE_CAPTION.exec(t);
        if (m) { cap = { line: j, ...splitId(m[2]) }; break; }
        if (t.trim()) break;
      }
      // only a table with a caption is numbered (as with LaTeX \caption); the theme counts the same ones
      if (!cap) continue;
      const entry = { line: i, number: tables.length + 1, caption: cap };
      tables.push(entry);
      if (cap && cap.id) ids.set(cap.id, { kind: 'tab', number: entry.number });
    }
    if (i <= figTableEnd) continue;
    IMG_EMBED.lastIndex = 0;
    let m;
    while ((m = IMG_EMBED.exec(line))) {
      const src = m[1].split('/').pop();
      const alt = (m[2] || '').trim();
      const cap = isCaptionText(alt, src) ? splitId(alt) : { text: '', id: null };
      const entry = { from: lineStart + (raw.length - line.length) + m.index, number: figures.length + 1, caption: cap.text, id: cap.id };
      figures.push(entry);
      if (cap.id) ids.set(cap.id, { kind: 'fig', number: entry.number });
    }
  }
  return { tables, figures, boxes, ids, refLines };
}
// `@hyp:main은`: ids may hold Hangul, so a particle glued to the reference is read as part of it.
// Take the longest known id that the match starts with and leave the rest as plain text.
function resolveXref(raw, labels) {
  for (let n = raw.length; n > 0; n--) {
    const txt = xrefText(raw.slice(0, n), labels);
    if (txt) return { txt, len: n + 1 };  // + 1 for the '@'
  }
  return { txt: null, len: raw.length + 1 };
}
function xrefText(id, labels) {
  const hit = labels.ids.get(id);
  if (!hit) return null;
  if (hit.kind === 'tab') return `${tableLabel()} ${hit.number}`;
  if (hit.kind === 'fig') return `${figureLabel()} ${hit.number}`;
  if (hit.kind === 'box') return `「${hit.title}」`;  // plain boxes are unnumbered: cite them by title
  const [v, d] = BOX_LABEL[hit.kind] || BOX_LABEL.box;
  return `${cssLabel(v, d)} ${hit.number}`;
}

// ---------- Live Preview decorations ----------

// Reading view spaces every block the same. Record how many blank lines the source has above each block
// (data-srp-gap), so the theme can keep the spacing typed in the source: no blank line = tight, one = one line.
let gapCache = { text: null, lines: [] };
// Reading view: with strict line breaks a run of reference lines (`\[1\] …` one per line) renders as one paragraph.
// Split it into one paragraph per entry so each starts on its own line with the hanging indent.
function splitReferenceLines(el, ctx, labels) {
  const info = ctx.getSectionInfo ? ctx.getSectionInfo(el) : null;
  if (info ? !labels.refLines.has(info.lineStart) : !labels.refLines.size) return;
  // PDF export renders the whole note at once without section info: there, only a paragraph whose every line starts with [n] is split
  const isRefPara = (p) => info || p.textContent.split('\n').every((t) => /^\s*\[\d+\]/.test(t));
  for (const p of el.querySelectorAll('p')) {
    if (p.closest('li, td, blockquote') || !p.textContent.includes('\n') || !isRefPara(p)) continue;
    const parts = [document.createElement('p')];
    for (const node of [...p.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.includes('\n')) { parts[parts.length - 1].appendChild(node); continue; }
      node.textContent.split('\n').forEach((t, k) => {
        if (k > 0) parts.push(document.createElement('p'));
        if (t) parts[parts.length - 1].appendChild(document.createTextNode(t));
      });
    }
    for (const q of parts) { while (q.lastChild && q.lastChild.nodeName === 'BR') q.lastChild.remove(); q.className = 'srp-ref-entry'; }
    p.replaceWith(...parts.filter((q) => q.textContent.trim()));
  }
  if (info && !el.querySelector('p.srp-ref-entry')) for (const p of el.querySelectorAll(':scope > p')) p.classList.add('srp-ref-entry');
}

function markSourceGap(el, ctx) {
  const info = ctx.getSectionInfo ? ctx.getSectionInfo(el) : null;
  if (!info || info.lineStart === 0) return;
  if (gapCache.text !== info.text) gapCache = { text: info.text, lines: info.text.split('\n') };
  const lines = gapCache.lines;
  if (/^\s*#{1,6}\s/.test(lines[info.lineStart] || '')) return;  // headings keep the theme's own spacing
  let k = info.lineStart - 1, n = 0;
  if (k >= lines.length) return;  // section info from another text than the cached one (e.g. a block inside a callout)
  while (k >= 0 && !(lines[k] || '').trim()) { n++; k--; }
  if (k < 0 || /^\s*#{1,6}\s/.test(lines[k]) || lines[k].trim() === '---') return;  // first block, or right after a heading or the frontmatter
  el.setAttribute('data-srp-gap', String(Math.min(n, 3)));
}

class TextWidget extends WidgetType {
  constructor(text, cls) { super(); this.text = text; this.cls = cls; }
  eq(o) { return o.text === this.text && o.cls === this.cls; }
  toDOM() { const s = document.createElement('span'); s.className = this.cls; s.textContent = this.text; return s; }
}

function livePreviewExtension(plugin) {
  return ViewPlugin.fromClass(class {
    constructor(view) { this.labels = collectLabels(view.state.doc.toString()); this.decorations = this.build(view); this.syncFigures(view); }
    update(u) {
      if (u.docChanged) this.labels = collectLabels(u.state.doc.toString());
      if (u.docChanged || u.viewportChanged || u.selectionSet) this.decorations = this.build(u.view);
      requestAnimationFrame(() => this.syncFigures(u.view));
    }
    build(view) {
      const b = new RangeSetBuilder();
      const doc = view.state.doc;
      const live = view.dom.closest('.is-live-preview');
      if (!live) return b.finish();
      const sel = view.state.selection.main;
      const touches = (from, to) => sel.from <= to && sel.to >= from;
      const capLines = new Map();
      const gapLines = new Set();  // blank lines between a caption and its table: collapsed so the caption sits on the table
      for (const t of this.labels.tables) if (t.caption) { capLines.set(t.caption.line, { number: t.number, re: TABLE_CAPTION, label: tableLabel, cls: 'srp-table-caption-line' }); for (let k = t.caption.line + 1; k < t.line; k++) gapLines.add(k); }
      for (const f of this.labels.figures) if (f.figTable && f.capInfo) {
        const c = f.capInfo;
        capLines.set(c.line, { number: f.number, re: FIG_CAPTION, label: figureLabel, cls: 'srp-table-caption-line srp-figure-caption-line' });
        if (c.above) for (let k = c.line + 1; k < f.line; k++) gapLines.add(k);
        else for (let k = f.end + 1; k < c.line; k++) gapLines.add(k);
      }
      for (const { from, to } of view.visibleRanges) {
        let pos = from;
        while (pos <= to) {
          const line = doc.lineAt(pos);
          const ranges = [];
          const t = capLines.get(line.number - 1);
          if (t && !touches(line.from, line.to)) {
            const m = t.re.exec(line.text.replace(/^(\s*>\s?)+/, ''));
            const quote = line.text.length - line.text.replace(/^(\s*>\s?)+/, '').length;
            if (m) {
              ranges.push([line.from, line.from, Decoration.line({ class: t.cls })]);
              const prefix = numberingOn() ? `${t.label()} ${t.number}. ` : '';
              ranges.push([line.from + quote, line.from + quote + m[1].length, Decoration.replace({ widget: new TextWidget(prefix, 'srp-caption-label') })]);
              const idm = ID_TAG.exec(line.text);
              if (idm) ranges.push([line.from + idm.index, line.from + idm.index + idm[0].length, Decoration.replace({})]);
            }
          }
          if (gapLines.has(line.number - 1) && !touches(line.from, line.to)) ranges.push([line.from, line.from, Decoration.line({ class: 'srp-caption-gap' })]);
          if (this.labels.refLines.has(line.number - 1)) ranges.push([line.from, line.from, Decoration.line({ class: 'srp-ref-line' })]);
          CITE_ANY.lastIndex = 0;
          let c;
          while ((c = CITE_ANY.exec(line.text))) {
            if (c[0].startsWith('\\')) ranges.push([line.from + c.index, line.from + c.index + c[0].length, Decoration.mark({ class: 'srp-cite' })]);
          }
          XREF.lastIndex = 0;
          let x;
          while ((x = XREF.exec(line.text))) {
            const { txt, len } = resolveXref(x[1], this.labels);
            const a = line.from + x.index, z = a + len;
            if (txt && !touches(a, z)) ranges.push([a, z, Decoration.replace({ widget: new TextWidget(txt, 'srp-xref') })]);
          }
          ranges.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
          for (const [a, z, d] of ranges) b.add(a, z, d);
          pos = line.to + 1;
        }
      }
      return b.finish();
    }
    syncFigures(view) {
      for (const embed of view.dom.querySelectorAll('.internal-embed')) {
        const src = (embed.getAttribute('src') || '').split('/').pop();
        const alt = (embed.getAttribute('alt') || '').trim();
        if (!isCaptionText(alt, src) || !/\.(png|jpe?g|gif|svg|webp|avif|bmp)$/i.test(src)) continue;
        embed.setAttribute('data-srp-caption', splitId(alt).text);
        let pos = -1;
        try { pos = view.posAtDOM(embed); } catch (e) {}
        const fig = this.labels.figures.find((f) => Math.abs(f.from - pos) <= 2);
        if (fig) embed.setAttribute('data-srp-number', String(fig.number));
      }
    }
  }, { decorations: (v) => v.decorations });
}

// ---------- plugin ----------

module.exports = class SrpCitations extends Plugin {
  async onload() {
    this.refCache = new Map();
    this.labelCache = new Map();

    this.registerMarkdownPostProcessor(async (el, ctx) => {
      // each step on its own: one failing step must not leave the block's citations and captions unmarked
      const step = (name, fn) => { try { return fn(); } catch (e) { console.error('srp-citations: ' + name, e); } };
      step('gap', () => markSourceGap(el, ctx));
      const file = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
      let labels = { tables: [], figures: [], boxes: [], ids: new Map(), refLines: new Set() };
      if (file && file.extension === 'md') { try { labels = await this.labels(file); } catch (e) { console.error('srp-citations: labels', e); } }
      step('reference lines', () => splitReferenceLines(el, ctx, labels));
      step('citations', () => this.wrapCitations(el));
      step('table captions', () => this.markTableCaptions(el, ctx, labels));
      step('figure captions', () => this.markFigureCaptions(el, labels));
      step('boxes', () => this.markBoxes(el, ctx, labels));
      step('xrefs', () => this.wrapXrefs(el, labels));
      step('numbered headings', () => markNumberedHeadings(el));
      step('title date', () => this.markTitleDate(el, ctx, file));
    });
    this.registerEditorExtension(livePreviewExtension(this));

    this.registerDomEvent(document, 'click', (evt) => this.onCiteClick(evt));
    this.registerDomEvent(document, 'mouseover', (evt) => this.onCiteHover(evt));

    this.addCommand({
      id: 'renumber-citations',
      name: 'Renumber citations by first appearance',
      editorCallback: (editor, view) => this.renumber(view.file),
    });

    this.pageItem = this.addStatusBarItem();
    this.pageItem.addClass('srp-page-estimate');
    this.pageItem.onClickEvent(() => this.updatePages(true));
    this.addCommand({ id: 'estimate-pdf-pages', name: 'Estimate PDF pages', callback: () => this.updatePages(true) });
    this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.schedulePages(300)));
    this.registerEvent(this.app.vault.on('modify', (f) => {
      const v = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (v && v.file === f) this.schedulePages(4000);
    }));
    this.app.workspace.onLayoutReady(() => this.schedulePages(1000));
  }

  // The note's `# Title` (its first heading) carries the date from the properties (updated, else date, else created);
  // the theme prints it under the paper title in PDF.
  markTitleDate(el, ctx, file) {
    const h1 = el.querySelector('h1');
    if (!h1 || !file) return;
    const cache = this.app.metadataCache.getFileCache(file);
    const first = cache && cache.headings && cache.headings[0];
    // PDF export renders without section info, so the heading is matched by its text
    if (!first || first.level !== 1 || (h1.getAttribute('data-heading') || h1.textContent.trim()) !== first.heading) return;
    const fm = ctx.frontmatter || (cache && cache.frontmatter) || {};
    const raw = fm.updated || fm.date || fm.created;
    if (!raw) return;
    const date = String(Array.isArray(raw) ? raw[0] : raw).slice(0, 10);
    h1.setAttribute('data-srp-date', date);
  }

  async labels(file) {
    const c = this.labelCache.get(file.path);
    if (c && c.mtime === file.stat.mtime) return c.labels;
    const labels = collectLabels(await this.app.vault.cachedRead(file));
    this.labelCache.set(file.path, { mtime: file.stat.mtime, labels });
    return labels;
  }

  // ----- reading view / PDF -----

  wrapText(el, regex, make) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (!n.parentElement || n.parentElement.closest('code, pre, a, .srp-cite, .srp-xref, .math')) return NodeFilter.FILTER_REJECT;
        regex.lastIndex = 0;
        return regex.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.nodeValue, frag = document.createDocumentFragment();
      let last = 0, m;
      regex.lastIndex = 0;
      while ((m = regex.exec(text))) {
        if (m.index > last) frag.append(text.slice(last, m.index));
        frag.append(make(m));
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.append(text.slice(last));
      node.replaceWith(frag);
    }
  }

  wrapCitations(el) {
    this.wrapText(el, CITE, (m) => { const s = document.createElement('span'); s.className = 'srp-cite'; s.textContent = m[0]; return s; });
  }

  wrapXrefs(el, labels) {
    this.wrapText(el, XREF, (m) => {
      const { txt, len } = resolveXref(m[1], labels);
      const s = document.createElement('span');
      s.className = txt ? 'srp-xref' : 'srp-xref is-unresolved';
      s.textContent = txt || m[0];
      if (!txt || len === m[0].length) return s;
      const f = document.createDocumentFragment();
      f.append(s, m[0].slice(len));
      return f;
    });
  }

  markTableCaptions(el, ctx, labels) {
    const info = ctx.getSectionInfo ? ctx.getSectionInfo(el) : null;
    for (const p of el.querySelectorAll('p')) {
      if (p.children.length) continue;
      const m = TABLE_CAPTION.exec(p.textContent);
      const fm = m ? null : FIG_CAPTION.exec(p.textContent);
      if (!m && !fm) continue;
      if (fm) {
        // only a `그림:` line that belongs to an image table; elsewhere it stays ordinary text
        // without section info (PDF export) the caption is matched by its text
        const capText = splitId(fm[2]).text;
        const f = info ? labels.figures.find((x) => x.figTable && x.capInfo && x.capInfo.line >= info.lineStart && x.capInfo.line <= info.lineEnd)
          : labels.figures.find((x) => x.figTable && x.capInfo && x.caption === capText);
        if (!f) continue;
        p.classList.add('srp-figure-caption', f.capInfo.above ? 'is-above' : 'is-below');
        p.textContent = f.caption;
        p.setAttribute('data-srp-number', String(f.number));
        continue;
      }
      const { text } = splitId(m[2]);
      p.classList.add('srp-table-caption');
      p.textContent = text;
      if (info) {
        const t = labels.tables.find((x) => x.caption && x.caption.line >= info.lineStart && x.caption.line <= info.lineEnd);
        if (t) p.setAttribute('data-srp-number', String(t.number));
      }
    }
  }

  // `> [!box] Title` callouts get a number in reading order (Box 1, Box 2 …), shown by the theme before the title
  markBoxes(el, ctx, labels) {
    const SEL = '.callout:is([data-callout="box"], [data-callout="definition"], [data-callout="hypothesis"], [data-callout="rq"])';
    const callouts = el.matches && el.matches(SEL) ? [el] : Array.from(el.querySelectorAll(SEL));
    if (!callouts.length || !labels.boxes) return;
    const info = ctx.getSectionInfo ? ctx.getSectionInfo(el) : null;
    const used = new Set();
    for (const c of callouts) {
      const kind = BOX_KIND[c.getAttribute('data-callout')];
      const inner = c.querySelector('.callout-title-inner');
      const { text: title } = splitId(inner ? inner.textContent : '');
      const pool = labels.boxes.filter((x) => x.kind === kind && !used.has(x));
      let b = info ? pool.find((x) => x.line >= info.lineStart && x.line <= info.lineEnd) : null;
      if (!b) b = pool.find((x) => x.title === title) || labels.boxes.find((x) => x.kind === kind && x.title === title);
      if (inner && inner.textContent !== title) inner.textContent = title;
      if (!b) continue;
      used.add(b);
      c.setAttribute('data-srp-number', String(b.number));
      if (inner) inner.setAttribute('data-srp-number', String(b.number));
    }
  }

  markFigureCaptions(el, labels) {
    for (const embed of el.querySelectorAll('.internal-embed')) {
      const alt = (embed.getAttribute('alt') || '').trim();
      const src = (embed.getAttribute('src') || '').split('/').pop();
      if (!isCaptionText(alt, src) || !/\.(png|jpe?g|gif|svg|webp|avif|bmp)$/i.test(src)) continue;
      const { text, id } = splitId(alt);
      embed.setAttribute('data-srp-caption', text);
      const fig = labels.figures.find((f) => (id && f.id === id) || (!id && f.caption === text));
      if (fig) embed.setAttribute('data-srp-number', String(fig.number));
    }
  }

  // ----- citations: jump and preview -----

  citationNumber(target) {
    if (!(target instanceof HTMLElement)) return null;
    const el = target.closest('.srp-cite, .cm-hmd-barelink');
    if (!el) return null;
    let text = el.textContent;
    if (!/\d/.test(text)) { const n = el.nextElementSibling; text = n ? n.textContent : ''; }
    const m = /(\d+)/.exec(text);
    return m ? Number(m[1]) : null;
  }

  async references(file) {
    const c = this.refCache.get(file.path);
    if (c && c.mtime === file.stat.mtime) return c.refs;
    const lines = (await this.app.vault.cachedRead(file)).split('\n');
    const refs = new Map();
    lines.forEach((line, i) => {
      const m = REF_LINE.exec(line);
      if (m) refs.set(Number(m[3]), { line: i, text: m[6].replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, '$2').trim() });
    });
    this.refCache.set(file.path, { mtime: file.stat.mtime, refs });
    return refs;
  }

  async onCiteClick(evt) {
    const num = this.citationNumber(evt.target);
    if (num == null) return;
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view || !view.file) return;
    const ref = (await this.references(view.file)).get(num);
    if (!ref) return;
    if (view.getMode() === 'preview') view.previewMode.applyScroll(ref.line);
    else { const pos = { line: ref.line, ch: 0 }; view.editor.setCursor(pos); view.editor.scrollIntoView({ from: pos, to: pos }, true); }
  }

  async onCiteHover(evt) {
    const target = evt.target instanceof HTMLElement ? evt.target : null;
    const num = this.citationNumber(target);
    if (num == null) return;
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view || !view.file) return;
    const ref = (await this.references(view.file)).get(num);
    if (!ref) return;
    const text = `[${num}] ${ref.text}`;
    if (typeof setTooltip === 'function') setTooltip(target, text, { placement: 'top' });
    else target.setAttribute('aria-label', text);
  }

  // ----- renumber citations by first appearance -----

  async renumber(file) {
    if (!file) return;
    let report = '';
    await this.app.vault.process(file, (text) => {
      const lines = text.split('\n');
      let headingAt = -1;
      lines.forEach((l, i) => { if (REF_HEADING.test(l)) headingAt = i; });
      const isRef = (i) => (headingAt < 0 || i > headingAt) && REF_LINE.test(lines[i]);
      const refIdx = [];
      lines.forEach((_, i) => { if (isRef(i)) refIdx.push(i); });
      if (!refIdx.length) { report = 'No numbered reference list found.'; return text; }
      const known = new Set(refIdx.map((i) => Number(REF_LINE.exec(lines[i])[3])));

      const expand = (inner) => {
        const out = [];
        for (const part of inner.split(',')) {
          const r = part.trim().split(/\s*[–-]\s*/).map(Number);
          if (r.length === 2 && r[0] <= r[1]) for (let k = r[0]; k <= r[1]; k++) out.push(k);
          else out.push(r[0]);
        }
        return out;
      };
      const map = new Map();
      let next = 1, inFence = false;
      const bodyLine = (i) => !isRef(i);
      lines.forEach((l, i) => {
        if (/^\s*(```|~~~)/.test(l)) { inFence = !inFence; return; }
        if (inFence || !bodyLine(i)) return;
        CITE.lastIndex = 0;
        let m;
        while ((m = CITE.exec(l))) for (const n of expand(m[0].slice(1, -1))) if (known.has(n) && !map.has(n)) map.set(n, next++);
      });
      const unused = [...known].filter((n) => !map.has(n)).sort((a, b) => a - b);
      for (const n of unused) map.set(n, next++);

      const compress = (nums) => {
        nums = [...new Set(nums)].sort((a, b) => a - b);
        const parts = [];
        for (let k = 0; k < nums.length; k++) {
          let e = k;
          while (e + 1 < nums.length && nums[e + 1] === nums[e] + 1) e++;
          parts.push(e - k >= 2 ? `${nums[k]}–${nums[e]}` : nums.slice(k, e + 1).join(', '));
          k = e;
        }
        return parts.join(', ');
      };
      let changed = 0;
      inFence = false;
      const out = lines.map((l, i) => {
        if (/^\s*(```|~~~)/.test(l)) { inFence = !inFence; return l; }
        if (inFence || !bodyLine(i)) return l;
        return l.replace(CITE, (c) => {
          const nums = expand(c.slice(1, -1));
          if (!nums.every((n) => known.has(n))) return c;
          const r = `[${compress(nums.map((n) => map.get(n)))}]`;
          if (r !== c) changed++;
          return r;
        });
      });
      const entries = refIdx.map((i) => {
        const m = REF_LINE.exec(lines[i]);
        return { n: map.get(Number(m[3])), line: `${m[1]}${m[2]}${map.get(Number(m[3]))}${m[4]}${m[5]}${m[6]}` };
      }).sort((a, b) => a.n - b.n);
      refIdx.forEach((i, k) => { out[i] = entries[k].line; });
      report = `Renumbered ${map.size} references (${changed} citations changed${unused.length ? `, ${unused.length} uncited kept at the end` : ''}).`;
      return out.join('\n');
    });
    new Notice(report);
  }

  // ----- PDF page estimate -----

  printSetup() {
    const mm = 96 / 25.4;
    let page = { w: 210, h: 297 }, margin = [15, 15, 15, 15], font = null;
    const sizes = { A3: [297, 420], A4: [210, 297], A5: [148, 210], Letter: [215.9, 279.4], Legal: [215.9, 355.6] };
    const conf = this.app.vault.getConfig && this.app.vault.getConfig('pdfExportSettings');
    if (conf && sizes[conf.pageSize]) page = { w: sizes[conf.pageSize][0], h: sizes[conf.pageSize][1] };
    if (conf && conf.landscape) page = { w: page.h, h: page.w };
    const scale = conf && conf.downscalePercent ? conf.downscalePercent / 100 : 1;
    const toMm = (v) => { const m = /([\d.]+)\s*(mm|cm|in|px|pt)/.exec(v); if (!m) return null; const n = parseFloat(m[1]); return { mm: n, cm: n * 10, in: n * 25.4, px: n / mm, pt: n * 25.4 / 72 }[m[2]]; };
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch (e) { continue; }
      for (const r of rules) {
        if (!(r instanceof CSSMediaRule) || !/print/.test(r.conditionText || r.media.mediaText)) continue;
        for (const inner of r.cssRules) {
          if (inner instanceof CSSPageRule) {
            const size = inner.style.getPropertyValue('size').trim();
            if (sizes[size]) page = { w: sizes[size][0], h: sizes[size][1] };
            const mg = inner.style.getPropertyValue('margin').trim().split(/\s+/).map(toMm).filter((x) => x != null);
            if (mg.length) margin = [mg[0], mg[1] ?? mg[0], mg[2] ?? mg[0], mg[3] ?? mg[1] ?? mg[0]];
          } else if (inner instanceof CSSStyleRule && inner.selectorText === '.markdown-preview-view' && inner.style.fontSize) {
            font = inner.style.fontSize;
          }
        }
      }
    }
    // Export "downscale" shrinks the content, so more of it fits: lay out wider and taller by 1/scale.
    return { width: (page.w - margin[1] - margin[3]) * mm / scale, height: (page.h - margin[0] - margin[2]) * mm / scale, font };
  }

  schedulePages(ms) { clearTimeout(this.pageTimer); this.pageTimer = setTimeout(() => this.updatePages(false), ms); }

  async updatePages(force) {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view || !view.file) { this.pageItem.setText(''); return; }
    const file = view.file;
    let text = await this.app.vault.cachedRead(file);
    text = text.replace(/^---\n[\s\S]*?\n---\n?/, '');
    const lines = text.split('\n');
    const cut = lines.findIndex((l) => REF_HEADING.test(l));
    const body = cut >= 0 ? lines.slice(0, cut).join('\n') : text;
    const setup = this.printSetup();
    const host = document.body.createDiv({ cls: 'srp-page-measure' });
    host.setAttr('style', `position:fixed;left:-20000px;top:0;width:${setup.width}px;visibility:hidden;pointer-events:none;`);
    const el = host.createDiv({ cls: 'markdown-preview-view markdown-rendered' });
    el.setAttr('style', `width:${setup.width}px;padding:0;margin:0;max-width:none;${setup.font ? `font-size:${setup.font};` : ''}`);
    const comp = new Component();
    comp.load();
    try {
      await MarkdownRenderer.render(this.app, body, el, file.path, comp);
      await new Promise((r) => setTimeout(r, 400));
      const pages = el.scrollHeight / setup.height;
      this.pageItem.setText(`PDF ≈ ${pages.toFixed(1)}p`);
      setTooltip(this.pageItem, cut >= 0 ? 'Estimated PDF pages, references excluded. Click to recount.' : 'Estimated PDF pages. Click to recount.', { placement: 'top' });
    } finally {
      comp.unload();
      host.remove();
    }
  }
};
