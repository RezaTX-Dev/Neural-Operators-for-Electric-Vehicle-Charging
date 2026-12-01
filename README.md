# Charge / Operators — EV Charging Research Field Guide

An animated research companion to **Neural Operators for Electric Vehicle Charging: Mathematical Foundations, Capability Guarantees, and Empirical Confirmation** by R. M. Yousefi and A. S. Dobakhshari, University of Guilan.

## Run locally

Use Node.js 22+ and pnpm 10.18.0. Run `pnpm install --frozen-lockfile`, then `pnpm dev:static`. The local server uses port 3000. Run `pnpm check` for TypeScript diagnostics, `pnpm test` for tests, and `pnpm build:static` for a production static build in `dist/public`.

## Website

The home page is the EV-charging research field guide. It covers the charging solution operator, smooth-bulk/binding-boundary decomposition, Fourier/graph/physics-informed operator families, eight capability metrics, benchmarks, paper-reported results, limitations, and open problems. The implementation is in `client/src/pages/EvCharging.tsx`; its distinct style system is in `client/src/pages/ev-charging.css`.

The network map and mathematical illustrations are conceptual diagrams, not simulations. Reported values are attributed to the manuscript and have not been independently reproduced. Python code, simulation output, datasets, and user GitHub integration remain placeholders until those materials are supplied. The source manuscript is at `client/public/paper/sn-article.tex`.

## GitHub Pages

For a repository named `YOUR-REPOSITORY`, build with `pnpm exec vite build --base=/YOUR-REPOSITORY/` and then run `node scripts/prerender.mjs`. Set the GitHub Pages source to **GitHub Actions** and deploy `dist/public` as the Pages artifact.
