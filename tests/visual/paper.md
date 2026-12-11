---
updated: 2026-12-03
---
# Visual Check: a Paper Note

| Item | Content |
|---|---|
| Purpose | Fixture for tools/visual-check.js |
| Covers | captions, figures, boxes, references, lists, gaps |

> [!abstract]
> An abstract with a citation [1] and inline code `fn_name`.

## 1. Numbered by hand
- A list item with a citation [2] and a cross-reference to @tab:main.
- A second item that is long enough to wrap onto a second line in reading view, Live Preview, and the exported PDF page.
	- A nested item.
- A footnote mark.[^1]

Paragraph right after a list, with no blank line rule applied.


Paragraph after two blank lines (gap 2).

## Tables

Table: Captioned table {#tab:main}

| Model | A | B |
|---|---|---|
| One | 1 | 2 |
| <hr> |  |  |
| Two | 3 | 4 |

| No | Caption |
|---|---|
| x | y |

표: 한글 캡션 표 {#tab:ko}

| 항목 | 값 |
|---|---|
| 가 | 1 |

## Figures

Figure: Caption above the figure {#fig:above}

| ![[fixture-figure.png\|360]] |
| :---: |

| ![[fixture-figure.png\|360]] |
| :---: |

Figure: Caption below the figure {#fig:below}

![[fixture-figure.png|Alt text caption]]

> [!figure] Figure placeholder
> A dashed frame.

See @fig:above and @fig:below.

## Boxes

> [!box] Premise
> - Unnumbered.

> [!definition] Term {#def:term}
> - A definition.

> [!hypothesis] Main hypothesis {#hyp:main}
> - Rejected if the effect is absent.

> [!rq] Question {#rq:q}
> - What drives the effect?

As @hyp:main and @rq:q state, and as @def:term defines.

### 2.1 A third-level heading
Body text under an H3.

[^1]: A footnote.

## Code and wide tables

```python
def adapt(theta, prior_var, day_var, labels):
    return theta + prior_var / (prior_var + day_var) * labels.mean()
```

Table: A wide table {#tab:wide}

| Model | Site A | Site B | Site C | Mean days | Note on the result |
|---|---|---|---|---|---|
| Generic, 2× size | 9 | 12 | 10 | 10.3 | Slowest at every site |
| Structured prior | 4 | 6 | 5 | 5.0 | Reaches F1 0.80 first |

## Equations

A labelled equation is numbered; an unlabelled one is not.

$$
E = mc^2 % {#eq:energy}
$$

$$
a + b = c
$$

As @eq:energy shows.

---

## References
\[1\] A. Author, A first reference written one per line with enough words to wrap onto a second line in narrow layouts, Venue, 2024.
\[2\] B. Author, Second reference, Venue, 2025.
- \[3\] C. Author, A reference in a bulleted list that is long enough to wrap onto a second line in narrow layouts, Venue, 2026.
