import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUp,
  AudioLines,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { MathBlock } from "@/components/Math";
import "./Article.css";

const sections = [
  { id: "abstract", title: "Abstract" },
  { id: "introduction", title: "Introduction" },
  { id: "related-work", title: "Related work" },
  { id: "problem", title: "Problem formulation" },
  { id: "architecture", title: "Architecture" },
  { id: "guarantees", title: "Eight capabilities" },
  { id: "training", title: "Training methodology" },
  { id: "benchmarks", title: "Benchmark protocol" },
  { id: "results", title: "Results & evidence status" },
  { id: "open-problems", title: "Open problems" },
  { id: "conclusion", title: "Conclusion" },
  { id: "declarations", title: "Declarations" },
];

const capabilities = [
  {
    id: "C1",
    title: "Cross-resolution representation",
    description:
      "Does the learned function-space representation survive a change in discretization? The ratio compares error at a new resolution with error at the training resolution. A ratio near one would indicate stable transfer, not zero error.",
    metric: String.raw`\rho_{\mathrm{res}}(r,r_0)=\frac{\|\mathcal{G}_\theta^r-\mathcal{G}\|_{L^2}}{\|\mathcal{G}_\theta^{r_0}-\mathcal{G}\|_{L^2}}`,
    bound: String.raw`\epsilon_{\mathrm{app}}^{\mathrm{Resonant}}=O\!\left((LK)^{-2s/(d+2s)}\right)`,
    claim:
      "The manuscript connects resolution transfer to a proposed approximation rate obtained by balancing smooth-bulk and localized-boundary errors. This is an assumption-dependent bound, not a measured transfer result.",
    experiment: "Train at r₀; evaluate at 0.5r₀, r₀, and 2r₀.",
  },
  {
    id: "C2",
    title: "Spectral fidelity",
    description:
      "Complex spectral error retains both amplitude and phase information. The numerator measures the discrepancy in the Fourier-transformed outputs, normalized by the reference spectrum.",
    metric: String.raw`\epsilon_{\mathrm{spec}}=\frac{\|\widehat{\mathcal{G}}_\theta-\widehat{\mathcal{G}}\|_{L^2}}{\|\widehat{\mathcal{G}}\|_{L^2}}`,
    bound: String.raw`\epsilon_{\mathrm{spec}}^{\mathrm{Resonant}}\le C_{\mathrm{spec}}\frac{\omega_{\max}-\omega_{\min}}{\omega_{\mathrm{res}}}`,
    claim:
      "The manuscript proposes that modal conditioning controls spectral error. A rational parameterization alone does not establish exact matching at physical modes; identification, fitting accuracy, and the frequency-domain interpretation must be validated.",
    experiment:
      "Evaluate complex relative error over the full frequency range.",
  },
  {
    id: "C3",
    title: "Resonance generalization",
    description:
      "This ratio asks how much prediction error changes between a resonant frequency and a non-resonant reference. It isolates transfer toward the difficult modal region rather than ordinary interpolation within the training distribution.",
    metric: String.raw`\rho_{\mathrm{resonance}}(\omega_r,\omega_0)=\frac{\|\mathcal{G}_\theta(\omega_r)-\mathcal{G}(\omega_r)\|}{\|\mathcal{G}_\theta(\omega_0)-\mathcal{G}(\omega_0)\|}`,
    bound: String.raw`\rho_{\mathrm{resonance}}^{\mathrm{Resonant}}\le 1+C_{\mathrm{res}}\frac{|\omega_r-\omega_0|}{\omega_{\mathrm{res}}}`,
    claim:
      "The manuscript proposes comparable resonant and non-resonant errors under its modal assumptions. This requires a defined frequency sweep and stable denominator; the draft does not supply completed measurements.",
    experiment:
      "Train on non-resonant frequencies; test on resonant frequencies.",
  },
  {
    id: "C4",
    title: "Topology generalization",
    description:
      "A model learned on graph G is evaluated on a changed network G′. The error ratio compares the perturbed-topology reference with the base-topology reference while retaining the model trained on G.",
    metric: String.raw`\rho_{\mathrm{topo}}(\kappa)=\frac{\|\mathcal{G}_\theta^G-\mathcal{G}_{G'}\|_{L^2}}{\|\mathcal{G}_\theta^G-\mathcal{G}_{G}\|_{L^2}}`,
    bound: String.raw`\|\mathcal{G}_\theta^G-\mathcal{G}_{G'}\|_{L^2}\le C_{\mathrm{topo}}\,\kappa\frac{R}{N}`,
    claim:
      "The manuscript proposes a topology-error bound involving removed edges κ, quadrature truncation radius R, and bus count N. Coordinates do not by themselves encode every electrical consequence of an outage; the bound remains conditional.",
    experiment:
      "Train on the base network; remove κ ∈ {1, 3, 5, 10} edges for testing. Only κ = 1 is a single-line outage.",
  },
  {
    id: "C5",
    title: "Regime generalization",
    description:
      "The worst error near the binding set is normalized by the worst nominal-regime error. The limiting region contains loads within ε of an active-constraint boundary, where the solution map can become especially difficult to learn.",
    metric: String.raw`\rho_{\mathrm{reg}}(\varepsilon)=\frac{\sup_{p_D\in\mathcal{P}_{\mathrm{lim}}(\varepsilon)}\|\mathcal{G}_\theta(p_D)-\mathcal{G}(p_D)\|}{\sup_{p_D\in\mathcal{P}_{\mathrm{nom}}}\|\mathcal{G}_\theta(p_D)-\mathcal{G}(p_D)\|}`,
    bound: String.raw`\begin{aligned}E_{\mathrm{lim}}(\varepsilon)-E_{\mathrm{nom}}&\le C_{\mathrm{reg}}\varepsilon^{\alpha},\\ \alpha&=\min(1,s/d)\end{aligned}`,
    claim:
      "Here E denotes the corresponding supremum error. The manuscript proposes this excess-error bound under its regularity assumptions. Its derivation discusses nominal-only training, while the experimental protocol uses nominal and stressed training; these should be reconciled.",
    experiment:
      "Train on nominal and stressed loads; test near the binding set at ε ∈ {0.01, 0.02, 0.05, 0.10}.",
  },
  {
    id: "C6",
    title: "Physics consistency",
    description:
      "Feasibility is evaluated separately from prediction accuracy. An instance counts only when both the maximum power-balance residual and the maximum positive inequality violation satisfy the stated tolerance.",
    metric: String.raw`\mathrm{Feas}=\frac{1}{N_{\mathrm{te}}}\sum_{n=1}^{N_{\mathrm{te}}}\mathbf{1}\!\left[\begin{array}{c}\|g(\widehat{x}^{(n)})\|_\infty\le\tau\\ \|h_+(\widehat{x}^{(n)})\|_\infty\le\tau\end{array}\right],\quad\tau=10^{-3}\;\mathrm{p.u.}`,
    bound: String.raw`\|g(\mathcal{G}_\theta(p_D))\|\le L_g C_1 M^{-r}`,
    claim:
      "The manuscript relates residual size to approximation error through a residual Lipschitz constant Lg and rate r. A soft physics penalty is not a feasibility certificate, and this proposed equality-residual bound alone does not guarantee every inequality.",
    experiment:
      "Compute equality and positive inequality residuals on every test instance.",
  },
  {
    id: "C7",
    title: "Uncertainty calibration",
    description:
      "Expected calibration error aggregates the mismatch between confidence and empirical accuracy across bins. For this regression task, the event or coverage criterion defining accuracy and confidence still needs to be specified.",
    metric: String.raw`\mathrm{ECE}=\sum_{m=1}^{M_b}\frac{|B_m|}{N_{\mathrm{te}}}\left|\mathrm{acc}(B_m)-\mathrm{conf}(B_m)\right|`,
    bound: String.raw`\mathrm{ECE}\le C_{\mathrm{cal}}\sqrt{\frac{\log M}{M}}`,
    claim:
      "The manuscript proposes ensemble-size scaling, but does not establish calibration merely by ensembling. In this formula M is the ensemble size, not the number of resonant modes; Mb is the number of calibration bins.",
    experiment:
      "Train a deep ensemble of five members and evaluate calibration on held-out data.",
  },
  {
    id: "C8",
    title: "Real-time inference",
    description:
      "The metric is mean wall-clock inference time per test instance. Practical operational speed must include the chosen hardware, batch size, data movement, output generation, and any feasibility-restoration step.",
    metric: String.raw`T_{\mathrm{Resonant}}=\frac{1}{N_{\mathrm{te}}}\sum_{n=1}^{N_{\mathrm{te}}}t_{\mathrm{inf}}(p_D^{(n)})`,
    bound: String.raw`T_{\mathrm{Resonant}}=O(LMK),\qquad T_{\mathrm{FNO}}=O(LMN\log N)`,
    claim:
      "These are manuscript-proposed architectural operation counts, not verified end-to-end latency guarantees. Independence from N is conditional on fixed L, M, and K and excludes costs such as producing an N-bus output.",
    experiment:
      "Measure per-instance wall-clock latency using equivalent hardware and evaluation conditions.",
  },
];

