---
title: XRePIT - residual-guided AI–CFD hybrid simulation
summary: A neural network and an OpenFOAM solver take turns; the physics residual decides when to hand over.
date: 2026-06
cover: ./images/xrepit-workflow.jpg
video: /media/natural-circulation-3d.mp4
link: https://doi.org/10.1016/j.compfluid.2026.107075
code: https://github.com/POSTECH-NINE/repitframework
tags: [OpenFOAM, Deep learning, Natural convection]
featured: true
---

Purely data-driven flow predictors are fast, but their errors pile up step after step until the solution drifts away from physics.
XRePIT keeps them honest by alternating between a neural network and a conventional CFD solver (OpenFOAM).
The network advances the flow quickly; after every step the governing-equation residual is checked, and when it grows past a threshold the CFD solver takes over for a few steps to pull the solution back.

In 2D and 3D natural-convection problems this runs for more than 10,000 time steps, reaching up to **4.98× wall-clock speed-up** over CFD alone, with temperature errors around 10⁻³ and velocity errors below 10⁻² m/s.

![How XRePIT switches between the neural network and the CFD solver](./images/xrepit-workflow.jpg)

The video above shows the predicted 3D natural-circulation flow (velocity arrows, temperature on the slices).

- Paper: *Computers & Fluids* 314 (2026) 107075 - [doi.org/10.1016/j.compfluid.2026.107075](https://doi.org/10.1016/j.compfluid.2026.107075)
- Preprint: [arXiv 2510.21804](https://arxiv.org/abs/2510.21804)
- Code (MIT licence): [POSTECH-NINE/repitframework](https://github.com/POSTECH-NINE/repitframework)
