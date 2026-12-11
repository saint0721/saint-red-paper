# Changelog

## 1.6.2 - 2026-12-11

- Community review: page breaks use `page-break-*` only, and the display-equation rule selects MathJax by its class instead of the `mjx-container` element. No change in rendering (visual check against 1.6.1: no differences).

## 1.6.1 - 2026-12-11

- ieee format: tables of four or more columns (marked by SRP Citations 1.9.1) run across both columns with their caption, as IEEE's table* does; table cells break only words that cannot fit, so numbers stay whole. Checked by exporting three long real notes in the ieee format.

## 1.6.0 - 2026-12-11

- Document formats for PDF, per note with `cssclasses`: `ieee` (the layout of an IEEE journal paper: two columns, Times 10pt, `I. INTRODUCTION` headings, `TABLE I` captions, page numbers top right) and `thesis` (a Korean thesis after Konkuk University's rules: Myeongjo 11pt at 190%, chapters 16pt centered, captions numbered per chapter). The theme's red accents and table rules stay. Screen layout is unchanged; captions show the format's numbering with SRP Citations 1.9.0.

## 1.5.1 - 2026-12-11

- The phone rules key on the window width (600px or less) instead of Obsidian's phone class, so a narrow desktop window gets them too.
- tools/visual-check.js `--phone`: compares reading view and Live Preview in a 400px window and lists anything wider than the screen that nothing scrolls; it now also prints how many elements each view measured.

## 1.5.0 - 2026-12-11

- Phones (checked at 400px in Obsidian's mobile emulation): wide tables keep whole words and scroll sideways instead of breaking words inside narrow columns; display equations stay in the column and scroll sideways, with an equation number kept clear of the formula; justified text is set left-aligned.
- Bases table views get the paper table look: the note font, no column lines, a heavy rule above the header and under the last row, light rules between rows.
- Live Preview code blocks keep the monospace font and line height (they took the note font before).
- The footnote's return arrow and the blue and aqua syntax colors in light-mode code blocks meet WCAG AA contrast.
- tools/contrast-check.js: lists any text below WCAG AA contrast in the light and dark schemes (all theme text passes); text styled by Code Styler is listed apart.

## 1.4.0 - 2026-12-11

- Serif Korean text (Style Settings > Academic, off by default): Korean text in a Myeongjo face installed on the computer (Noto Serif KR, Nanum Myeongjo, AppleMyungjo, or Batang), to match the Latin serif, in notes and PDF. Nothing is bundled.
- New README and Community screenshots: the current callouts and box marks, equation numbers, the dark scheme, and a PDF with page numbers.
- tools/visual-check.js: `--dark` checks reading view and Live Preview in the dark scheme; the tool names the vault, so another open vault is never touched.

## 1.3.3 - 2026-12-11

- PDF: a table longer than about a page (more than 30 rows, marked by SRP Citations 1.8.0) starts where it is and breaks with its header repeated, instead of moving to a new page and leaving most of the page before it blank. Shorter tables still move whole to the next page with their caption.

## 1.3.2 - 2026-12-11

- README: install SRP Citations from its plugin page, whose Install button opens it in Obsidian; the plugin features table covers equations, the reference check, and LaTeX. No change to the theme itself.

## 1.3.1 - 2026-12-11

- PDF: a table or figure that does not fit at the bottom of a page moves whole to the next page with its caption, instead of splitting (Keep blocks together in PDF, on by default). A table longer than a page still breaks, with its header repeated. Checked in Obsidian 1.15.1.
- Equation numbers from SRP Citations use the note font and ink.
- Style Settings descriptions are in English only.

## 1.3.0 - 2026-12-11

- Page numbers in PDF (Style Settings > PDF export, off by default): `page / pages` at the bottom of each page. It uses a named page, so the setting can switch it, which a plain `@page` rule cannot. The export dialog's margin must not be None.
- Equation label setting (Style Settings > Academic) for SRP Citations 1.4.0, which numbers labelled display equations and reads `@eq:name` as `Eq. (1)`.

## 1.2.2 - 2026-12-11

- Fixed callout colors on Obsidian 1.13 and later, where `--callout-color` holds a full color instead of a bare RGB triplet: callouts no longer lose their title band and icon color. The theme now draws every callout's colors itself, and its remaining `--callout-color` values are full colors (`rgb(...)`). Reported by @saberzero1 (#2).
- Default callouts (note, info, tip, warning, ...) take the paper frame: a faint wash, square corners, a thin grey rule, and a red icon with a short red rule under a body-colored title; warnings, dangers, and bugs add a red left rule. They print in color and are not split across PDF pages.
- Paper boxes get a mark per kind: box □, definition ■ (solid rule), hypothesis ◆, research question ?.
- `summary`, `abstract`, and `tldr` callouts read as a lead block (red left rule, small red title) when the paper-style abstract is off.
- The figure placeholder keeps its dashed rule in dark mode; edit-mode and property-link pencils take the red accent.
- Removed the unused `gen`, `commercial`, `baseline`, and `decision` callouts.

## 1.2.1 - 2026-12-03

- Fixed reference lines in Live Preview: numbers overlapped the text because Live Preview splits the number around its hidden escapes; the hanging indent now comes from an empty box at the start of the line.

## 1.2.0 - 2026-12-03

- No `!important` and no `:has` left in the theme, which clears the Community directory's lint warnings for both. Overrides of Obsidian's own rules now use a higher-specificity copy of the rule; captions, figure tables, the reference list, blank-line spacing in reading view, and empty lines in Live Preview use classes that SRP Citations 1.2.0 sets.
- The reference list layout (no bullets, hanging indent) now needs SRP Citations; the hanging indent is drawn with a negative margin on the opening number instead of `text-indent`.
- PDF page-break rules use `page-break-*`; explorer icons are colored SVGs instead of masks; the open file's red rule is a border; the unsupported `text-justify` is gone.
- The file explorer no longer darkens the folders on the path to the open file (it needed `:has`); the open file's icon stays dark.
- Table divider rows draw one rule across the row in reading view and PDF; in Live Preview the rule spans the first cell.
- A figure table with its caption below now sits directly on the caption, as intended.

## 1.1.0 - 2026-12-03

- Redesigned the sidebars: both stay on the paper with no cards, gradients, or shadows, and every list (files, search, tags, outline, bookmarks, backlinks) shares the file explorer's plain rows, soft hover tint, and red underline for the open item. The right sidebar's outline, backlink, tag, and graph panes lose their rounded gradient cards. Light and dark now share one set of rules.
- Removed the Agent Client styling and every gradient decoration.
- `theme.css` is now minified from the readable modules in `src/` (`tools/minify.py`), and unused rules and variables are gone: 141 KB to 80 KB, below the Community directory's size warning.
- Shorter Style Settings descriptions.

## 1.0.1 - 2026-12-03

- SRP Citations moved to its own repository, [saint0721/srp-citations](https://github.com/saint0721/srp-citations), for the Obsidian community plugin directory; `plugin/` was removed from this repository.
- Without SRP Citations, numbered boxes show a small grey hint on screen that their number needs the plugin (Style Settings > Academic > Hide the SRP Citations hint), and the Academic section explains which features need it.

## 1.0.0 - 2026-12-03

### Docs
- README rewritten around the theme's purpose (notes written by AI agents, read by people), with new light, dark, figure, and PDF captures and a ready-to-paste instruction block for agents.

### Repository
- `theme.css` is built from modules in `src/` with `./build.sh` (`--check` verifies); the old, unused `src/theme/` split was removed.

### Research writing
- Added paper boxes in the style of LaTeX `amsthm`: `> [!box]`, `> [!definition]`, `> [!hypothesis]`, and `> [!rq]` share one frame (faint wash, square corners, dashed grey rule, italic title led by a red square, red list markers) and are not split across PDF pages. The plain box is unnumbered; the others are numbered per kind, with their labels in Style Settings.
- Added a Booktabs table style (Tables), also available to one note with `cssclasses: [booktabs]`.
- PDF heading numbering skips headings that already carry their own number (`1.`, `2.1`, `II.`), so they no longer print twice (`1. 1. Introduction`). The reference list heading (References, Bibliography, or the Korean equivalents) stays unnumbered.
- Reference lines written one per line without bullets (`\[1\] …`) keep their hanging indent in reading view and PDF, one entry per line.
- PDF numbering counts only tables with a caption (`Table: …`), as with LaTeX `\caption`: an uncaptioned table, such as a note's opening overview table, no longer prints a bare `Table n`.
- Inline code prints in body ink and weight in PDF, Code Styler included.
- With Paper title in PDF, the note's date (`updated`, `date`, or `created` property) prints under its `# Title`.

### SRP Citations
- Box numbers in every view, `{#hyp:id}` (or `box:`, `def:`, `rq:`) on the title line, and `@hyp:id` references; a Korean particle glued to a reference stays plain text.
- Fixed reading view leaving citations, captions, boxes, and references unmarked in a block when the blank-line spacing step failed; each step now runs on its own.
- Kept a figure caption with the figure above it.
- Marks headings that already start with a number (`1.`, `2.1`, `II.`) so the theme's PDF numbering leaves them alone.
- Table numbers for `@tab:` references count only captioned tables, matching the PDF.
- PDF export: figure captions under image tables (`Figure: …`) and one-per-line reference entries now work in PDF too; export renders the whole note without section info, so both are matched by their text there.
- Marks the note's `# Title` with its date for the theme's PDF title.
- Splits reference lines written one per line into one paragraph per entry in reading view; with strict line breaks on they used to run together.

## 0.5.0 - 2026-11-26

### Research writing
- Added an Academic section in Style Settings: Korean line breaking between words (on by default), justified body text, smaller table text, paper-style footnotes, a paper-style abstract callout, a reference list layout (on by default), numbering of headings, tables, and figures in PDF with renamable Table/Figure labels, plain internal links in PDF, `---` as a PDF page break, and a centered paper title in PDF. Everything except Korean line breaking and the reference list is off by default.
- Added a Link color preset (Links and Tags): Theme red or Academic blue. Citation numbers such as `[14]` take the link color.
- Added a Table style option (Tables): Paper or IEEE. IEEE draws a top rule, a header rule, light row rules, and a bottom rule, and fits the table to its content. A single note can opt in with `cssclasses: [ieee-table]`.
- Added a PDF export section with "Keep blocks together in PDF" (on by default): headings never sit alone at the bottom of a page, short tables, figures, callouts, and code stay on one page, and long tables repeat their header.
- Added styling for table captions, figure captions, and cross-references (`.srp-table-caption`, `data-srp-caption`, `data-srp-number`, `.srp-xref`, `.srp-cite`).
- Added the companion plugin SRP Citations 0.3.0 in `plugin/srp-citations` and as the release asset `srp-citations.zip`: citation color in every view, click to jump and hover to preview a reference, table and figure captions, `@tab:`/`@fig:` cross-references, a command that renumbers citations by first appearance, and an estimated PDF page count in the status bar.

### Live Preview
- Live Preview now matches reading view more closely: H1 rule and H2 side bar, heading line height and letter spacing, table cell padding, list bullet color and indent, the reference list layout, and empty lines kept to paragraph-spacing height.

### Explorer and fixes
- Calmed the file explorer: rows sit plainly on the paper with no cards; hover shows a soft grey tint with a red name, and the open file a faint red tint with its red underline, all with 6px corners.
- Set file names to the folder ink at weight 450 against bold folders, tightened rows, and added a small gap between top-level folders.
- Turned the path from the root to the open file from red to dark ink, so red marks only the open file.
- Rendered Hangul in code and inline code in SUIT.
- Fixed table cells that contain text and a single line break: they were treated as empty rows and their lines overlapped. Only truly empty cells use the compact row spacing now.

## 0.4.0 - 2026-10-27

- Restyled the core file explorer after the Make.md Navigator: folder and file icons, chevrons inside each row, indented square white cards with guide lines, and tighter row spacing.
- Marked the open file with a thin red underline under its name and a faint red path from the root to it; sidebar tab buttons are square white cards to match.
- Replaced the pink gradient under the explorer toolbar with a plain grey rule.
- Set note text, editor, and headings to Times New Roman (scaled 108%) for Latin glyphs and Noto Serif KR for Hangul, with SUIT as the fallback; the interface stays in SUIT. Noto Serif KR must be installed locally.
- Rendered Latin text in H1–H6 headings and the inline title in Times New Roman Italic; Hangul stays upright.
- Quieted the properties block: red stays on the heading marker and key names; icons, row rules, and pill remove buttons are grey, and the key column is wider.
- Turned the Make.md context row under the title grey, with red on hover.
- Centered Mermaid diagrams in reading view, live preview, and PDF export.

## 0.3.1 - 2026-10-26

- Mermaid diagram labels keep Mermaid's own line height and spacing, so theme paragraph styling no longer clips node and edge labels.

## 0.3.0 - 2026-10-15

- Fenced code blocks in light mode now use a light gray surface (`#fafafa`) with near-black text; inline code keeps the red accent tone.
- INI code blocks highlight only the text inside `[ ]` with the theme red (`#a12822`) in reading view, live preview, and PDF export.
- Code Styler code blocks, gutters, and headers follow the same light surface when the plugin is installed.
- Paragraphs now use the full note width like lists, and the `Paragraph width` Style Settings option was removed.
- Markdown tables start from the center of the note.
- Exported PDFs keep the theme text color instead of Obsidian's print default.

## 0.2.9 - 2026-06-07

- Added the repository-local `assets/saint-red-paper-community.png` preview expected by the Obsidian Community page metadata.
- Removed remaining `!important` declarations from the theme CSS and split source files for community review compatibility.
- Cleaned the README file list so it only describes files currently included in this minimal theme package.

## 0.2.8 - 2026-06-06

- Refreshed the README for the new Obsidian Community directory flow and removed obsolete PR/submission wording.
- Restored the canonical uppercase `README.md` filename for GitHub and community directory compatibility.
- Addressed community theme review feedback around selector duplication, unsupported decoration properties, contrast, hex formatting, and optional integration selectors.
- Removed the temporary package/build-script files so the repository remains a minimal Obsidian theme package.

## 0.2.7 - 2026-05-29

- Refined Markdown and Dataview tables around a cleaner paper-like layout: no outer red box, a stronger red header rule, subtle body row rules, and less rounded framing.
- Added optional red table dividers for Markdown tables. Put `<hr>` in the first cell of a blank row to render a red divider across the table.
- Simplified inline code in light mode so backtick text uses the same red tone as table headers without a filled chip background or border.
- Simplified Properties multi-value pills for topics, tags, and aliases by removing the rounded capsule background and using normal text color for the values.
- Refined the optional `Agent Client` surface for research-oriented use, including stronger light-mode inline code accents, a cleaner empty-state treatment, a layered composer well, and a softer diagonal background glow behind the conversation area.

## 0.2.6 - 2026-03-15

- Replaced the README gallery with the final `main-light` and `main-dark` workspace captures so the public theme page shows only the two canonical desktop previews.
- Refined Dataview tables so light and dark mode share the same rounded surface treatment without stray gradient bands or mismatched header cells.
- Added a dedicated Markdown table styling layer with a cleaner paper-table presentation and a unified header row tone.
- Polished the optional `Agent Client` surface so the usage chip can sit back on the left edge without fighting the selector controls.

## 0.2.5 - 2026-03-15

- Added the actual dark main workspace capture to the README preview grid.
- Removed legacy preview assets that were no longer used by the repository.

## 0.2.4 - 2026-03-15

- Replaced the README previews with named actual desktop captures from the same real workspace instead of mixed mockup-style report shots.
- Simplified the README gallery to a hero plus light/dark workspace pair.
- Tightened the light-mode palette so it feels closer in weight and contrast to the dark presentation while keeping light as the primary identity.

## 0.2.3 - 2026-03-15

- Replaced the report-style preview assets with actual captures from a real experiment note so the README visuals lean on existing Obsidian content instead of staged mockup-like surfaces.
- Refreshed the dark preview with the same real note structure and kept the community submission screenshot as a smaller actual UI capture.

## 0.2.2 - 2026-03-15

- Added a true light-first but dark-capable pass so Saint Red Paper no longer relies on token-only dark compatibility.
- Restyled dark surfaces for markdown reading, Dataview tables, inline code, blockquotes, sidebars, and graph view with a restrained red-paper palette.
- Rebuilt the README previews around a sidebar-free technical report workspace for light mode and added a dedicated dark-mode preview image.
- Shrunk the community submission screenshot to a submission-friendly `512x288` size.

## 0.2.1 - 2026-03-15

- Rebuilt the main preview assets around a real Obsidian workspace layout with the left sidebar open, a live Dataview table in the note surface, a graph view in the upper-right dock, and `Agent Client` in the lower-right dock.
- Added a dedicated 16:9 community submission screenshot and documented the ready-to-paste community theme metadata.
- Retinted the graph view from neutral gray to a restrained red-paper palette and regenerated the preview screenshots with the updated graph panel.
- Added `versions.json` so future GitHub releases can be consumed through Obsidian's theme update flow.
- Refined the optional `Agent Client` control styling so the composer, selectors, usage chip, and send button sit closer to the Saint Red Paper visual language.
- Clarified in the README that plugin-specific support is styling-only and does not bundle plugin functionality.

## 0.2.0 - 2026-03-13

- Prepared the theme for GitHub distribution.
- Added repository documentation and a preview asset.
- Replaced placeholder preview renders with live Obsidian capture images for the README gallery.
- Promoted a live full-workspace capture to the main README hero image.
- Added default values for `Style Settings`-driven custom properties so the theme behaves predictably without the plugin.
- Kept the theme package minimal with `theme.css` and `manifest.json` as the runtime-critical files.

## 0.1.0 - 2026-03-13

- Initial packaged version of Saint Red Paper.
