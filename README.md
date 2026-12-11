# Saint Red Paper

<div align="center">

**A paper-like Obsidian theme for notes that AI agents write and people read.**

<a href="https://community.obsidian.md/themes/saint-red-paper">Obsidian Community Theme</a> · <a href="https://github.com/saint0721/saint-red-paper/stargazers">Star on GitHub</a> · <a href="https://github.com/saint0721/saint-red-paper/issues">Issues</a>

[![Obsidian Community Theme](https://img.shields.io/badge/Obsidian%20Community-Live-4caf50)](https://community.obsidian.md/themes/saint-red-paper)
[![GitHub stars](https://img.shields.io/github/stars/saint0721/saint-red-paper?style=social)](https://github.com/saint0721/saint-red-paper/stargazers)

</div>

![A research note in Saint Red Paper: title, overview table, abstract, a section with citations, and a numbered definition box](assets/main-light.png)

## Written by AI, read by people

More and more of our notes are drafted by AI agents: experiment logs, literature notes, plans, reports. Agents write fast and write a lot. The bottleneck is the person who has to read it, check it, and decide.

Saint Red Paper is built for that reader. Every choice in the theme asks one question: **how quickly can a person see what this note claims, what supports it, and what is still open?**

- **A quiet page.** White paper, one red accent, serif text set for long reading. Nothing on the page competes with the content.
- **Structure you can see at a glance.** Section rules, centered tables with captions, and numbered boxes for hypotheses, definitions, and research questions, so the shape of an argument shows before you read a sentence.
- **Claims you can trace.** Citation numbers jump to the reference and preview it on hover. `@tab:`, `@fig:`, and `@hyp:` references always show the current number.
- **A PDF that reads like a paper.** Numbered sections, tables, and figures, a centered title with the note's date, and blocks that do not break across pages, straight from Obsidian's own Export to PDF.
- **Plain Markdown underneath.** Everything is written in conventions an agent can follow from a few lines of instructions (see [Instructions for your agent](#instructions-for-your-agent)), and the note stays readable in any editor.

| Dark mode | Figures, captions, and boxes |
| :---: | :---: |
| ![The same note in the dark scheme](assets/main-dark.png) | ![A numbered equation with Eq. (1) and Definition 1 as cross-references, then a captioned table](assets/figures-light.png) |

### PDF export

![Two PDF pages exported from Obsidian: centered title with date, numbered sections, numbered boxes, a numbered equation, captioned table and figure, and page numbers](assets/pdf-export.png)

## Quick install

Requires Obsidian `1.1.9` or later.

1. Open `Settings -> Appearance -> Themes -> Manage`.
2. Search for `Saint Red Paper`, then install and select it.
3. Recommended: install the companion plugin **SRP Citations** from its [plugin page](https://community.obsidian.md/plugins/srp-citations) (the page's Install button opens it in Obsidian) for citations, numbered captions, boxes and equations, and cross-references. [What it adds](#companion-plugin-srp-citations).

<details>
<summary>Manual install and git clone</summary>

Copy this folder into your vault's `.obsidian/themes/Saint Red Paper/` directory, then select the theme in `Settings -> Appearance -> Themes`. Or clone it:

```bash
git clone https://github.com/saint0721/saint-red-paper.git "Saint Red Paper"
```

Then move or symlink the folder into `.obsidian/themes/Saint Red Paper/`.

</details>

## Instructions for your agent

The theme reads plain Markdown, so an agent only needs to know the conventions. Paste this into your agent's instructions (`AGENTS.md`, `CLAUDE.md`, a system prompt) and adjust it to taste:

```md
## Writing notes for Saint Red Paper
- Open with an overview table (purpose, scope, status), then numbered sections.
- Cite as [n] in the text, numbered by first appearance; end with `---` and `## References`,
  one entry per line written `\[n\] Author, title, venue, year.`
- Give every table that matters a caption on the line above it, then a blank line:
  `Table: Short title {#tab:name}`. Refer to it as @tab:name. Tables without a caption stay unnumbered.
- Figures: an image in a one-cell centered table (`| ![[fig.png\|640]] |` then `| :---: |`),
  then `Figure: Caption {#fig:name}` below it. Refer to it as @fig:name.
- Put hypotheses, definitions, and research questions in boxes:
  `> [!hypothesis] Title {#hyp:name}`, `> [!definition]`, `> [!rq]`; a plain `> [!box]` for premises and limits.
  Write the rejection condition inside the hypothesis box.
- Do not hand-number tables, figures, or boxes; the theme numbers them.
```

## Research writing

Turn the paper options on in `Settings -> Style Settings -> Saint Red Paper`. All of them are optional, and the defaults keep the theme's usual look.

### Options in Style Settings

| Section | Option | What it does | Default |
| --- | --- | --- | --- |
| Links and Tags | Link color preset | `Theme red` or `Academic blue` for links and citation numbers | Theme red |
| Tables | Table style | `Paper`, `IEEE` (rules above and below the header and after the last row, width fits the content), or `Booktabs` (heavy top and bottom rules, a light rule under the header, no rules between rows). One note can opt in with `cssclasses: [booktabs]` | Paper |
| PDF export | Keep blocks together in PDF | Headings never sit alone at the bottom of a page; short tables, figures, callouts, and code stay on one page; long tables repeat their header | On |
| Academic | Serif Korean text | Korean text in a Myeongjo (serif) face installed on your computer (Noto Serif KR, Nanum Myeongjo, AppleMyungjo, or Batang), to match the Latin serif | Off |
| Academic | Break Korean lines between words | Korean text wraps between words, so a word is never split across lines | On |
| Academic | Justify body text | Paragraphs and list items align to both edges | Off |
| Academic | Smaller table text | Table text one step smaller than body text | Off |
| Academic | Paper-style footnotes | Small superscript marks; the footnote list sits under a short rule in smaller text | Off |
| Academic | Paper-style abstract callout | `> [!abstract]` becomes an indented block with a centered Abstract heading | Off |
| Academic | Reference list layout | With SRP Citations, the reference list under a heading named References or Bibliography (or its Korean equivalent) drops its bullets and uses a hanging indent | On |
| Academic | Number headings, tables, and figures in PDF | H2 becomes `1.`, H3 `1.1`; captioned tables get `Table n` and images `Figure n` | Off |
| Academic | Table label / Figure label | Words used in those labels, for example `Tab.` and `Fig.` | Table / Figure |
| Academic | Box / Definition / Hypothesis / Research question label | Words before a box number, for example `H` or `RQ` | Box / Definition / Hypothesis / Research Question |
| Academic | Plain internal links in PDF | Links to other notes print as plain text, since they do not open outside the vault | Off |
| Academic | Horizontal rule starts a new PDF page | A `---` line becomes a page break in PDF | Off |
| Academic | Paper title in PDF | A leading `# Title` prints centered and larger, with the note's date (`updated`, `date`, or `created` property) under it | Off |

With SRP Citations, headings that already carry a number, such as `## 1. Introduction`, keep only their own number in the PDF; without it, leave heading numbering off for such notes.

### Citations, captions, and cross-references

```md
Recent models fail outside their training distribution [3], and planners exploit model errors [1, 2].

Table: Mismatch between human and AI time scales {#tab:layers}

| Layer | Human | AI |
| --- | --- | --- |
| Control | tens of ms | a few Hz |

| ![[setup.png\|640]] |
| :---: |

Figure: Test cell layout {#fig:cell}

As @tab:layers and @fig:cell show, ...

---

## References
\[1\] Author, Title, Venue, Year.
\[2\] Author, Title, Venue, Year.
\[3\] Author, Title, Venue, Year.
```

| You write | You see |
| --- | --- |
| `[3]`, `[1, 2]` | A citation number in the link color |
| `Table: caption` (the Korean word for Table also works), a blank line, then the table | A centered table title, numbered `Table 1. caption` when numbering is on; Live Preview collapses the blank line so the title sits on the table |
| A table without a caption | The table, unnumbered (a note's opening overview table, for example) |
| An image in a one-cell table with `Figure: caption` (the Korean word for Figure also works) below or above | The image centered without table rules, the caption styled like a table caption and numbered with the figures |
| `![[image.png\|caption]]` | A caption under the image, numbered `Figure 1. caption` when numbering is on |
| `{#tab:name}`, `{#fig:name}` at the end of a caption | A name for the table or figure (hidden in the view) |
| `@tab:name`, `@fig:name` in the text | The current number, for example `Table 1`; a name that does not exist shows in red |
| `\[n\]` entries under `## References`, one per line | A paper-style reference list with a hanging indent |

Write the reference numbers as `\[1\]` so Obsidian does not read `[1]` as a checkbox.

### Boxes for premises, definitions, hypotheses, and research questions

Four callouts share one quiet frame in the style of LaTeX `amsthm`: a faint wash, square corners, a dashed grey rule, an italic title led by a small red square, and red list markers. A box is not split across PDF pages.

```md
> [!box] The biggest problem
> Plain box: unnumbered, cited by its title.

> [!hypothesis] Main hypothesis {#hyp:main}
> A structured prior adapts with fewer trials than a larger one.

> [!rq] Core question {#rq:core}
> Is the cost of adapting set by the size of the prior or by its structure?

> [!definition] Local update {#def:local}
> Fixing only the part that changed.

As @hyp:main predicts, ... @rq:core asks ...
```

| You write | You see |
| --- | --- |
| `> [!box] Title` | An unnumbered box with its title |
| `> [!definition]`, `> [!hypothesis]`, `> [!rq]` | `Definition 1.`, `Hypothesis 1.`, `Research Question 1.` before the title, numbered per kind in reading order (labels in Style Settings) |
| `{#hyp:name}` (or `box:`, `def:`, `rq:`) at the end of the title line | A name for the box (hidden in the view) |
| `@hyp:name` in the text | `Hypothesis 1` (a plain box shows its title); a Korean particle glued to the reference stays plain text |

Numbers and references need SRP Citations; without it the boxes keep their frame and titles.

### Companion plugin: SRP Citations

An Obsidian theme is CSS only: it can style what Obsidian puts on the page, but it cannot read the note. The features that need to (citations, captions, numbering, cross-references, renumbering) live in the small companion plugin **SRP Citations**. Without it, the theme still colors citation numbers in Live Preview and lays out the reference list in reading view.

**Install:** open its [plugin page](https://community.obsidian.md/plugins/srp-citations) and press Install, which opens it in Obsidian; or in Obsidian go to `Settings -> Community plugins -> Browse` and search for **SRP Citations**. Then turn it on in `Settings -> Community plugins`. A theme cannot install a plugin by itself, so this is one extra step.

Without the plugin, numbered boxes show a small grey note on screen saying their number needs it; `Style Settings -> Academic -> Hide the SRP Citations hint` turns that off.

| Feature | Theme only | With SRP Citations |
| --- | --- | --- |
| Citation numbers in the link color | Live Preview | Live Preview, reading view, PDF |
| Click a citation to jump to its reference, hover to preview it | No | Yes |
| Table and figure captions, numbered | No | Live Preview, reading view, PDF |
| Cross-references `@tab:` / `@fig:` / `@eq:` | No | Live Preview, reading view, PDF |
| Equation numbers for labelled display equations (`$$ … % {#eq:name} $$`) | No | Live Preview, reading view, PDF |
| Box numbers and `@hyp:` / `@rq:` / `@def:` / `@box:` references | No | Live Preview, reading view, PDF |
| The note's date under the PDF title | No | Yes |
| Reference list layout (bullets dropped, hanging indent) | No | Live Preview, reading view, PDF |
| Command `Renumber citations by first appearance` | No | Renumbers `[n]` in the text by first appearance and reorders the reference list to match; uncited entries move to the end |
| Estimated PDF page count in the status bar | No | Yes; references are excluded, and the PDF export scale is taken into account |
| Command `Check references against the library` | No | Lists references found in neither your paper's `.bib` nor your Zotero library, and ones whose year or first author differ |
| Commands `Copy note as LaTeX` / `Copy note as a LaTeX document` | No | The note as LaTeX with BibTeX keys from your `.bib` or Zotero, captioned floats, theorem boxes, and `\cref` |

The plugin lives in its own repository: [saint0721/srp-citations](https://github.com/saint0721/srp-citations).

## Document formats for PDF

Give a note a format with `cssclasses` in its properties. The format changes the PDF only (export at 100% scale so the point sizes hold); on screen the note keeps the theme's layout, and the theme's red accents, table rules, and Times text stay in the PDF too.

| `cssclasses` | PDF |
| --- | --- |
| `ieee` | The layout of an IEEE journal paper (IEEEtran, A4): two columns, Times 10pt, section headings `I. INTRODUCTION` in small caps with the numeral and a short rule in the theme's red, `A.` subsections in italics, `TABLE I` above tables, `Fig. 1.` under figures, a run-in **Abstract—**, references in 8pt, page numbers top right. |
| `thesis` | A Korean thesis (following Konkuk University's graduate school rules): 25mm margins, a Myeongjo face at 11pt with 190% line spacing, chapters `I.` bold 16pt centered, sections 14pt, captions numbered per chapter (`<Table 1-1>` above tables, `<Figure 1-1>` under figures, with your Table and Figure labels), page numbers at the foot. The rules ask for B5 paper, which Obsidian's export cannot make (it prints at the size chosen in its dialog), so a final B5 copy needs LaTeX or a word processor. |

With SRP Citations 1.9.0, cross-references follow the format (`Table I`, `<Table 1-1>`), and **Copy note as a LaTeX document** turns an `ieee` note into an IEEEtran journal paper.

## Also in the theme

- **Paper tables.** Markdown and Dataview tables get a paper treatment, centered, with quiet rules. An optional red divider row: put `<hr>` in the first cell of an empty row.
- **Live Preview matches reading view.** Heading rules, table spacing, list bullets, captions, and the reference list look the same while you write.
- **Bases tables.** Table views of Obsidian Bases get the same paper look as note tables: the note font, no column lines, and the theme's rules above and below.
- **Phones and narrow windows.** At 600px wide or less, wide tables and display equations scroll sideways instead of squeezing or overflowing, and justified text is set left-aligned.
- **A matching dark mode** with the same structure, not a token-only fallback.
- **Quiet sidebars.** Both sidebars stay on the paper, with no cards, gradients, or shadows: every list (files, search, tags, outline, bookmarks) uses the same plain rows, a soft tint on hover, and a red underline for the open item. Properties sit as a quiet list under the title.
- **Plugin styling** for `Dataview`, `Code Styler`, and `make.md` when they are installed. The theme bundles no plugin features, and everything degrades safely without them.
- **Style Settings** for note and paragraph width, heading and title rules, sidebar accents, links, tags, table style and density, and the PDF and Academic options above. The theme works the same without Style Settings.

<details>
<summary>Markdown table dividers</summary>

```md
| Project | Status | Updated |
| ------- | ------ | ------- |
| A       | Done   | Today   |
| <hr>    |        |         |
| B       | Todo   | Tomorrow |
```

The theme hides the `<hr>` text and renders that row as a red horizontal divider across the table in reading view and PDF; in Live Preview the rule spans the first cell.

</details>

### Recommended setup

- Fonts: `Noto Serif KR` for note text (Hangul) and `SUIT` for the interface; Latin note text uses Times New Roman.
- Accent color: `#cd2623` if you want the OS-level accent to sit close to the theme palette.
- [`Writing Tracker`](https://github.com/saint0721/writing-tracker) (separate plugin by the same author) if agents write your long documents: a side panel that shows how sentences connect, what each claim stands on, and a document map. It takes its colors and fonts from this theme and knows its boxes and references.
- Disable older table or sidebar snippets that overlap with the theme.

## For contributors

`theme.css` is built from the readable modules in `src/` (`01-base.css` … `10-academic.css`) and minified by `tools/minify.py` (comments and extra whitespace go; the Style Settings block stays). Edit the modules, run `./build.sh`, and commit both; `./build.sh --check` fails when `theme.css` is out of date. Before a release, run `node tools/visual-check.js` with Obsidian open: it lays out the notes in `tests/visual/` with the latest release and with your working copy, in reading view, Live Preview, and PDF, and lists every difference; add `--dark` to check reading view and Live Preview in the dark scheme, or `--phone` to check them in a 400px window (it also lists anything wider than the screen). `node tools/contrast-check.js` lists any text below WCAG AA contrast in the light and dark schemes.

## Included files

- `theme.css`, `manifest.json`: the theme as Obsidian loads it
- `src/`, `build.sh`, `tools/minify.py`: the readable CSS modules and the build that minifies them into `theme.css`
- `assets/`: README and Community directory images
- `CHANGELOG.md`: release notes

Feedback, bug reports, and screenshots of your own notes are welcome in [Issues](https://github.com/saint0721/saint-red-paper/issues). For release history, see [CHANGELOG.md](CHANGELOG.md).
