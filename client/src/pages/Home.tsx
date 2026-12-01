import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileText,
  GitBranch,
  Github,
  Layers3,
  Menu,
  Pause,
  Play,
  RotateCcw,
  Waves,
  X,
  Braces,
  Network,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  CircleHelp,
  Zap,
} from "lucide-react";
import { ResonanceSurface, ResponseChart } from "@/components/ScientificVisual";
import { MathBlock } from "@/components/Math";
import { toast } from "sonner";

const capabilities = [
  {
    code: "C1",
    name: "Cross-resolution representation",
    detail:
      "Learn an operator, not a fixed-size vector. Coordinate-based inputs and quadrature weights are intended to let the same model transfer across discretizations.",
    metric: String.raw`\rho_{\mathrm{res}}(r,r_0)=\frac{\|\mathcal{G}_\theta^r-\mathcal{G}\|_{L^2}}{\|\mathcal{G}_\theta^{r_0}-\mathcal{G}\|_{L^2}}`,
    experiment:
      "Train at a reference resolution r₀. Evaluate at 0.5r₀, r₀, and 2r₀, using the same physical problem.",
  },
  {
    code: "C2",
    name: "Spectral fidelity",
    detail:
      "Evaluate how well the learned response preserves complex-valued frequency content, rather than looking only at a pointwise prediction error.",
    metric: String.raw`\epsilon_{\mathrm{spec}}=\frac{\|\widehat{\mathcal{G}}_\theta-\widehat{\mathcal{G}}\|_{L^2}}{\|\widehat{\mathcal{G}}\|_{L^2}}`,
    experiment:
      "Compute complex relative error over the full frequency range. Spectral normalization and resolution still need to be finalized in the results protocol.",
  },
  {
    code: "C3",
    name: "Resonance generalization",
    detail:
      "Investigate prediction near modal response peaks. The rational layer embeds a resonance-shaped transfer function into the architecture.",
    metric: String.raw`\rho_{\mathrm{resonance}}=\frac{\|\mathcal{G}_\theta(\omega_r)-\mathcal{G}(\omega_r)\|}{\|\mathcal{G}_\theta(\omega_0)-\mathcal{G}(\omega_0)\|}`,
    experiment:
      "Train on non-resonance frequencies and test on resonance frequencies. A dynamical interpretation of the steady-state AC-OPF map requires validation.",
  },
  {
    code: "C4",
    name: "Topology generalization",
    detail:
      "Test whether the coordinate-based operator remains useful when transmission lines are removed and the underlying network changes.",
    metric: String.raw`\rho_{\mathrm{topo}}=\frac{\|\mathcal{G}_\theta^{G}-\mathcal{G}_{G'}\|_{L^2}}{\|\mathcal{G}_\theta^{G}-\mathcal{G}_{G}\|_{L^2}}`,
    experiment:
      "Train on the base topology. Test perturbed topologies with κ ∈ {1, 3, 5, 10} removed edges, as proposed in the manuscript.",
  },
  {
    code: "C5",
    name: "Operating-regime generalization",
    detail:
      "Probe the difficult region near binding constraints, where the load-to-dispatch map changes its active set and can lose smoothness.",
    metric: String.raw`\rho_{\mathrm{reg}}(\varepsilon)=\frac{\sup_{p_D\in\mathcal{P}_{\mathrm{lim}}(\varepsilon)}\|\mathcal{G}_\theta(p_D)-\mathcal{G}(p_D)\|}{\sup_{p_D\in\mathcal{P}_{\mathrm{nom}}}\|\mathcal{G}_\theta(p_D)-\mathcal{G}(p_D)\|}`,
    experiment:
      "Evaluate near-limit conditions at distances ε ∈ {0.01, 0.02, 0.05, 0.10} from the binding set.",
  },
  {
    code: "C6",
    name: "Physics consistency",
    detail:
      "Accuracy alone does not establish feasibility. Check power balance and operating inequalities separately against a defined tolerance.",
    metric: String.raw`\mathrm{Feas}=\frac{1}{N_{\mathrm{te}}}\sum_n\mathbf{1}\!\left[\|g_n\|_\infty\le\tau,\;\|(h_n)_+\|_\infty\le\tau\right]`,
    experiment:
      "Use equality and inequality residuals on the test set, with τ = 10⁻³ p.u. Compare feasibility separately from regression error.",
  },
  {
    code: "C7",
    name: "Uncertainty calibration",
    detail:
      "Check whether model confidence corresponds to observed prediction quality. The proposed experiment uses an ensemble of five operators.",
    metric: String.raw`\mathrm{ECE}=\sum_{m=1}^{M_b}\frac{|B_m|}{N_{\mathrm{te}}}|\mathrm{acc}(B_m)-\mathrm{conf}(B_m)|`,
    experiment:
      "Train five ensemble members and evaluate binned expected calibration error. The confidence and accuracy definitions must be fixed for the regression task.",
  },
  {
    code: "C8",
    name: "Real-time inference",
    detail:
      "Measure the time required for each prediction. Report inference separately from any external solver or feasibility-restoration procedure.",
    metric: String.raw`T_{\mathrm{RNO}}=\frac{1}{N_{\mathrm{te}}}\sum_n t_{\mathrm{inf}}(p_D^{(n)})`,
    experiment:
      "Measure wall-clock single-scenario latency across network sizes on consistent hardware. Timing data and hardware details are pending.",
  },
];

