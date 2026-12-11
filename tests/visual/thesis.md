---
updated: 2026-12-11
cssclasses: [thesis]
---
# Adapting a Field Sensor Model to a New Site

## Introduction

### Motivation
- A model trained at one site loses accuracy at a new one [1], because mounting height and background noise differ.
- Labelling a new site costs a field day per day of data, so the number of labelled days is the budget.

Table: Labelled days by site {#tab:days}

| Model | Site A | Site B |
| --- | --- | --- |
| Generic | 9 | 12 |
| Structured prior | 4 | 6 |

## Method

### Adaptation rule
- Each labelled day corrects the site offset by the gap between the prior and the new labels; see @tab:days, @tab:f1 and @fig:loop.

Table: F1 by model {#tab:f1}

| Model | F1 |
| --- | --- |
| Structured prior | 0.81 |

| ![[fixture-figure.png\|420]] |
| :---: |

Figure: Adaptation loop {#fig:loop}

---

## References
\[1\] A. Author, Domain shift in field sensing, Journal of Field Robotics, 2024.