const systems = [
  ["IEEE-14", "14", "5"],
  ["IEEE-30", "30", "6"],
  ["IEEE-57", "57", "7"],
  ["IEEE-118", "118", "54"],
  ["IEEE-300", "300", "69"],
];

const training = [
  ["Framework / optimizer", "PyTorch 2.0 / Adam"],
  ["Learning rate", "10⁻³ → 10⁻⁵, cosine decay"],
  ["Mini-batch / maximum epochs", "64 / 300"],
  ["Early-stopping patience", "20 epochs"],
  ["Weight decay", "10⁻⁴"],
  ["Activation", "GELU"],
  ["Resonant layers", "L = 4"],
  ["Modes per layer", "M ∈ {16, 32, 64}"],
  ["Quadrature points", "K = 32"],
  ["Rational orders", "Rn = Rd = 4"],
  ["Calibration ensemble", "5 members"],
  ["Random seed", "Fixed; numerical seed not specified"],
];

function Math({ formula, label }: { formula: string; label?: string }) {
  return (
    <div className="paper-equation">
      <MathBlock formula={formula} label={label} />
    </div>
  );
}

function Section({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="paper-section"
      aria-labelledby={`${id}-heading`}
    >
      <div className="paper-section-heading">
        {number && (
          <span className="paper-section-number" aria-hidden="true">
            {number}
          </span>
        )}
        <h2 id={`${id}-heading`}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function Article() {
  const [activeSection, setActiveSection] = useState("abstract");

  useEffect(() => {
    const previousTitle = document.title;
    document.title =
      "Resonant Neural Operators for AC Optimal Power Flow — Manuscript";
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(entry => entry.isIntersecting);
        if (visible.length) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-12% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach(section => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });
    return () => {
      observer.disconnect();
      document.title = previousTitle;
    };
  }, []);

  const contents = () => (
    <nav aria-label="Article table of contents">
      <ol className="paper-toc-list">
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              className={`paper-toc-link${activeSection === section.id ? " paper-toc-active" : ""}`}
              href={`#${section.id}`}
              aria-current={
                activeSection === section.id ? "location" : undefined
              }
              onClick={event => {
                setActiveSection(section.id);
                const disclosure = event.currentTarget.closest("details");
                if (disclosure) disclosure.open = false;
              }}
            >
              <span className="paper-toc-index">
                {String(index).padStart(2, "0")}
              </span>
              {section.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );

  return (
    <div className="paper-page">
      <a className="paper-skip-link" href="#paper-main">
        Skip to article
      </a>
      <header className="paper-topbar">
        <nav className="paper-topnav" aria-label="Main navigation">
          <a href="/" className="paper-brand" aria-label="Resonant — overview">
            <AudioLines size={25} strokeWidth={1.5} aria-hidden="true" />
            <span>
              resonant<span className="paper-brand-dot">.</span>
            </span>
          </a>
          <div className="paper-nav-links">
            <a href="/" className="paper-back-link">
              <ArrowLeft size={15} aria-hidden="true" />
              Back<span className="paper-back-detail"> to overview</span>
            </a>
            <a
              href="/paper/sn-article.tex"
              download="sn-article.tex"
              className="paper-source-link"
              aria-label="Download original LaTeX manuscript source"
            >
              <ArrowDownToLine size={15} aria-hidden="true" />
              <span>
                Manuscript <span className="paper-back-detail">source</span>
              </span>
              <span className="paper-filetype">.tex</span>
            </a>
          </div>
        </nav>
      </header>

      <div className="paper-layout">
        <aside className="paper-contents" aria-label="Reading navigation">
          <div className="paper-desktop-toc">
            <p className="paper-eyebrow">IN THIS ARTICLE</p>
            {contents()}
            <div className="paper-toc-footnote">
              <span className="paper-status-dot" />
              Manuscript reading edition
              <br />
              <span>Theory & experiments pending validation</span>
            </div>
          </div>
          <details className="paper-mobile-toc">
            <summary>
              <span>In this article</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            {contents()}
          </details>
        </aside>

        <main id="paper-main" className="paper-main">
          <article aria-labelledby="paper-title">
            <header className="paper-hero">
              <p className="paper-eyebrow">
                <span className="paper-status-dot" />
                RESEARCH MANUSCRIPT{" "}
                <span className="paper-eyebrow-divider">/</span> READING EDITION
              </p>
              <h1 id="paper-title">
                Resonant Neural Operators for AC Optimal Power Flow: A
                Complex-Linear Framework for Frequency-Domain Power System
                Learning
              </h1>
              <div className="paper-author-block">
                <p className="paper-authors">
                  R. M. Yousefi<span className="paper-author-separator">&</span>
                  A. S. Dobakhshari
                </p>
                <p>Faculty of Engineering, University of Guilan</p>
                <p>Rasht, Iran</p>
                <a
                  href="mailto:reza_yousefi@webmail.guilan.ac.ir"
                  className="paper-correspondence"
                >
                  Correspondence: reza_yousefi@webmail.guilan.ac.ir{" "}
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
              <div className="paper-keywords" aria-label="Article keywords">
                <span>AC optimal power flow</span>
                <span>Neural operators</span>
                <span>Complex-valued learning</span>
                <span>Resonance conditioning</span>
              </div>
            </header>

            <div
              className="paper-callout paper-editorial-note"
              role="note"
              aria-label="Manuscript evidence status"
            >
              <p className="paper-eyebrow">A NOTE ON THIS EDITION</p>
              <p>
                This reading edition explains the supplied manuscript; it is not
                an independent verification. The theoretical guarantees below
                are{" "}
                <strong>manuscript-proposed bounds under assumptions</strong>.
                The source’s results section is explicitly unfinished, with
                placeholder tables, statistical tests, and interpretation.
                Reported performance figures remain{" "}
                <strong>pending experimental validation</strong>.
              </p>
            </div>

            <Section id="abstract" title="Abstract">
              <p className="paper-lead">
                Can an operator-learning architecture represent the smooth
                behavior of power-system dispatch while remaining sensitive to
                the sharp changes near operational limits?
              </p>
              <p>
                The manuscript proposes a resonant neural operator for
                alternating-current optimal power flow (AC-OPF). Its central
                idea is to combine a complex-linear boundary contraction, a
                rational resonance response, and quadrature-aware evaluation.
                The model represents excitation through learned source and
                receiver bases rather than a fixed flattened vector, while
                conditioning its kernel on a proposed modal representation of
                the power-flow system.
              </p>
              <p>
                The analysis separates the solution map into a Sobolev-smooth
                bulk and a Besov-bounded boundary contribution. It proposes
                eight capabilities covering resolution transfer, spectral
                fidelity, resonance, topology and regime generalization, physics
                consistency, calibration, and inference cost. The experimental
                design uses five IEEE systems and three stress regimes.
              </p>
              <p>
                The abstract reports a mean complex relative error of{" "}
                <strong>0.18</strong> for the resonant operator versus{" "}
                <strong>0.37</strong> for the strongest baseline. These are{" "}
                <strong>manuscript-reported, unverified values</strong>: the
                unfinished results do not establish the measurement protocol,
                uncertainty, or which baseline produced that comparison. The
                assumption that architectural complex-linearity applies to a
                complete nonlinear AC-OPF solution map also requires validation.
              </p>
            </Section>

            <Section
              id="introduction"
              number="01"
              title="From a solver to a solution operator"
            >
              <p>
                AC-OPF minimizes generation cost subject to nonlinear network
                equations and engineering limits. A conventional solver
                addresses one operating point at a time. Operator learning
                instead asks for a reusable mapping from a load realization to
                an optimal dispatch, including generation, voltage magnitudes,
                and voltage angles.
              </p>
              <p>
                That mapping is not generally smooth everywhere. As demand
                changes, a generator may hit a capacity limit, a branch may
                become congested, or a voltage bound may bind. The active set
                changes, and the local behavior of the optimizer can change with
                it. The manuscript motivates a representation that treats
                broadly smooth regions and localized boundary features
                differently.
              </p>
              <p>
                Its architectural argument is that generic Fourier weights do
                not explicitly encode modal behavior, graph aggregation depends
                on the chosen connectivity, and ordinary convolutions presume
                regular grids. These are the manuscript’s motivations, not
                universal impossibility results for those model families. The
                proposal is to learn a coordinate-based integral kernel with
                modal conditioning and physically weighted sampling.
              </p>
              <p>
                The source claims superiority across all eight capabilities and
                matching lower bounds for competing architectures. This edition
                presents those statements as research claims to be scrutinized,
                not independently proven theorems or established empirical
                dominance.
              </p>
            </Section>

            <Section
              id="related-work"
              number="02"
              title="Where the proposal sits"
            >
              <h3>Learning-based AC-OPF</h3>
              <p>
                The manuscript organizes prior approaches around pointwise
                load-to-dispatch networks, physics-informed objectives,
                topology-aware graph models, and feasibility restoration. These
                strategies address different needs: a good regression fit does
                not automatically satisfy power balance, and a feasible
                prediction is not necessarily cost-optimal. A learned surrogate
                can therefore be useful as a warm start even when it cannot
                replace a solver outright.
              </p>
              <h3>Neural operators</h3>
              <p>
                A neural-operator layer combines a pointwise transform with an
                integral kernel over a domain. Fourier, graph, convolutional,
                and Laplace variants differ in how they parameterize that
                kernel. The function-space viewpoint aims to decouple
                representation from a single sampling resolution.
              </p>
              <Math
                formula={String.raw`h^{(\ell+1)}(x)=\sigma\!\left(W^{(\ell)}h^{(\ell)}(x)+\int_{\Omega}\kappa_\theta^{(\ell)}(x,y)h^{(\ell)}(y)\,dy\right)`}
                label="General neural-operator layer"
              />
              <h3>Boundary contraction and rational response</h3>
              <p>
                The manuscript attributes the complex-linear boundary operator
                and quadrature-aware contraction to{" "}
                <cite>Khan and Yao (2026)</cite>, in resonant acoustics, and the
                rational resonance layer to <cite>Zhang et al. (2026)</cite>,
                through RaPhy-PINO for rotating-blade forced response. These
                attributions are reproduced from the draft and have not been
                independently checked. Transfer from those settings to nonlinear
                AC-OPF is the research question, not an automatic consequence of
                analogy.
              </p>
              <p className="paper-reference-note">
                Citation status: the manuscript contains unresolved reference
                markers. Names are retained as supplied; bibliography entries,
                publication details, and literature links are{" "}
                <a href="#bibliography-note">pending</a>.
              </p>
            </Section>

            <Section
              id="problem"
              number="03"
              title="The nonlinear problem underneath"
            >
              <p>
                Let N be the number of buses and N<sub>G</sub> the number of
                generators. The input contains active and reactive demand,
                giving d = 2N real input dimensions. The decision vector
                contains active generation, reactive generation, voltage
                magnitudes, and angles. The manuscript sometimes writes p
                <sub>D</sub> for the full load input; its complex embedding
                combines both demand components.
              </p>
              <Math
                formula={String.raw`x=(p_G,q_G,v,\theta)\in\mathbb{R}^{2N_G+2N},\qquad V_i=v_i e^{j\theta_i},\quad S_i=p_{D,i}+jq_{D,i}`}
                label="Decision variables and complex embedding"
              />
              <h3>Power balance</h3>
              <p>
                With the bus admittance matrix Y<sub>bus</sub> = G + jB and
                generator-to-bus incidence C<sub>G</sub>, complex injection is
                voltage multiplied by conjugated current. This multiplication is
                central:{" "}
                <strong>
                  physical AC power injection is nonlinear in voltage
                </strong>
                , even though the current–voltage relation I = YV is linear.
              </p>
              <Math
                formula={String.raw`\begin{aligned}S_i^{\mathrm{inj}}(V)&=V_i\sum_{k=1}^{N}Y_{ik}^{*}V_k^{*},\\ S^{\mathrm{inj}}(V)&=\operatorname{diag}(V)\,\overline{Y_{\mathrm{bus}}V},\\ g(V;S)&=S^{\mathrm{inj}}(V)-(C_GS_G-S)=0\end{aligned}`}
                label="Nonlinear AC power-balance equations"
              />
              <p>
                The manuscript uses the power-flow Jacobian to describe
                sensitivity near singular operating points. A small minimum
                singular value signals ill-conditioning of the local power-flow
                equations. Calling Jacobian eigenvalues “modal frequencies,” as
                the draft does, requires a defined connection to a
                frequency-response model; a static AC-OPF problem does not
                establish that connection by itself.
              </p>
              <Math
                formula={String.raw`J_{\mathrm{PF}}=\begin{bmatrix}\partial P/\partial\theta&\partial P/\partial v\\ \partial Q/\partial\theta&\partial Q/\partial v\end{bmatrix}`}
                label="Power-flow Jacobian"
              />
              <h3>Cost and engineering limits</h3>
              <Math
                formula={String.raw`\begin{aligned}\min_x\quad &f(x)=\sum_{g=1}^{N_G}(a_gp_{G,g}^{2}+b_gp_{G,g}+c_g)\\ \text{subject to}\quad &g(V;S)=0,\quad h(x;p_D)\le0,\quad\theta_r=0\end{aligned}`}
                label="AC optimal power flow"
              />
              <Math
                formula={String.raw`\begin{gathered}p_G^{\min}\le p_G\le p_G^{\max},\quad q_G^{\min}\le q_G\le q_G^{\max},\\ v^{\min}\le v\le v^{\max},\quad |S_\ell(x)|\le\overline{S}_\ell\quad(\ell\in\mathcal{E})\end{gathered}`}
                label="Generator, voltage, and branch-flow constraints"
              />
              <p>
                The reference angle θ<sub>r</sub> removes the angle-offset
                ambiguity. The desired solution operator maps a compact load
                domain to an optimizer. Because AC-OPF is nonconvex, selecting a
                consistent reference solution and documenting solver failures
                are necessary parts of learning that map.
              </p>
              <Math
                formula={String.raw`\mathcal{G}:\mathcal{P}\to\mathcal{S},\quad p_D\mapsto x^{\mathrm{opf}}(p_D),\qquad\mathcal{L}(\mathcal{G}_\theta)=\mathbb{E}_{p_D\sim\mu}\|\mathcal{G}(p_D)-\mathcal{G}_\theta(p_D)\|^2`}
                label="Operator-learning objective"
              />
              <h3>Five assumptions, not five established facts</h3>
              <dl className="paper-assumptions">
                <div>
                  <dt>
                    A1 <span>Compact domain</span>
                  </dt>
                  <dd>
                    The load domain is a compact box with strictly positive,
                    finite lower and upper bounds.
                  </dd>
                </div>
                <div>
                  <dt>
                    A2 <span>Smooth bulk</span>
                  </dt>
                  <dd>
                    Within the bulk, the solution operator belongs to H
                    <sup>s</sup> for s &gt; 0, with a finite Sobolev norm
                    bounded by B<sub>s</sub>.
                  </dd>
                </div>
                <div>
                  <dt>
                    A3 <span>Localized discontinuity</span>
                  </dt>
                  <dd>
                    The binding set is assumed to be a finite union of smooth
                    codimension-one submanifolds, with transverse jump
                    magnitudes bounded by J<sub>max</sub>. An active-set change
                    does not automatically establish a jump of this kind.
                  </dd>
                </div>
                <div>
                  <dt>
                    A4 <span>Bounded variation</span>
                  </dt>
                  <dd>
                    The boundary contribution has a finite B<sup>0</sup>
                    <sub>1,∞</sub> Besov norm bounded by B<sub>v</sub>.
                  </dd>
                </div>
                <div className="paper-assumption-critical">
                  <dt>
                    A5 <span>Complex linearity</span>
                  </dt>
                  <dd>
                    The manuscript assumes complex superposition and homogeneity
                    of the solution operator with respect to boundary
                    excitation.
                  </dd>
                </div>
              </dl>
              <Math
                formula={String.raw`\mathcal{G}(\alpha S_1+\beta S_2)=\alpha\mathcal{G}(S_1)+\beta\mathcal{G}(S_2),\qquad\alpha,\beta\in\mathbb{C}`}
                label="Assumption A5 — as stated in the manuscript"
              />
              <div className="paper-callout" role="note">
                <p className="paper-eyebrow">IMPORTANT QUALIFICATION TO A5</p>
                <p>
                  <strong>
                    Complex-linearity is an architectural property;
                    applicability to the complete nonlinear AC-OPF map remains
                    an assumption requiring validation.
                  </strong>{" "}
                  The nonlinear expression V · conj(YV), engineering limits,
                  optimization, and active-set changes do not imply global
                  complex superposition. A linear excitation pathway or a local
                  linearized response must not be conflated with the global
                  nonlinear load-to-optimum operator.
                </p>
              </div>
              <h3>A bulk–boundary representation</h3>
              <p>
                For a smooth cutoff χ<sub>ε</sub> that transitions around the
                binding set, the manuscript constructs a smooth bulk part and a
                localized boundary part. This is its organizing representation
                for approximation analysis.
              </p>
              <Math
                formula={String.raw`\mathcal{G}_{\mathrm{bulk}}=\chi_\varepsilon\mathcal{G},\quad\mathcal{G}_{\mathrm{bdry}}=(1-\chi_\varepsilon)\mathcal{G},\quad\mathcal{G}=\mathcal{G}_{\mathrm{bulk}}+\mathcal{G}_{\mathrm{bdry}}`}
                label="Manuscript bulk–boundary decomposition"
              />
              <p>
                The source claims uniqueness and sharpness, Fourier decay in the
                bulk, and localized wavelet decay at the boundary. Those
                conclusions require review of the smoothness range, partition
                choice, and optimization regularity conditions. The
                decomposition formula is presented here without independently
                endorsing its claimed uniqueness or lower bounds.
              </p>
            </Section>

            <Section
              id="architecture"
              number="04"
              title="Three innovations. One contraction."
            >
              <p>
                The proposed architecture moves from a flattened dispatch
                predictor to a learned integral representation. Source
                coordinates, receiver coordinates, and quadrature weights define
                how an excitation is collected and redistributed. A rational
                response then conditions the learned coupling on the
                manuscript’s modal variable ω.
              </p>
              <div className="paper-innovation">
                <span className="paper-eyebrow">INNOVATION 01</span>
                <h3>Complex-linear boundary operator</h3>
                <Math
                  formula={String.raw`[\mathcal{G}_\theta(S)]_i=\sum_{m=1}^{M}\theta_m\Phi_m(x_i)\int_{\partial\Omega}\Psi_m(y)S(y)\,dy`}
                  label="Learned boundary-to-output contraction"
                />
                <p>
                  The basis at the source collects the excitation into M
                  coefficients; the receiver basis evaluates the response at x
                  <sub>i</sub>. If these bases and weights are independent of S,
                  the displayed expression is complex-linear in S and produces
                  zero at zero excitation. This establishes a property of the
                  displayed operator, not exact representation of nonlinear AC
                  power flow.
                </p>
              </div>
              <div className="paper-innovation">
                <span className="paper-eyebrow">INNOVATION 02</span>
                <h3>Rational resonance layer</h3>
                <Math
                  formula={String.raw`H_\theta(\omega)=\frac{\sum_{r=0}^{R_n}A_r(\theta)\omega^r}{\sum_{r=0}^{R_d}B_r(\theta)\omega^r}`}
                  label="Trainable rational frequency response"
                />
                <p>
                  A rational function can represent sharply varying response
                  near poles more directly than unconstrained spectral weights.
                  The manuscript proposes associating this structure with
                  power-flow modes. Useful deployment requires identifying the
                  modal quantities, controlling denominator singularities, and
                  testing whether the static-network embedding is physically
                  meaningful.
                </p>
              </div>
              <div className="paper-innovation">
                <span className="paper-eyebrow">INNOVATION 03</span>
                <h3>Quadrature-aware contraction</h3>
                <Math
                  formula={String.raw`\int_{\partial\Omega}\Psi_m(y)S(y)\,dy\;\approx\;\sum_{k=1}^{K}w_k\Psi_m(y_k)S(y_k)`}
                  label="Weighted sampling of the source domain"
                />
                <p>
                  Weights w<sub>k</sub> represent a measure rather than treating
                  every sample as an interchangeable vector entry. In principle,
                  this makes it possible to change sampling density while
                  approximating the same integral. Actual resolution invariance
                  still depends on quadrature accuracy, the chosen network
                  geometry, and the learned basis.
                </p>
              </div>
              <h3>The combined operator</h3>
              <Math
                formula={String.raw`[\mathcal{G}_\theta(S)]_i=\sum_{\ell=1}^{L}\sum_{m=1}^{M}\theta_{\ell,m}\Phi_{\ell,m}(x_i)H_{\ell,m}(\omega)\sum_{k=1}^{K}w_k\Psi_{\ell,m}(y_k)S(y_k)`}
                label="Resonant operator proposed in the manuscript"
              />
              <p>
                The draft adds a residual pathway for trainability and uses four
                operator layers in the comparison backbone. Here L denotes
                layers, M modes per layer, and K quadrature points. Exact
                complex-linearity of the full implementation depends on every
                excitation-dependent pathway, including lifting, activations,
                conditioning, and projection—not only on the final contraction.
              </p>
            </Section>

            <Section
              id="guarantees"
              number="05"
              title="Eight capabilities, made measurable"
            >
              <p>
                The manuscript’s strongest claims are organized around eight
                independently testable properties. Below, each formal metric is
                paired with the source’s proposed bound and its intended
                experiment. Constants C depend on assumptions and are not
                empirically established in the supplied draft.
              </p>
              <div className="paper-callout paper-quiet-callout" role="note">
                <p>
                  <strong>How to read the bounds.</strong> These formulas
                  reproduce the manuscript’s proposals; they are not
                  independently proven here. The source’s baseline lower bounds
                  and claimed separations need mathematical review and
                  matched-budget experimental evidence. None should be read as
                  unconditional dominance over all FNOs, GNOs, or MLPs.
                </p>
              </div>
              <p>
                For the approximation argument, the manuscript proposes bulk
                error at most C₁M<sup>−s/d</sup> and boundary error at most C′₁M
                <sup>−1/(2d)</sup>. Its comparison of the latter with M
                <sup>−s/d</sup> explicitly requires s ≤ 1/2. The subsequent
                mode-allocation argument produces the C1 rate below; its
                derivation and budget accounting remain proposed.
              </p>
              <div className="paper-capabilities">
                {capabilities.map(capability => (
                  <div
                    key={capability.id}
                    className="paper-capability"
                    id={`capability-${capability.id.toLowerCase()}`}
                  >
                    <div className="paper-capability-heading">
                      <span className="paper-capability-id">
                        {capability.id}
                      </span>
                      <h3>{capability.title}</h3>
                    </div>
                    <p>{capability.description}</p>
                    <Math
                      formula={capability.metric}
                      label={`${capability.id} · Formal metric`}
                    />
                    <Math
                      formula={capability.bound}
                      label={`${capability.id} · Proposed manuscript bound under assumptions`}
                    />
                    <p>{capability.claim}</p>
                    <p className="paper-experiment">
                      <span>ISOLATING EXPERIMENT</span>
                      {capability.experiment}
                    </p>
                  </div>
                ))}
              </div>
            </Section>

            <Section
              id="training"
              number="06"
              title="Learning with physical residuals"
            >
              <p>
                The proposed loss combines dispatch regression with
                equality-residual, inequality-violation, and
                voltage-stability-margin penalties. The margin target σ is the
                minimum singular value of the reference power-flow Jacobian. The
                input condition is denoted ξ in the loss, and B is the
                mini-batch size.
              </p>
              <Math
                formula={String.raw`\begin{aligned}\mathcal{L}(\theta)={}&\frac1B\sum_{n=1}^{B}\|\widehat{x}^{(n)}-x^{\star(n)}\|^2\\ &+\frac{\lambda_g}{B}\sum_{n=1}^{B}\|g(\widehat{x}^{(n)};\xi^{(n)})\|^2\\ &+\frac{\lambda_h}{B}\sum_{n=1}^{B}\|h_+(\widehat{x}^{(n)};\xi^{(n)})\|^2\\ &+\frac{\lambda_s}{B}\sum_{n=1}^{B}(\widehat{\sigma}^{(n)}-\sigma^{\star(n)})^2\end{aligned}`}
                label="Composite training objective"
              />
              <p>
                The source sets λ<sub>g</sub>, λ<sub>h</sub>, and λ<sub>s</sub>{" "}
                by grid search, but supplies no final numerical weights or
                search ranges. Physics terms encourage useful behavior; they do
                not certify feasible or globally optimal outputs. A complete
                report should also specify variable normalization and how the
                margin prediction is produced.
              </p>
              <div
                className="paper-table-wrap"
                role="region"
                aria-label="Training configuration, horizontally scrollable"
                tabIndex={0}
              >
                <table className="paper-table paper-training-table">
                  <caption>
                    Training configuration specified in the manuscript
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Parameter</th>
                      <th scope="col">Setting</th>
                    </tr>
                  </thead>
                  <tbody>
                    {training.map(([parameter, value]) => (
                      <tr key={parameter}>
                        <th scope="row">{parameter}</th>
                        <td>{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="paper-reference-note">
                Implementation caveat: the configuration lists GELU. Applying a
                nonlinear activation to an excitation-dependent pathway would
                generally break exact complex-linearity. The draft must clarify
                where activations operate and which part of the full model, if
                any, retains the A5 property.
              </p>
            </Section>

            <Section
              id="benchmarks"
              number="07"
              title="A five-system experimental design"
            >
              <p>
                The source specifies IEEE-14, IEEE-30, IEEE-57, IEEE-118, and
                IEEE-300. Each system has{" "}
                <strong>
                  6,000 training and 1,500 test instances per stress regime
                </strong>
                . These are protocol specifications, not evidence that the
                unfinished evaluation has been executed successfully.
              </p>
              <div
                className="paper-table-wrap"
                role="region"
                aria-label="IEEE benchmark systems, horizontally scrollable"
                tabIndex={0}
              >
                <table className="paper-table">
                  <caption>Dataset sizes per system, per stress regime</caption>
                  <thead>
                    <tr>
                      <th scope="col">System</th>
                      <th scope="col">Buses N</th>
                      <th scope="col">
                        Generators N<sub>G</sub>
                      </th>
                      <th scope="col">Train</th>
                      <th scope="col">Test</th>
                    </tr>
                  </thead>
                  <tbody>
                    {systems.map(([system, buses, generators]) => (
                      <tr key={system}>
                        <th scope="row">{system}</th>
                        <td>{buses}</td>
                        <td>{generators}</td>
                        <td>6,000</td>
                        <td>1,500</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3>Three load regimes</h3>
              <p>
                System-wide load scaling is combined with independent local
                perturbations of ±5%. The nominal regime uses a scale in [0.9,
                1.1], and the stressed regime uses [1.1, 1.3]. The near-limit
                regime targets proximity to the binding set; the supplied setup
                does not give a complete generation algorithm or a system-wide
                scaling interval for it.
              </p>
              <Math
                formula={String.raw`p_{D,i}^{(n)}=\alpha_{\mathrm{sys}}^{(n)}(1+\varepsilon_i^{(n)})p_{D,i}^{0},\qquad\varepsilon_i^{(n)}\sim\mathcal{U}(-0.05,0.05)`}
                label="Load perturbation procedure"
              />
              <p>
                The complex input includes reactive demand, but the displayed
                sampling procedure specifies active demand. Reactive-load
                coupling, rejected or infeasible samples, and validation-set
                construction need to be documented for replication.
              </p>
              <h3>Reference dispatch and comparable baselines</h3>
              <p>
                The manuscript specifies MATPOWER’s interior-point solver at a
                convergence tolerance of 10<sup>−6</sup> p.u.; its declarations
                identify MATPOWER 8.0. The minimum singular value of the
                power-flow Jacobian supplies the reference stability margin.
                These are numerical solver references, not global-optimality
                certificates for a nonconvex problem.
              </p>
              <div
                className="paper-table-wrap"
                role="region"
                aria-label="Model family parameter budgets, horizontally scrollable"
                tabIndex={0}
              >
                <table className="paper-table">
                  <caption>
                    Common lifting / four-layer operator stack / projection
                    backbone
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Architecture</th>
                      <th scope="col">Layers</th>
                      <th scope="col">Modes</th>
                      <th scope="col">Parameters</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Resonant NO · all three innovations</th>
                      <td>4</td>
                      <td>64</td>
                      <td>1.26M</td>
                    </tr>
                    <tr>
                      <th scope="row">Resonant NO · complex-linear only</th>
                      <td>4</td>
                      <td>64</td>
                      <td>1.22M</td>
                    </tr>
                    <tr>
                      <th scope="row">Fourier NO</th>
                      <td>4</td>
                      <td>64</td>
                      <td>1.24M</td>
                    </tr>
                    <tr>
                      <th scope="row">Graph NO</th>
                      <td>4</td>
                      <td>64</td>
                      <td>1.21M</td>
                    </tr>
                    <tr>
                      <th scope="row">Pointwise MLP</th>
                      <td>4</td>
                      <td>—</td>
                      <td>1.19M</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                The proposed comparison keeps model sizes close and includes a
                complex-linear-only ablation. The draft specifies a fixed seed
                across initialization, data generation, and training. Its
                unfinished results template instead asks for multiple
                independent seeds and mean ± standard deviation; the final
                report must settle that protocol and disclose the hardware.
              </p>
            </Section>

            <Section
              id="results"
              number="08"
              title="What the source does—and does not—show"
            >
              <div className="paper-results-status">
                <span className="paper-status-dot" />
                <span>
                  UNFINISHED RESULTS / EXPERIMENTAL VALIDATION PENDING
                </span>
              </div>
              <p>
                The abstract and conclusion describe empirical confirmation, but
                the supplied <em>Results and Discussion</em> section contains
                explicit placeholders for values, seeds, data splits, hardware,
                statistical tests, p-values, and interpretations. Those
                placeholders cannot substantiate the claimed improvements or
                agreement between predicted and measured constants.
              </p>
              <div
                className="paper-reported-comparison"
                aria-label="Unverified manuscript-reported error comparison"
              >
                <div>
                  <span className="paper-eyebrow">RESONANT NO</span>
                  <strong>0.18</strong>
                  <span>Manuscript-reported error</span>
                </div>
                <span className="paper-comparison-divider" aria-hidden="true">
                  /
                </span>
                <div>
                  <span className="paper-eyebrow">STRONGEST BASELINE</span>
                  <strong>0.37</strong>
                  <span>Manuscript-reported error</span>
                </div>
              </div>
              <p className="paper-reference-note">
                The source calls these mean complex relative errors. The
                strongest baseline, aggregation details, confidence intervals,
                and underlying measurements are not verified by the unfinished
                results. This display is not a completed benchmark chart.
              </p>
              <h3>Evidence needed before operational conclusions</h3>
              <ul className="paper-list">
                <li>
                  <strong>Predictive performance:</strong> completed per-system
                  and per-regime errors, including voltage, generation, phase,
                  and objective-cost gaps on identical test scenarios.
                </li>
                <li>
                  <strong>Feasibility:</strong> power-balance residuals and
                  constraint violations reported separately from regression
                  error, with restoration costs if used.
                </li>
                <li>
                  <strong>Robustness:</strong> held-out modal regions, topology
                  changes, and near-limit loads, with failures and
                  counterexamples retained.
                </li>
                <li>
                  <strong>Efficiency and uncertainty:</strong> hardware-specific
                  latency and clearly defined calibration events, followed by
                  independent seeds, uncertainty estimates, and justified
                  statistical comparisons.
                </li>
              </ul>
              <p>
                No completed numerical results, significance claims, or missing
                literature benchmarks have been invented for this edition. The
                manuscript’s own unfinished discussion appropriately says the
                goal is to establish when the representation is beneficial,
                rather than presume uniform superiority.
              </p>
            </Section>

            <Section
              id="open-problems"
              number="09"
              title="Three gaps still open"
            >
              <p>
                The conclusion names three unresolved mathematical gaps. The
                supplied manuscript does not contain the fully developed
                open-problems section promised in its introduction. The
                explanations below interpret those named gaps in the context of
                the displayed architecture; they are not missing proofs or
                additional manuscript results.
              </p>
              <div className="paper-open-problem">
                <span className="paper-eyebrow">OPEN GAP 01</span>
                <h3>Resonance truncation</h3>
                <p>
                  A finite set of retained modes can miss weakly represented or
                  sharply varying behavior. The source includes a
                  resonance-truncation error term but does not close it with a
                  validated bound. The open question is how to select modes and
                  control discarded modal contributions, especially near
                  difficult operating points.
                </p>
              </div>
              <div className="paper-open-problem">
                <span className="paper-eyebrow">OPEN GAP 02</span>
                <h3>Quadrature accuracy</h3>
                <p>
                  Coordinate-based evaluation still approximates an integral
                  using finitely many points. The gap is a reliable connection
                  between sampling, weights, learned-basis regularity, and
                  prediction error on irregular networks. Increasing resolution
                  cannot be treated as harmless unless the quadrature
                  approximation remains controlled.
                </p>
              </div>
              <div className="paper-open-problem">
                <span className="paper-eyebrow">OPEN GAP 03</span>
                <h3>Certified complex-linearity</h3>
                <p>
                  A contraction may be linear in excitation while the full
                  learned pipeline is not. Certification must identify the exact
                  map, domain, and conditions under which superposition is
                  preserved, and then determine whether that property is useful
                  for a nonlinear AC-OPF target. It cannot be used as a
                  certificate that physical nonlinear power injection is
                  globally linear.
                </p>
              </div>
              <h3>Beyond the present scope</h3>
              <p>
                The manuscript proposes tighter approximation bounds that
                exploit low-rank structure, extension to{" "}
                <strong>multi-period and security-constrained AC-OPF</strong>, a
                unified community benchmark, and validation on real transmission
                networks with <strong>more than 1,000 buses</strong>. These are
                future directions, not demonstrated capabilities of the
                five-system draft.
              </p>
            </Section>

            <Section
              id="conclusion"
              number="10"
              title="A structured proposal, not a closed case"
            >
              <p>
                The manuscript brings together three useful representational
                ideas: a complex-linear excitation contraction, a rational modal
                response, and weighted integration over coordinates. Its
                bulk–boundary viewpoint and eight-metric experimental framework
                offer a concrete way to ask whether this structure helps learned
                AC-OPF surrogates.
              </p>
              <p>
                The key distinction remains between architecture and physics.
                Exact complex-linearity of a chosen layer does not establish
                complex-linearity of the nonlinear constrained optimization map.
                Likewise, proposed approximation bounds are not empirical
                guarantees, and an abstract-level comparison is not a substitute
                for completed results.
              </p>
              <p>
                The next step is to reconcile the assumptions with the complete
                implementation, review the mathematical derivations, and supply
                reproducible, capability-isolating evidence. Until then, this
                work is best read as a research proposal with a specified
                benchmark plan and clearly unresolved validation requirements.
              </p>
            </Section>

            <Section
              id="declarations"
              number="11"
              title="Declarations & source notes"
            >
              <p className="paper-reference-note">
                The following declarations are reproduced in substance from the
                supplied manuscript and are statements by the authors.
              </p>
              <dl className="paper-declarations">
                <div>
                  <dt>Funding</dt>
                  <dd>
                    The authors received no specific funding for this work.
                  </dd>
                </div>
                <div>
                  <dt>Competing interests</dt>
                  <dd>
                    The authors declare no known competing financial interests
                    or personal relationships that could have appeared to
                    influence the work.
                  </dd>
                </div>
                <div>
                  <dt>Ethics & participation</dt>
                  <dd>
                    Ethics approval and consent to participate: not applicable.
                  </dd>
                </div>
                <div>
                  <dt>Consent for publication</dt>
                  <dd>
                    All authors have reviewed the manuscript and provided
                    consent for publication.
                  </dd>
                </div>
                <div>
                  <dt>Data availability</dt>
                  <dd>
                    The authors state that benchmark datasets were generated
                    using MATPOWER 8.0 on standard IEEE systems and are
                    available from the corresponding author upon reasonable
                    request.
                  </dd>
                </div>
                <div>
                  <dt>Code availability</dt>
                  <dd>
                    The authors state that reference implementations of the
                    resonant NO, Fourier NO, graph NO, pointwise MLP, capability
                    metrics, and training pipeline are available from the
                    corresponding author upon reasonable request. No public
                    repository is supplied in the manuscript.
                  </dd>
                </div>
                <div>
                  <dt>Supplementary information & materials</dt>
                  <dd>Not applicable.</dd>
                </div>
                <div>
                  <dt>R. M. Yousefi</dt>
                  <dd>
                    Conceptualization, methodology, software, investigation,
                    validation, formal analysis, writing—original draft, and
                    writing—review & editing.
                  </dd>
                </div>
                <div>
                  <dt>A. S. Dobakhshari</dt>
                  <dd>
                    Supervision, methodology, validation, writing—review &
                    editing, and project administration.
                  </dd>
                </div>
              </dl>
              <div
                id="bibliography-note"
                className="paper-callout paper-quiet-callout"
                role="note"
              >
                <p className="paper-eyebrow">REFERENCES PENDING BIBLIOGRAPHY</p>
                <p>
                  The source points to <code>sn-bibliography</code> and includes
                  unresolved citation placeholders. This edition does not invent
                  bibliography entries, DOIs, or literature URLs. Named
                  citations above are manuscript attributions only.
                </p>
              </div>
              <p className="paper-source-note">
                Source basis: manuscript lines 57–541 and 1077–1108. The
                unfinished results at lines 620–1074 are identified as
                placeholders, not treated as verified findings. Explanatory
                wording is condensed for web reading; the original LaTeX remains
                the authoritative supplied source.
              </p>
              <a
                className="paper-bottom-download"
                href="/paper/sn-article.tex"
                download="sn-article.tex"
              >
                <ArrowDownToLine size={18} aria-hidden="true" />
                <span>
                  Download original manuscript
                  <span>LaTeX source · sn-article.tex</span>
                </span>
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </Section>
          </article>
          <footer className="paper-footer">
            <a href="/">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to overview
            </a>
            <a href="#paper-title">
              Back to top
              <ArrowUp size={15} aria-hidden="true" />
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}
