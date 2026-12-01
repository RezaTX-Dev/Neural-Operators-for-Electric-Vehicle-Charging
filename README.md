# Resonant — AC-OPF research companion

An animated, responsive website based on **Resonant Neural Operators for AC Optimal Power Flow: A Complex-Linear Framework for Frequency-Domain Power System Learning**, by R. M. Yousefi and A. S. Dobakhshari, University of Guilan.

## Run locally

Use Node.js 22+ and the pinned pnpm 10.18.0 package manager. Run `pnpm install --frozen-lockfile`, then `pnpm dev:static`. The default local port is 3000. Run `pnpm check` for TypeScript diagnostics, `pnpm test` for tests, and `pnpm build:static` for a production build in `dist/public`.

## Website structure

`client/src/pages/Home.tsx` contains the research overview, methodology selector, eight capability metrics, benchmark tabs, conceptual response explorer, citation tools, and integration dialogs. `client/src/pages/Article.tsx` provides the detailed manuscript reader. `client/src/components/ScientificVisual.tsx` implements the animated canvas resonance surface and SVG modal-response chart. `client/src/components/Math.tsx` renders equations using KaTeX. `client/public/paper/sn-article.tex` is an unchanged copy of the supplied manuscript. Page routes are declared in `client/public/manus-routes.json`.

## Scientific status

The visualizations are illustrative, not trained-model predictions or an AC-OPF solver. The response explorer uses the dimensionless damped-oscillator transfer function `H(ω) = 1 / (1 − ω² + 2jζω)`, with nominal normalized frequency 1. The IEEE system and stress-regime selectors are future-integration configuration only; they do not modify or solve an IEEE network.

The supplied manuscript has unfinished experimental tables. Its abstract and conclusion report complex relative errors of 0.18 and 0.37, but these are clearly labeled manuscript-reported claims pending experimental validation. The website does not fabricate results. Complex linearity is presented as an architectural property of the boundary block; applicability to the complete nonlinear AC-OPF map remains an assumption requiring validation.

## Connect code.py later

The website intentionally does not include or run a fabricated Python implementation. Send the actual `code.py`, dependencies, expected input schema, sample output, and a reproducible invocation. The integration area on the homepage is reserved for this implementation.

For a static website, export real simulation results as JSON and load those files into the chart and benchmark views. For live Python computation, connect an appropriately provisioned backend API and replace the concept-only controls with request/status/result handling. Do not run untrusted Python in the visitor's browser. Declare real measurement units, solver tolerances, model version, dataset split, hardware, random seeds, and timings separately from illustration settings.

The current explorer can download a JSON configuration explicitly marked `illustrative-concept-configuration`, with `not_ac_opf_simulation: true` and null experimental results.

## Connect GitHub later

The site currently displays a repository placeholder, not a fake repository URL. When a real repository is supplied, replace the GitHub dialog triggers with the authorized repository link. A GitHub repository has not been created on the user's behalf. This source is Git-ready; the Manus checkpoint repository is distinct from the future user-owned GitHub project.

## Deployment

The current site is a static React/Vite build. No managed database or hosted backend is needed for the delivered concept website. Add a backend only when the real simulation requires one. Publishing is separate from saving a checkpoint and remains under the site owner's control.

Static prerendering generates content-bearing HTML for `/` and `/article` during the production build. Public-origin canonical and sharing-image metadata can be added when a real published origin is known; no internal or guessed domain is emitted.
