# Plan: Charge / Operators

## Scope
The EV-charging neural-operators field guide is the entire website and homepage. Remove the previous AC-OPF website, its routes, metadata, manuscript and UI. Keep the existing implementation in the current project and provide `/ev-charging` as a compatibility path to the same EV experience.

## Experience
A comprehensive animated research companion to “Neural Operators for Electric Vehicle Charging: Mathematical Foundations, Capability Guarantees, and Empirical Confirmation.” Explain the optimization problem, bulk/boundary decomposition, FNO/GNO/PINO families, eight capabilities, five EV benchmarks, reported results, limitations and open problems. Code, simulations, datasets and personal GitHub resources remain explicitly marked as future placeholders.

## Design
Transit Systems Field Guide: warm paper and graphite, operator cobalt, signal-orange constraints, editorial serif headlines, compact monospace annotations, schematic route-map animation, and motion that explains the network. Respect reduced-motion preferences and provide static labels.

## Implementation
React/Vite single page at `/`, `/ev-charging` compatibility route, statically prerender both. Use existing Framer Motion and KaTeX dependencies; no server, credentials or extra runtime. Repository base path must be supplied to Vite for GitHub Pages project deployment.
