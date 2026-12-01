# Charge / Operators website

- [x] Make the EV-charging research experience the sole homepage, removing old AC-OPF pages, routes, navigation, and metadata.
- [x] Explain the EV charging problem, objective, vehicle/station dynamics, capacity limits, solution operator, and smooth-bulk plus localized-binding-boundary decomposition.
- [x] Explain Fourier, graph, and physics-informed operator families; cover all eight capability topics: approximation rate, resolution invariance, cross-station transfer, topology generalization, regime generalization, physics consistency, uncertainty calibration, and latency.
- [x] Describe EV-14, EV-30, EV-57, EV-118, and EV-300 benchmark setups; show only supplied manuscript values and identify findings as paper-reported.
- [x] Include open-problem coverage for charging-load forecasting, multi-station coordination, and certified feasibility.
- [x] Include animated charging-network flow, explanatory decomposition visuals, interactive capability and regime selectors, and reduced-motion support.
- [x] Keep actual Python code, simulation outputs, datasets, and user GitHub resources marked as forthcoming placeholders.
- [x] Make `/` and the retained `/ev-charging` compatibility path serve the EV-charging experience, update route metadata, and prerender both paths.
- [x] Replace previous site metadata and documentation and replace the public manuscript with the supplied EV-charging paper.

## Validation
TypeScript, unit tests, base-prefixed static production build, route manifest, and prerendering passed. The suite contains 8 tests. Browser-based screenshot validation was not performed.

## Remaining user inputs
Actual `code.py`, runnable or precomputed simulations, reproducibility datasets, and the user GitHub repository URL are not supplied. Their page sections remain labeled placeholders.
