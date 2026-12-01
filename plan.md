# Plan: EV Charging Neural Operators Microsite

## Scope

Add a comprehensive, animated experience about the supplied paper, **“Neural Operators for Electric Vehicle Charging: Mathematical Foundations, Capability Guarantees, and Empirical Confirmation,”** to the current Resonant website under a dedicated `/ev-charging` route. Preserve the current AC-OPF homepage and article, while making the EV-charging experience visually distinct with its own typographic, color, layout, and animation system. The route will live in the existing website project and repository, as the user selected.

All experimental data and theoretical results will be labeled as reported by the supplied manuscript; do not imply independent verification. Use exact manuscript values where displayed. Python implementation, runnable simulation, real data files, and user GitHub integration must remain clearly identified as forthcoming placeholders unless supplied.

## Required outcomes

- Add a comprehensive EV-charging research experience at `/ev-charging`, separate in appearance and content structure from the AC-OPF pages.
- Preserve existing AC-OPF homepage/article content and routing.
- Cover the EV charging problem formulation, neural operator motivation, bulk/boundary decomposition, operator families, eight capabilities, experimental design and benchmark systems, manuscript-reported results, limitations, and three open problems.
- Animate network flows, constraint transitions, and explanatory visuals, with accessible static/reduced-motion alternatives.
- Clearly label future Python code, simulation, data, and GitHub resources as placeholders.
- Add a discoverable entry to the EV-charging microsite from the existing homepage and maintain static prerender and route metadata.

## Implementation approach

Add a self-contained `EvCharging` React page and scoped stylesheet, plus a route entry and an editorial link on the current homepage. Reuse only existing dependencies (Vite, React, TypeScript, Framer Motion, and KaTeX as already installed). Keep all new design rules scoped under the page root. Add the new route to the static prerender list and `manus-routes.json`. Use responsive semantic markup, keyboard-accessible navigation, reduced-motion support, and evidence notes for article-reported findings. The experience will not require backend services, third-party runtime data, new packages, or external credentials.

## Project structure

- `client/src/pages/EvCharging.tsx`: page sections, SVG network illustrations, capability comparisons, accessible interactions, and paper-sourced content.
- `client/src/pages/ev-charging.css`: scoped typography, color, layout, responsiveness, and animation rules.
- `client/src/App.tsx`: dedicated route, leaving existing routes in place.
- `client/src/pages/Home.tsx`: a compact route link/card to the separate EV charging research experience.
- `scripts/prerender.mjs`: static HTML for `/ev-charging`.
- `client/public/manus-routes.json`: route declaration for the new experience.
- `TODO.md`: feature outcomes and implementation progress.

## Design exploration

Three rare style options (sampled from the tails of the distribution):
- **Transit Systems Field Guide — 0.08:** warm paper, route-map linework, concise technical annotations; chosen.
- **Electric Night Observatory — 0.06:** ink-black canvas, luminous charging traces, cinematic gradients.
- **Minimalist Optimization Journal — 0.04:** bright white, strict editorial columns, sparse motion and mathematical callouts.

### Chosen style: Transit Systems Field Guide

**Design Movement:** contemporary transit cartography crossed with an engineering field manual.

**Core Principles:** make network structure legible; turn abstract guarantees into visual evidence; distinguish paper claims from software artifacts; use motion to explain flow rather than decorate.

**Color Philosophy:** warm ivory and graphite provide a calm printed-paper foundation; operator cobalt denotes learned mappings; signal orange marks constraints and active-set boundaries; acid-lime indicates charging flow and feasibility.

**Layout Paradigm:** long-form editorial canvas with a compact section index, offset article panels, and full-bleed network schematics instead of repetitive centered cards.

**Signature Elements:** animated station-to-station route traces; a segmented smooth-bulk/binding-boundary map; oversized numbered capability markers with concise metric definitions.

**Interaction Philosophy:** optional controls explain changes across resolution, topology, and stress regimes; interactions are keyboard accessible and never block reading.

**Animation:** route pulses travel SVG paths; station rings illuminate in sequence; a bulk/boundary field transitions from smooth interiors to sharp active-set edges; restrained section entrances. Respect `prefers-reduced-motion`; animations are not the sole carrier of meaning.

**Typography System:** expressive editorial serif for headlines and section titles, neutral sans-serif for prose and controls, monospaced labels for equations, parameters, and benchmark identifiers.

**Brand Essence:** a visual field guide to learning-based EV charging operations; **precise, kinetic, grounded**.

**Brand Voice:** articulate and evidence-led, distinguishing derivation, manuscript experiment, and implemented software. Example lines: “Where demand meets the network.” “Eight capabilities, each with a measurable test.”

**Wordmark & Logo:** compact route-knot mark with three station dots joined by a charging-bolt path, paired with “CHARGE / OPERATORS.”

**Signature Brand Color:** operator cobalt, `#3158D4`.

## Content outline

1. Research-led hero with article title/authors/thesis and animated charging network.
2. EV charging problem: demand, station capacities, vehicle dynamics, constraints, and solution-operator map.
3. Mathematical structure: smooth bulk and localized binding-set/boundary decomposition.
4. Fourier, graph, and physics-informed operator families and their paper-described roles.
5. Eight capabilities: approximation rate, resolution invariance, cross-station transfer, topology generalization, regime generalization, physics consistency, uncertainty calibration, and latency scaling.
6. Experiment design: EV-14, EV-30, EV-57, EV-118, EV-300, demand stress regimes, training protocol, and manuscript-reported measurements.
7. Results and limitations: reported approximation exponents, resolution ratios, latency scaling, model comparison, study limits, and clear attribution to the article.
8. Three open gaps: charging-load forecasting, multi-station coordination, certified feasibility.
9. Future-work dock with explicit forthcoming placeholders for Python implementation, simulation outputs, dataset/resources, and user GitHub project.

## Dependencies and serving

Use the current static React/Vite website and installed dependencies. No server/database, new package, credential, image generation, or external runtime is needed. Route and asset behavior must remain compatible with the existing site's deployment base path.
