---
updated: 2026-12-11
cssclasses: [ieee]
---
# Adapting a Field Sensor Model to a New Site

| Item | Content |
|---|---|
| Question | How many labelled days does a new site need? |
| Data | 3 sites, 41 days, 1 Hz |
| Status | Pilot finished, main run planned |

> [!abstract]
> A model trained at one site loses accuracy at a new one [1]. This note tests whether a structured prior adapts with fewer labelled days than a larger generic model, and plans the main run.

## Problem
- Sensor models drift when the site changes: soil, mounting height, and background noise all differ [2].
- Labelling a new site costs about one field day per week of data, so the number of labelled days is the budget that matters.

> [!definition] Labelled-day budget {#def:budget}
> - The number of field days labelled at a new site before the model reaches F1 0.80 there.

> [!hypothesis] Structure beats size {#hyp:main}
> - A structured prior reaches the baseline F1 with fewer labelled days than a generic model of twice the size.
> - Rejected if the structured prior needs as many days as the generic model at any site.

## Method
- Each labelled day updates the site offset by the error between the prior and the new labels, weighted by how sure the prior is:

$$
\theta_{d+1} = \theta_d + \frac{\sigma_p^2}{\sigma_p^2 + \sigma_d^2}\,\bigl(\bar{y}_d - f_{\theta_d}(x_d)\bigr) % {#eq:update}
$$

- @eq:update stops changing the offset once the prior is sure, which is why the structured prior should need fewer days (@def:budget).

## Pilot result
- @tab:pilot lists the labelled days each model needed to reach F1 0.80. The structured prior got there first at every site, which supports @hyp:main but does not confirm it.

Table: Labelled days to reach F1 0.80 {#tab:pilot}

| Model | Site A | Site B | Site C |
|---|---|---|---|
| Generic, 2× size | 9 | 12 | 10 |
| Structured prior | 4 | 6 | 5 |

| ![[fixture-figure.png\|560]] |
| :---: |

Figure: Adaptation loop used in the pilot {#fig:loop}

- The loop in @fig:loop runs once per labelled day: observe, compare with the prior, update with @eq:update, decide whether to label another day.

> [!rq] Where does the gain come from? {#rq:gain}
> - Is the saving set by the prior's structure, or only by its smaller number of free parameters?

---

## References
\[1\] A. Author, Domain shift in field sensing, Journal of Field Robotics, 2024.
\[2\] B. Author and C. Author, Site effects on acoustic monitoring, Ecological Informatics, 2025.
