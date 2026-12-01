# Resonant research website

## Existing AC-OPF experience
- [x] Research landing section presenting the full article title, R. M. Yousefi and A. S. Dobakhshari, University of Guilan affiliation, and an accessible overview.
- [x] Detailed article sections covering motivation, related work, AC-OPF formulation, methodology, training setup, and conclusions; readable equations for the complex-linear boundary operator, rational resonance layer, and quadrature-aware contraction.
- [x] Animated scientific illustrations of the proposed operator architecture and resonance concepts, explicitly distinguished from actual experimental outputs; desktop/mobile transitions and reduced-motion support.
- [x] Explorable eight capability metrics and proposed evaluation procedures.
- [x] Benchmark section describing IEEE-14, IEEE-30, IEEE-57, IEEE-118, IEEE-300; three stress regimes; dataset sizes and configurations from the manuscript.
- [x] Results area clearly labels unfinished experiments and manuscript-reported claims, without fabricated measurements.
- [x] Dedicated code.py placeholder, simulation integration area awaiting future files, and GitHub repository-link placeholder; download access to supplied LaTeX manuscript.
- [x] Responsive navigation, accessible controls, functional article reading, source download, citation copy, and concept-explorer interactions.

## New EV-charging microsite
- [x] Add a visually distinct `/ev-charging` research experience about the supplied EV-charging paper while preserving the AC-OPF homepage and article. Use the approved Transit Systems Field Guide direction: warm paper and graphite, operator cobalt, signal-orange constraints, editorial typography, route-map illustrations, and a clearly distinct layout.
- [x] Explain the EV charging problem, objective, vehicle/station dynamics, capacity limits, solution operator, and the smooth-bulk plus localized-binding-boundary decomposition accurately with readable math and plain-language explanation.
- [x] Explain Fourier, graph, and physics-informed operator families; present all eight capability topics: approximation rate, resolution invariance, cross-station transfer, topology generalization, regime generalization, physics consistency, uncertainty calibration, and real-time inference/latency.
- [x] Describe experimental setup and EV-14, EV-30, EV-57, EV-118, EV-300 benchmarks; present only data in the manuscript and attribute results as manuscript-reported, not independently reproduced.
- [x] Synthesize findings, limitations, and all three open problems: charging-load forecasting, multi-station coordination, and certified feasibility.
- [x] Include animated charging-network flow and explanatory bulk/boundary visuals plus capability and benchmark interactions; use semantic controls and a reduced-motion mode.
- [x] Mark actual Python code, simulations, data, and user GitHub resources as forthcoming placeholders.
- [x] Add an entry point from the original homepage, update route metadata, configure the repository base in browser/server routers, and prerender `/ev-charging` while preserving existing route behavior.
- [x] Validate TypeScript, base-prefixed production static build/prerender, route manifest, and the existing test suite.

## Validation evidence
`pnpm check` passed. `pnpm test` passed (8 tests). A production Vite build using the repository base path passed. The prerender script generated substantial HTML for `/`, `/article`, and `/ev-charging`; the EV page includes its headline content, open-problem section, source placeholders, and manuscript-stated comparison values. The route manifest has all three routes. Vite emitted a non-blocking bundle-size advisory (main JS bundle approximately 869 kB uncompressed). Browser/screenshot validation was not performed.

## Future user inputs
The actual `code.py`, live or precomputed simulation outputs, reproducibility data, and user-owned GitHub repository URL have not yet been supplied. Keep their slots clearly labeled as forthcoming.