const innovations = [
  {
    number: "01",
    title: "Complex-linear boundary operator",
    short: "Preserve structure. Learn the mapping.",
    description:
      "Learned source and receiver bases couple through an explicitly complex-linear contraction, preserving superposition within the boundary operator.",
    icon: Braces,
    formula: String.raw`[\mathcal{G}_\theta(S)]_i=\sum_{m=1}^{M}\theta_m\Phi_m(x_i)\int_{\partial\Omega}\Psi_m(y)S(y)\,dy`,
    detail:
      "The excitation enters linearly, so the boundary block preserves complex superposition, homogeneity, and zero response to zero excitation. This is an architectural property; extending it to the full nonlinear AC-OPF solution map remains a manuscript assumption, not an established physical law.",
  },
  {
    number: "02",
    title: "Rational resonance layer",
    short: "Put the physics in the frequency response.",
    description:
      "A trainable rational transfer function introduces modal response structure, instead of relying on generic spectral weights alone.",
    icon: Waves,
    formula: String.raw`H_\theta(\omega)=\frac{\sum_{r=0}^{R_n}A_r(\theta)\omega^r}{\sum_{r=0}^{R_d}B_r(\theta)\omega^r}`,
    detail:
      "The numerator and denominator model a rational frequency response. The manuscript proposes conditioning this layer on the power-flow Jacobian's modal structure. The precise connection between steady-state Jacobian singularity and dynamical resonance needs experimental and mathematical validation.",
  },
  {
    number: "03",
    title: "Quadrature-aware contraction",
    short: "Physical coordinates. Not flattened vectors.",
    description:
      "Weighted sampling represents the boundary integral through positions and quadrature weights, supporting cross-resolution operator learning.",
    icon: Network,
    formula: String.raw`\int_{\partial\Omega}\Psi_m(y)S(y)\,dy\approx\sum_{k=1}^{K}w_k\Psi_m(y_k)S(y_k)`,
    detail:
      "The contraction uses physical sample locations yₖ and weights wₖ. The intent is to approximate a function-space integral rather than depend on a single flattened bus vector. Transfer quality still depends on the geometry, quadrature scheme, and accuracy of the learned basis.",
  },
];

const systems = [
  { name: "IEEE-14", buses: 14, generators: 5 },
  { name: "IEEE-30", buses: 30, generators: 6 },
  { name: "IEEE-57", buses: 57, generators: 7 },
  { name: "IEEE-118", buses: 118, generators: 54 },
  { name: "IEEE-300", buses: 300, generators: 69 },
];
const citation =
  "R. M. Yousefi and A. S. Dobakhshari. Resonant Neural Operators for AC Optimal Power Flow: A Complex-Linear Framework for Frequency-Domain Power System Learning. University of Guilan. Manuscript; publication details pending.";

function Logo() {
  return (
    <a className="brand" href="/" aria-label="Resonant home">
      <span className="brand-mark">
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M1 15h4l3-8 5 17 5-21 4 12h5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>
        resonant<span className="brand-sub">NEURAL OPERATORS</span>
      </span>
    </a>
  );
}

export default function Home() {
  const reduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [innovation, setInnovation] = useState(0);
  const [capability, setCapability] = useState(0);
  const [benchTab, setBenchTab] = useState("systems");
  const [frequency, setFrequency] = useState(0.9);
  const [damping, setDamping] = useState(0.12);
  const [system, setSystem] = useState("IEEE-14");
  const [regime, setRegime] = useState("Nominal");
  const [playing, setPlaying] = useState(true);
  const [heroPaused, setHeroPaused] = useState(false);
  const [modal, setModal] = useState<
    "github" | "integration" | "citation" | null
  >(null);
  const [activeSection, setActiveSection] = useState("research");

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-10% 0px -65% 0px" }
    );
    document
      .querySelectorAll("main section[id]")
      .forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = document.querySelector<HTMLElement>(".modal");
    const focusables = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'button, a[href], input, select, textarea, [tabindex="0"]'
        ) || []
      );
    focusables()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(null);
      if (event.key === "Tab") {
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [modal]);

  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(citation);
      toast.success("Citation copied to clipboard");
    } catch {
      toast.error(
        "Clipboard unavailable. You can select the citation text to copy it."
      );
      setModal("citation");
    }
  }
  function downloadConfig() {
    const data = {
      kind: "illustrative-concept-configuration",
      not_ac_opf_simulation: true,
      system,
      regime,
      normalized_frequency: frequency,
      damping_ratio: damping,
      python_implementation: "pending",
      experimental_results: null,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "resonant-concept-config.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Illustration configuration downloaded");
  }
  const reveal = {
    initial: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.65 },
  };
  const navLinks = [
    ["research", "Research"],
    ["methodology", "Methodology"],
    ["benchmarks", "Benchmarks"],
    ["playground", "Playground"],
  ];

  return (
    <div className="site-shell">
      <a className="skip-link" href="#research">
        Skip to research
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Logo />
          <nav
            className={mobileOpen ? "main-nav is-open" : "main-nav"}
            aria-label="Main navigation"
          >
            {navLinks.map(([id, label]) => (
              <a
                key={id}
                className={activeSection === id ? "active" : ""}
                href={`#${id}`}
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>
          <button className="github-button" onClick={() => setModal("github")}>
            <Github size={16} />
            <span>GitHub</span>
            <span className="soon-dot" />
            <ArrowUpRight size={13} />
          </button>
          <button
            className="mobile-toggle"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero section-wrap" id="research">
          <div className="hero-topline">
            <span className="eyebrow">
              POWER SYSTEMS <span className="eyebrow-cross">×</span> OPERATOR
              LEARNING
            </span>
            <span className="project-status">
              <span /> A RESEARCH PROJECT
            </span>
          </div>
          <div className="hero-main">
            <motion.div
              className="hero-copy"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1>
                Power flow.
                <br />
                <em>In resonance.</em>
              </h1>
              <p className="hero-subtitle">
                Resonant Neural Operators for
                <br className="desktop-br" /> AC Optimal Power Flow
              </p>
              <p className="hero-description">
                A complex-linear framework for frequency-domain power system
                learning. Built around the structure of the physics—not just the
                data.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#methodology">
                  Explore the research <ArrowRight size={17} />
                </a>
                <a className="button button-text" href="/article">
                  <BookOpen size={16} /> Read the paper{" "}
                  <ArrowUpRight size={15} />
                </a>
                <a
                  className="button button-text"
                  href={`${import.meta.env.BASE_URL}ev-charging`}
                >
                  <Zap size={16} /> EV charging research{" "}
                  <ArrowUpRight size={15} />
                </a>
              </div>
              <div className="author-line">
                <div className="author-monogram">
                  RY<span>AD</span>
                </div>
                <div>
                  <span className="author-names">
                    R. M. Yousefi <span>&</span> A. S. Dobakhshari
                  </span>
                  <span className="author-affiliation">
                    University of Guilan · Rasht, Iran
                  </span>
                </div>
              </div>
            </motion.div>
            <div className="hero-art">
              <div className="visual-corner">
                FIG. 01 <span>RESONANCE LANDSCAPE</span>
              </div>
              <ResonanceSurface paused={heroPaused} />
              <div className="visual-bottom">
                <span>
                  <span className="live-dot" /> ILLUSTRATIVE FREQUENCY RESPONSE
                </span>
                <button
                  aria-label={
                    heroPaused
                      ? "Resume resonance animation"
                      : "Pause resonance animation"
                  }
                  onClick={() => setHeroPaused(!heroPaused)}
                >
                  {heroPaused ? <Play size={13} /> : <Pause size={13} />}
                </button>
              </div>
            </div>
          </div>
          <div className="hero-tags">
            <span>
              <Check size={12} /> COMPLEX-LINEAR BLOCK
            </span>
            <span>
              <Check size={12} /> RESONANCE-CONDITIONED
            </span>
            <span>
              <Check size={12} /> QUADRATURE-AWARE
            </span>
            <a href="#overview">
              SCROLL TO DISCOVER <ArrowDown size={13} />
            </a>
          </div>
        </section>

        <div className="stats-strip">
          <div className="section-wrap stats-inner">
            {[
              ["03", "Architectural innovations"],
              ["08", "Capability metrics"],
              ["05", "IEEE benchmark systems"],
              ["14–300", "Buses in the study"],
            ].map(([value, label]) => (
              <div key={label} className="stat">
                <span>{value}</span>
                <p>{label}</p>
              </div>
            ))}
          </div>
        </div>

        <motion.section
          {...reveal}
          className="section-wrap overview-section"
          id="overview"
        >
          <div className="section-kicker">
            <span className="index-no">01 /</span> THE RESEARCH
          </div>
          <div className="overview-layout">
            <h2>
              Learning the operator.
              <br />
              <span>Respecting its structure.</span>
            </h2>
            <div className="overview-copy">
              <p>
                Optimal power flow sits at the heart of electricity-grid
                operation. The challenge is not solving one operating point—it
                is learning the entire mapping from changing demand to an
                optimal dispatch.
              </p>
              <p>
                This manuscript proposes a resonant neural operator that brings
                together complex-valued boundary learning, rational frequency
                response, and physical quadrature. Its aim: a surrogate that is
                sensitive to both smooth behavior and difficult near-limit
                conditions.
              </p>
              <a className="inline-link" href="/article">
                Read the full mathematical framework <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <div className="manuscript-note">
            <FileText size={16} />
            <p>
              <strong>Research in progress.</strong> The supplied manuscript
              contains proposed guarantees and unfinished results tables.
              Experimental claims remain pending verification; visuals on this
              site are conceptual.
            </p>
          </div>
        </motion.section>

        <section className="section-wrap methodology-section" id="methodology">
          <motion.div {...reveal} className="section-heading">
            <div>
              <div className="section-kicker">
                <span className="index-no">02 /</span> METHODOLOGY
              </div>
              <h2>
                Three ideas. <span>One operator.</span>
              </h2>
            </div>
            <p>
              A structure-aware architecture for
              <br /> complex, frequency-domain learning.
            </p>
          </motion.div>
          <div className="innovation-cards">
            {innovations.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.number}
                  className={`innovation-card ${innovation === index ? "selected" : ""}`}
                  onClick={() => setInnovation(index)}
                  aria-pressed={innovation === index}
                >
                  <div className="innovation-top">
                    <span>{item.number}</span>
                    <Icon size={25} strokeWidth={1.3} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="innovation-bottom">
                    EXPLORE THE COMPONENT <ArrowUpRight size={15} />
                  </div>
                </button>
              );
            })}
          </div>
          <div className="method-detail" aria-live="polite">
            <div className="method-detail-copy">
              <span className="eyebrow">
                INSIDE THE ARCHITECTURE / {innovations[innovation].number}
              </span>
              <h3>{innovations[innovation].short}</h3>
              <p>{innovations[innovation].detail}</p>
            </div>
            <div className="method-equation">
              <MathBlock
                formula={innovations[innovation].formula}
                label="Proposed formulation · manuscript §4.1"
              />
            </div>
          </div>
          <div
            className="architecture-flow"
            aria-label="Architecture: complex demand, source basis, quadrature, resonance layer, receiver basis, predicted dispatch"
          >
            <span className="flow-label">THE FORWARD PATH</span>
            <div className="flow-nodes">
              <div>
                <span className="flow-symbol">S ∈ ℂᴺ</span>
                <span>Complex demand</span>
              </div>
              <ArrowRight className="flow-arrow" size={18} />
              <div>
                <Layers3 size={23} />
                <span>Source basis</span>
              </div>
              <ArrowRight className="flow-arrow" size={18} />
              <div>
                <span className="flow-symbol">∑ wₖ</span>
                <span>Quadrature</span>
              </div>
              <ArrowRight className="flow-arrow" size={18} />
              <div className="resonance-node">
                <Waves size={25} />
                <span>Resonance layer</span>
              </div>
              <ArrowRight className="flow-arrow" size={18} />
              <div>
                <Layers3 size={23} />
                <span>Receiver basis</span>
              </div>
              <ArrowRight className="flow-arrow" size={18} />
              <div>
                <span className="flow-symbol">x̂</span>
                <span>Predicted dispatch</span>
              </div>
            </div>
          </div>
        </section>

        <section className="capability-section" id="capabilities">
          <div className="section-wrap">
            <motion.div {...reveal} className="section-heading">
              <div>
                <div className="section-kicker">
                  <span className="index-no">03 /</span> CAPABILITIES
                </div>
                <h2>
                  Beyond a single <span>accuracy score.</span>
                </h2>
              </div>
              <p>
                Eight proposed evaluation lenses.
                <br /> Select a capability to inspect its metric.
              </p>
            </motion.div>
            <div className="capability-layout">
              <div
                className="capability-list"
                role="tablist"
                aria-label="Capability metrics"
              >
                {capabilities.map((c, index) => (
                  <button
                    key={c.code}
                    id={`cap-tab-${index}`}
                    role="tab"
                    aria-selected={capability === index}
                    aria-controls="capability-panel"
                    onClick={() => setCapability(index)}
                    className={capability === index ? "selected" : ""}
                    onKeyDown={event => {
                      if (
                        event.key === "ArrowDown" ||
                        event.key === "ArrowUp"
                      ) {
                        event.preventDefault();
                        const next =
                          (capability +
                            (event.key === "ArrowDown" ? 1 : -1) +
                            capabilities.length) %
                          capabilities.length;
                        setCapability(next);
                        document.getElementById(`cap-tab-${next}`)?.focus();
                      }
                    }}
                  >
                    <span>{c.code}</span>
                    {c.name}
                    <ArrowUpRight size={16} />
                  </button>
                ))}
              </div>
              <div
                id="capability-panel"
                className="capability-detail"
                role="tabpanel"
                aria-labelledby={`cap-tab-${capability}`}
              >
                <div className="capability-panel-top">
                  <span className="eyebrow">
                    CAPABILITY {capabilities[capability].code}
                  </span>
                  <ShieldCheck size={27} strokeWidth={1.2} />
                </div>
                <h3>{capabilities[capability].name}</h3>
                <p>{capabilities[capability].detail}</p>
                <MathBlock
                  formula={capabilities[capability].metric}
                  label="Formal metric from the manuscript"
                />
                <div className="experiment">
                  <span className="eyebrow">PROPOSED EXPERIMENT</span>
                  <p>{capabilities[capability].experiment}</p>
                </div>
                <span className="pending-label">
                  <span /> EMPIRICAL VALIDATION PENDING
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="section-wrap benchmark-section" id="benchmarks">
          <motion.div {...reveal} className="section-heading">
            <div>
              <div className="section-kicker">
                <span className="index-no">04 /</span> THE BENCHMARK
              </div>
              <h2>
                From 14 buses <span>to 300.</span>
              </h2>
            </div>
            <p>
              Five IEEE test systems.
              <br /> Three operating-stress regimes.
            </p>
          </motion.div>
          <div
            className="benchmark-tabs"
            role="tablist"
            aria-label="Benchmark views"
          >
            {[
              ["systems", "Benchmark systems"],
              ["training", "Training configuration"],
              ["results", "Experimental results"],
            ].map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={benchTab === key}
                aria-controls="benchmark-panel"
                id={`bench-${key}`}
                className={benchTab === key ? "active" : ""}
                onClick={() => setBenchTab(key)}
              >
                {label}
                {key === "results" && <span className="tab-dot" />}
              </button>
            ))}
          </div>
          <div
            id="benchmark-panel"
            role="tabpanel"
            aria-labelledby={`bench-${benchTab}`}
          >
            {benchTab === "systems" && (
              <>
                <div className="table-scroll">
                  <table className="benchmark-table">
                    <thead>
                      <tr>
                        <th>TEST SYSTEM</th>
                        <th>BUSES</th>
                        <th>GENERATORS</th>
                        <th>TRAIN / REGIME</th>
                        <th>TEST / REGIME</th>
                        <th>SCALE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {systems.map(s => (
                        <tr key={s.name}>
                          <td>
                            <Network size={16} />
                            {s.name}
                          </td>
                          <td>{s.buses}</td>
                          <td>{s.generators}</td>
                          <td>6,000</td>
                          <td>1,500</td>
                          <td>
                            <span className="scale-bar">
                              <span
                                style={{
                                  width: `${12 + (s.buses / 300) * 88}%`,
                                }}
                              />
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="table-footnote">
                  Dataset sizes are specified in the manuscript per system and
                  per stress regime. Validation split is not finalized.
                </p>
                <div className="regime-cards">
                  <div>
                    <span className="regime-number">I</span>
                    <h4>Nominal</h4>
                    <p>
                      System load multiplier <strong>0.9–1.1</strong>
                    </p>
                  </div>
                  <div>
                    <span className="regime-number">II</span>
                    <h4>Stressed</h4>
                    <p>
                      System load multiplier <strong>1.1–1.3</strong>
                    </p>
                  </div>
                  <div>
                    <span className="regime-number">III</span>
                    <h4>Near-limit</h4>
                    <p>
                      Operating points near <strong>binding constraints</strong>
                    </p>
                  </div>
                </div>
                <p className="table-footnote">
                  Local load perturbation: ±5%. Reference solutions: MATPOWER
                  interior-point solver, tolerance 10⁻⁶ p.u.
                </p>
              </>
            )}
            {benchTab === "training" && (
              <div className="training-grid">
                {[
                  ["Framework", "PyTorch 2.0"],
                  ["Optimizer", "Adam"],
                  ["Learning rate", "10⁻³ → 10⁻⁵"],
                  ["Schedule", "Cosine decay"],
                  ["Batch size", "64"],
                  ["Maximum epochs", "300"],
                  ["Early stopping", "20 epochs"],
                  ["Weight decay", "10⁻⁴"],
                  ["Resonant layers", "4"],
                  ["Modes per layer", "16 / 32 / 64"],
                  ["Quadrature points", "32"],
                  ["Rational order", "4 / 4"],
                  ["Activation", "GELU"],
                  ["Ensemble size (C7)", "5"],
                  ["Full RNO parameters", "1.26M"],
                  ["Baseline range", "1.19M–1.24M"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
                <p className="table-footnote">
                  Manuscript configuration, not a completed training run. A
                  numeric seed, hardware configuration, and repeated-run
                  statistics are still pending.
                </p>
              </div>
            )}
            {benchTab === "results" && (
              <div className="results-view">
                <div className="results-note">
                  <CircleHelp size={25} />
                  <div>
                    <h3>Experiments are not connected yet.</h3>
                    <p>
                      The manuscript's results tables contain placeholders. The
                      abstract reports complex relative error of 0.18 versus
                      0.37 for a baseline, but the supplied experimental section
                      does not establish these values. They are
                      manuscript-reported claims, not verified site results.
                    </p>
                  </div>
                </div>
                <div className="table-scroll">
                  <table className="benchmark-table">
                    <thead>
                      <tr>
                        <th>SYSTEM</th>
                        <th>RMSE</th>
                        <th>MAE</th>
                        <th>COST GAP</th>
                        <th>FEASIBILITY</th>
                        <th>LATENCY</th>
                      </tr>
                    </thead>
                    <tbody>
                      {systems.map(s => (
                        <tr key={s.name}>
                          <td>{s.name}</td>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <td key={i}>
                              <span className="result-pending">—</span>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <span className="pending-label">
                  <span /> AWAITING SIMULATION OUTPUTS & REPRODUCIBLE
                  MEASUREMENTS
                </span>
              </div>
            )}
          </div>
        </section>

        <section className="playground-section" id="playground">
          <div className="section-wrap">
            <motion.div {...reveal} className="section-heading">
              <div>
                <div className="section-kicker">
                  <span className="index-no">05 /</span> INTERACTIVE EXPLORER
                </div>
                <h2>
                  A feel for <em>resonance.</em>
                </h2>
              </div>
              <span className="concept-badge">
                <span /> CONCEPTUAL DEMO
              </span>
            </motion.div>
            <p className="playground-intro">
              Adjust frequency and damping to explore a schematic modal
              response. This is an illustration of the idea—not an AC-OPF solver
              or a trained model.
            </p>
            <div className="playground-panel">
              <div className="chart-area">
                <div className="chart-header">
                  <span className="eyebrow">MODAL FREQUENCY RESPONSE</span>
                  <div>
                    <span className="legend-dot" /> Illustrative response
                  </div>
                </div>
                <ResponseChart
                  frequency={frequency}
                  damping={damping}
                  playing={playing}
                  system={system}
                  regime={regime}
                />
                <div className="chart-footer">
                  <span>H(ω) = 1 / (1 − ω² + 2jζω)</span>
                  <button onClick={() => setPlaying(!playing)}>
                    {playing ? <Pause size={13} /> : <Play size={13} />}
                    {playing ? "Pause animation" : "Resume animation"}
                  </button>
                </div>
              </div>
              <div className="explorer-controls">
                <div className="controls-title">
                  <SlidersHorizontal size={16} />
                  <span>Explore the response</span>
                  <button
                    className="icon-button"
                    aria-label="Reset explorer settings"
                    onClick={() => {
                      setFrequency(0.9);
                      setDamping(0.12);
                      setSystem("IEEE-14");
                      setRegime("Nominal");
                      setPlaying(true);
                    }}
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
                <label className="slider-label" htmlFor="frequency">
                  Normalized frequency{" "}
                  <strong>{frequency.toFixed(2)} ωₙ</strong>
                </label>
                <input
                  id="frequency"
                  type="range"
                  min="0.2"
                  max="1.8"
                  step="0.01"
                  value={frequency}
                  onChange={e => setFrequency(Number(e.target.value))}
                />
                <div className="range-ticks">
                  <span>0.2</span>
                  <span>1.0 · resonance</span>
                  <span>1.8</span>
                </div>
                <label className="slider-label" htmlFor="damping">
                  Damping ratio <strong>{damping.toFixed(2)} ζ</strong>
                </label>
                <input
                  id="damping"
                  type="range"
                  min="0.03"
                  max="0.4"
                  step="0.01"
                  value={damping}
                  onChange={e => setDamping(Number(e.target.value))}
                />
                <div className="range-ticks">
                  <span>Low damping</span>
                  <span>High damping</span>
                </div>
                <div className="future-settings">
                  <span className="eyebrow">
                    FUTURE SIMULATION CONFIGURATION
                  </span>
                  <label htmlFor="system">IEEE system</label>
                  <select
                    id="system"
                    value={system}
                    onChange={e => setSystem(e.target.value)}
                  >
                    {systems.map(s => (
                      <option key={s.name}>{s.name}</option>
                    ))}
                  </select>
                  <label htmlFor="regime">Stress regime</label>
                  <select
                    id="regime"
                    value={regime}
                    onChange={e => setRegime(e.target.value)}
                  >
                    <option>Nominal</option>
                    <option>Stressed</option>
                    <option>Near-limit</option>
                  </select>
                  <p>
                    Saved configuration only. These choices do not compute an
                    IEEE power-flow response.
                  </p>
                </div>
                <button
                  className="button button-outline export-button"
                  onClick={downloadConfig}
                >
                  <Download size={14} /> Export concept settings
                </button>
              </div>
            </div>
            <div className="simulation-placeholder">
              <span className="placeholder-icon">
                <Terminal size={24} strokeWidth={1.3} />
              </span>
              <div>
                <h3>Your simulation belongs here.</h3>
                <p>
                  A dedicated integration point for your Python implementation,
                  model outputs, and real experiment visualizations.
                </p>
              </div>
              <button
                onClick={() => setModal("integration")}
                className="button button-outline"
              >
                Integration details <ArrowUpRight size={14} />
              </button>
              <span className="pending-label">
                <span /> AWAITING CODE.PY
              </span>
            </div>
          </div>
        </section>

        <section className="section-wrap code-section" id="code">
          <motion.div {...reveal} className="code-layout">
            <div>
              <div className="section-kicker">
                <span className="index-no">06 /</span> OPEN RESEARCH
              </div>
              <h2>
                The paper is here.
                <br />
                <span>The code comes next.</span>
              </h2>
              <p>
                This project is ready to grow with your implementation. Add your
                Python code, reproducible results, and GitHub repository when
                they are available.
              </p>
              <div className="code-actions">
                <a
                  className="button button-primary"
                  href="/paper/sn-article.tex"
                  download
                >
                  <Download size={16} /> Download manuscript
                </a>
                <button className="button button-text" onClick={copyCitation}>
                  <Copy size={15} /> Copy citation
                </button>
              </div>
              <button
                className="inline-link"
                onClick={() => setModal("github")}
              >
                <Github size={16} /> GitHub repository · coming soon{" "}
                <ArrowUpRight size={14} />
              </button>
            </div>
            <div className="code-window">
              <div className="code-window-header">
                <span>
                  <GitBranch size={15} /> resonant-neural-operator
                </span>
                <span className="code-window-tag">PROJECT FILES</span>
              </div>
              <a
                href="/paper/sn-article.tex"
                download
                className="file-row available"
              >
                <FileText size={17} />
                <span>
                  sn-article.tex<small>Research manuscript</small>
                </span>
                <span className="file-status">
                  AVAILABLE <ArrowDown size={12} />
                </span>
              </a>
              <div className="file-row">
                <FileCode2 size={17} />
                <span>
                  code.py<small>Your Python implementation</small>
                </span>
                <span className="file-status">COMING SOON</span>
              </div>
              <div className="file-row">
                <Layers3 size={17} />
                <span>
                  simulation/<small>Model outputs & visualizations</small>
                </span>
                <span className="file-status">COMING SOON</span>
              </div>
              <div className="file-row">
                <Network size={17} />
                <span>
                  benchmarks/<small>Reproducible IEEE experiments</small>
                </span>
                <span className="file-status">COMING SOON</span>
              </div>
              <div className="code-preview">
                <span className="code-comment">
                  # code.py — awaiting your implementation
                </span>
                <br />
                <span className="code-comment">
                  # No Python code is executed by this demo.
                </span>
                <br />
                <br />
                <span className="code-keyword">def</span>{" "}
                <span className="code-function">run_simulation</span>(config):
                <br />
                <span className="code-indent" />
                <span className="code-keyword">raise</span> NotImplementedError(
                <br />
                <span className="code-indent double" />
                <span className="code-string">
                  "Implementation coming soon"
                </span>
                <br />
                <span className="code-indent" />)
              </div>
            </div>
          </motion.div>
        </section>

        <section className="section-wrap closing-section">
          <span className="eyebrow">THE NEXT QUESTIONS</span>
          <h2>
            A framework to explore.
            <br />
            <em>Not a finished answer.</em>
          </h2>
          <p>
            Resonance truncation, quadrature accuracy, and certified complex
            linearity remain open problems. Explore the assumptions, the
            proposed bounds, and where the research goes next.
          </p>
          <a className="inline-link" href="/article#open-problems">
            Read the limitations & future directions <ArrowUpRight size={16} />
          </a>
        </section>
      </main>
      <footer className="site-footer">
        <div className="section-wrap footer-main">
          <Logo />
          <p>
            Structure-aware learning for
            <br /> the next generation of power systems.
          </p>
          <div>
            <a href="/article">
              Research paper <ArrowUpRight size={13} />
            </a>
            <button onClick={() => setModal("github")}>
              GitHub <ArrowUpRight size={13} />
            </button>
            <a href="mailto:reza_yousefi@webmail.guilan.ac.ir">
              Contact the author <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
        <div className="section-wrap footer-bottom">
          <span>R. M. Yousefi & A. S. Dobakhshari · University of Guilan</span>
          <span>RESEARCH MANUSCRIPT · EXPERIMENTAL VALIDATION PENDING</span>
          <a href="#research">BACK TO TOP ↑</a>
        </div>
      </footer>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="modal-close icon-button"
              aria-label="Close dialog"
              onClick={() => setModal(null)}
            >
              <X size={20} />
            </button>
            {modal === "github" ? (
              <>
                <Github className="modal-icon" size={30} strokeWidth={1.4} />
                <span className="eyebrow">OPEN RESEARCH / REPOSITORY</span>
                <h2 id="modal-title">The repository comes next.</h2>
                <p>
                  Your GitHub project has not been provided yet. This is a
                  clearly marked placeholder—not a link to an existing
                  repository.
                </p>
                <div className="repo-placeholder">
                  github.com / your-username / your-repository
                </div>
                <p className="small-text">
                  Send your repository URL and <code>code.py</code> later. The
                  GitHub buttons and implementation area can then be connected
                  to your project.
                </p>
                <a
                  className="button button-primary"
                  href="/paper/sn-article.tex"
                  download
                >
                  <Download size={15} /> Download the manuscript
                </a>
              </>
            ) : modal === "integration" ? (
              <>
                <Code2 className="modal-icon" size={30} strokeWidth={1.4} />
                <span className="eyebrow">SIMULATION / INTEGRATION POINT</span>
                <h2 id="modal-title">Ready for your code.py.</h2>
                <p>
                  The real simulation is intentionally not connected. When you
                  provide the implementation, we can replace the conceptual
                  illustration with its actual outputs.
                </p>
                <div className="integration-steps">
                  <div>
                    <span>01</span>
                    <p>
                      <strong>Provide your implementation.</strong> Send
                      code.py, dependencies, and an example of how the
                      simulation is called.
                    </p>
                  </div>
                  <div>
                    <span>02</span>
                    <p>
                      <strong>Define the output.</strong> Supply response
                      arrays, voltage/dispatch predictions, or benchmark
                      measurements with units.
                    </p>
                  </div>
                  <div>
                    <span>03</span>
                    <p>
                      <strong>Connect the project.</strong> Add the GitHub URL.
                      Python execution needs a backend or precomputed outputs;
                      this static site does not execute Python.
                    </p>
                  </div>
                </div>
                <button
                  className="button button-primary"
                  onClick={downloadConfig}
                >
                  <Download size={15} /> Download current concept settings
                </button>
              </>
            ) : (
              <>
                <FileText className="modal-icon" size={30} />
                <h2 id="modal-title">Manuscript citation</h2>
                <p className="citation-text">{citation}</p>
                <button
                  className="button button-primary"
                  onClick={copyCitation}
                >
                  <Copy size={15} /> Copy citation
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
