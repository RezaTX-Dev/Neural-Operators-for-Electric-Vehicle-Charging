import { useEffect, useId, useMemo, useRef } from "react";

export interface ResonanceSurfaceProps {
  paused?: boolean;
}

export interface ResponseChartProps {
  /** Selected frequency ratio ω / ωₙ; the illustrative natural frequency is 1. */
  frequency: number;
  /** Dimensionless damping ratio ζ (not a percentage). */
  damping: number;
  playing: boolean;
  /** Presentation labels only; these do not imply a model of the named system. */
  system: string;
  regime: string;
}

type Point = { x: number; y: number; z: number; depth: number };
const MONO = "'IBM Plex Mono', 'SFMono-Regular', Consolas, monospace";

/** A mathematical illustration, not a computed physical or ACOPF solution. */
function surfaceHeight(x: number, y: number, phase: number): number {
  const roll = 0.11 + 0.09 * x * x + 0.08 * y * y;
  const sway = 0.025 * Math.sin(y * 2.8 + phase);
  const ridge = (center: number, width: number, height: number) =>
    height *
    Math.exp(-Math.pow((x - center - sway) / width, 2)) *
    (0.72 + 0.28 * Math.cos(y * 1.25 + center));
  return (
    roll +
    ridge(-0.64, 0.115, 0.79) +
    ridge(-0.04, 0.14, 1.26) +
    ridge(0.58, 0.105, 0.97) +
    0.025 * Math.sin(x * 5.4 + y * 3.2 - phase) * Math.cos(y * 1.4)
  );
}

/** Give .scientific-visual a CSS height, or place it in a height-defined wrapper. */
export function ResonanceSurface({ paused = false }: ResonanceSurfaceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime = 0;
    let width = 0;
    let height = 0;
    let disposed = false;
    const columns = 66;
    const rows = 42;

    const draw = () => {
      if (disposed || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      // A single uniform design-space transform preserves the isometric geometry.
      const scale = Math.min(width / 600, height / 470);
      ctx.save();
      ctx.translate((width - 600 * scale) / 2, (height - 470 * scale) / 2);
      ctx.scale(scale, scale);
      const project = (x: number, y: number, z = 0): Point => ({
        x: 301 + x * 153 - y * 114,
        y: 318 + x * 46 + y * 65 - z * 163,
        z,
        depth: (x + y + 2) / 4,
      });
      const segment = (a: Point, b: Point) => {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      };

      // Transparent canvas: only the grid and surface carry any pigment.
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const t = -1 + (i / 12) * 2;
        segment(project(t, -1), project(t, 1));
        segment(project(-1, t), project(1, t));
      }
      ctx.strokeStyle = "rgba(133, 165, 135, 0.12)";
      ctx.lineWidth = 0.65;
      ctx.stroke();

      const points: Point[][] = [];
      for (let row = 0; row <= rows; row++) {
        const y = -1 + (row / rows) * 2;
        const line: Point[] = [];
        for (let col = 0; col <= columns; col++) {
          const x = -1 + (col / columns) * 2;
          line.push(project(x, y, surfaceHeight(x, y, phaseRef.current)));
        }
        points.push(line);
      }

      // Dark translucent facets establish depth without an opaque background.
      const facets: {
        a: Point;
        b: Point;
        c: Point;
        d: Point;
        depth: number;
      }[] = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const a = points[row][col];
          const b = points[row][col + 1];
          const c = points[row + 1][col + 1];
          const d = points[row + 1][col];
          facets.push({ a, b, c, d, depth: (a.depth + c.depth) / 2 });
        }
      }
      facets.sort((a, b) => a.depth - b.depth);
      ctx.fillStyle = "rgba(7, 20, 12, 0.52)";
      for (const { a, b, c, d } of facets) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fill();
      }

      // Batch fine mesh segments by elevation and depth; only crests emit light.
      const paths = Array.from({ length: 18 }, () => new Path2D());
      const glow = new Path2D();
      const addEdge = (a: Point, b: Point) => {
        const elevation = Math.min(1, (a.z + b.z) / 2 / 1.4);
        const depth = (a.depth + b.depth) / 2;
        const bucket =
          Math.min(5, Math.floor(elevation * 6)) * 3 +
          Math.min(2, Math.floor(depth * 3));
        paths[bucket].moveTo(a.x, a.y);
        paths[bucket].lineTo(b.x, b.y);
        if (elevation > 0.72) {
          glow.moveTo(a.x, a.y);
          glow.lineTo(b.x, b.y);
        }
      };
      for (let row = 0; row <= rows; row++) {
        for (let col = 0; col <= columns; col++) {
          if (col < columns) addEdge(points[row][col], points[row][col + 1]);
          if (row < rows) addEdge(points[row][col], points[row + 1][col]);
        }
      }
      ctx.lineWidth = 0.72;
      for (let i = 0; i < paths.length; i++) {
        const elevation = Math.floor(i / 3) / 5;
        const depth = (i % 3) / 2;
        ctx.strokeStyle = `hsla(${139 - elevation * 66}, ${44 + elevation * 43}%, ${35 + elevation * 35}%, ${0.23 + depth * 0.19 + elevation * 0.43})`;
        ctx.stroke(paths[i]);
      }
      ctx.shadowColor = "rgba(192, 251, 92, 0.65)";
      ctx.shadowBlur = 7;
      ctx.strokeStyle = "rgba(204, 255, 122, 0.43)";
      ctx.lineWidth = 0.85;
      ctx.stroke(glow);
      ctx.shadowBlur = 0;

      const origin = project(-1, 1);
      const frequencyEnd = project(1.1, 1);
      const modalEnd = project(-1, -1.12);
      const amplitudeEnd = project(-1, 1, 1.22);
      ctx.beginPath();
      segment(origin, frequencyEnd);
      segment(origin, modalEnd);
      segment(origin, amplitudeEnd);
      ctx.strokeStyle = "rgba(181, 202, 173, 0.35)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const p = project(-1 + i / 3, 1);
        segment(p, { ...p, x: p.x - 3, y: p.y + 4 });
        const q = project(-1, -1 + i / 3);
        segment(q, { ...q, x: q.x - 4, y: q.y - 1.6 });
      }
      ctx.strokeStyle = "rgba(181, 202, 173, 0.25)";
      ctx.stroke();
      ctx.font = `9px ${MONO}`;
      ctx.fillStyle = "rgba(197, 212, 188, 0.65)";
      ctx.textAlign = "center";
      ctx.save();
      ctx.translate(326, 427);
      ctx.rotate(Math.atan2(46, 153));
      ctx.fillText("FREQUENCY ω", 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(87, 302);
      ctx.rotate(Math.atan2(-65, 114));
      ctx.fillText("MODAL RESPONSE", 0, 0);
      ctx.restore();
      ctx.textAlign = "left";
      ctx.fillText("|H(ω)|", amplitudeEnd.x - 9, amplitudeEnd.y - 12);
      ctx.font = `8px ${MONO}`;
      ctx.fillStyle = "rgba(165, 188, 157, 0.43)";
      ctx.fillText("ILLUSTRATIVE RESONANCE FIELD", 34, 458);
      ctx.restore();
    };

    const animate = (time: number) => {
      frame = 0;
      if (disposed || paused || motion.matches || document.hidden) return;
      if (lastTime)
        phaseRef.current += Math.min((time - lastTime) / 1000, 0.05) * 0.38;
      lastTime = time;
      draw();
      frame = window.requestAnimationFrame(animate);
    };
    const syncAnimation = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      draw();
      if (!disposed && !paused && !motion.matches && !document.hidden) {
        frame = window.requestAnimationFrame(animate);
      }
    };
    const resize = () => {
      const bounds = wrapper.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(wrapper);
    window.addEventListener("resize", resize);
    motion.addEventListener("change", syncAnimation);
    document.addEventListener("visibilitychange", syncAnimation);
    resize();
    syncAnimation();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", syncAnimation);
      document.removeEventListener("visibilitychange", syncAnimation);
    };
  }, [paused]);

  return (
    <div
      ref={wrapperRef}
      className="scientific-visual"
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "600 / 470",
        minWidth: 0,
      }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Illustrative isometric resonance surface: three lime-green wireframe ridges across a rolling valley. A mathematical visual, not simulation results."
        style={{
          position: "absolute",
          inset: 0,
          display: "block",
          width: "100%",
          height: "100%",
          background: "transparent",
        }}
      />
    </div>
  );
}

/** Normalized single-degree-of-freedom oscillator; labels never change the physics. */
export function ResponseChart({
  frequency,
  damping,
  playing,
  system,
  regime,
}: ResponseChartProps) {
  const id = useId().replace(/:/g, "");
  const plot = { left: 56, right: 624, top: 49, bottom: 238 };
  const chart = useMemo(() => {
    const selected = Number.isFinite(frequency) ? Math.max(0, frequency) : 1;
    const zeta = Number.isFinite(damping) ? Math.max(0, damping) : 0.1;
    const wn = 1; // Nondimensional illustrative natural frequency, not a measured value.
    const maxFrequency = Math.max(2.5, selected * 1.12);
    const magnitude = (w: number) => {
      const denominator = Math.sqrt(
        (wn * wn - w * w) ** 2 + (2 * zeta * wn * w) ** 2
      );
      // The undamped pole is singular; a finite drawing limit avoids invalid SVG coordinates.
      return (wn * wn) / Math.max(denominator, 1e-12);
    };
    const peakFrequency =
      zeta < Math.SQRT1_2 ? wn * Math.sqrt(1 - 2 * zeta * zeta) : 0;
    const scale = Math.max(1, magnitude(peakFrequency));
    const samples = new Set<number>([
      0,
      maxFrequency,
      selected,
      wn,
      peakFrequency,
    ]);
    for (let i = 0; i <= 480; i++) samples.add((maxFrequency * i) / 480);
    // Dense local sampling keeps lightly damped resonances smooth between grid samples.
    const neighborhood = Math.max(zeta * wn * 5, 0.015);
    for (let i = 0; i <= 140; i++) {
      const w = peakFrequency - neighborhood + (2 * neighborhood * i) / 140;
      if (w >= 0 && w <= maxFrequency) samples.add(w);
    }
    const x = (w: number) =>
      plot.left + (w / maxFrequency) * (plot.right - plot.left);
    const y = (w: number) =>
      plot.bottom -
      Math.min(1, magnitude(w) / scale) * (plot.bottom - plot.top);
    const points = [...samples].sort((a, b) => a - b);
    const path = points
      .map((w, i) => `${i ? "L" : "M"}${x(w).toFixed(2)},${y(w).toFixed(2)}`)
      .join(" ");
    return {
      path,
      area: `${path} L${plot.right},${plot.bottom} L${plot.left},${plot.bottom} Z`,
      markerX: x(selected),
      markerY: y(selected),
      maxFrequency,
    };
  }, [frequency, damping]);

  return (
    <svg
      className="response-chart"
      viewBox="0 0 660 296"
      role="img"
      aria-labelledby={`${id}-title ${id}-description`}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        overflow: "visible",
        fontFamily: MONO,
      }}
    >
      <title id={`${id}-title`}>Illustrative damped oscillator response</title>
      <desc id={`${id}-description`}>
        {system}, {regime}. Schematic normalized transfer magnitude for a unit
        natural frequency; frequency controls the selection marker and damping
        controls the curve. Not measured data or a simulation of the named
        system.
      </desc>
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor="#c6f97a"
            stopOpacity={playing ? 0.17 : 0.1}
          />
          <stop offset="100%" stopColor="#8acd59" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8fbe72" />
          <stop offset="40%" stopColor="#d3ff8c" />
          <stop offset="100%" stopColor="#89c868" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <clipPath id={`${id}-clip`}>
          <rect
            x={plot.left - 1}
            y={plot.top - 5}
            width={plot.right - plot.left + 2}
            height={plot.bottom - plot.top + 6}
          />
        </clipPath>
      </defs>
      <text
        x={plot.left}
        y="23"
        fill="#b7c3af"
        fontSize="9"
        letterSpacing="1.5"
      >
        TRANSFER MAGNITUDE
      </text>
      <text
        x={plot.right}
        y="23"
        textAnchor="end"
        fill="#7e8b76"
        fontSize="8"
        letterSpacing="1"
      >
        SCHEMATIC / NORMALIZED
      </text>
      {[0, 0.25, 0.5, 0.75, 1].map(value => {
        const y = plot.bottom - value * (plot.bottom - plot.top);
        return (
          <g key={`y-${value}`}>
            <line
              x1={plot.left}
              y1={y}
              x2={plot.right}
              y2={y}
              stroke="#d2e0c6"
              strokeOpacity={value === 0 ? 0.25 : 0.09}
              strokeWidth="0.7"
            />
            <text
              x={plot.left - 13}
              y={y + 3}
              textAnchor="end"
              fill="#83917c"
              fontSize="9"
            >
              {value.toFixed(2)}
            </text>
          </g>
        );
      })}
      {[0, 1, 2, 3, 4, 5].map(index => {
        const x = plot.left + (index / 5) * (plot.right - plot.left);
        return (
          <g key={`x-${index}`}>
            <line
              x1={x}
              y1={plot.top}
              x2={x}
              y2={plot.bottom}
              stroke="#d2e0c6"
              strokeOpacity="0.07"
              strokeWidth="0.7"
            />
            <line
              x1={x}
              y1={plot.bottom}
              x2={x}
              y2={plot.bottom + 4}
              stroke="#a2b397"
              strokeOpacity="0.4"
            />
            <text
              x={x}
              y={plot.bottom + 19}
              textAnchor="middle"
              fill="#83917c"
              fontSize="9"
            >
              {((chart.maxFrequency * index) / 5).toFixed(1)}
            </text>
          </g>
        );
      })}
      <g clipPath={`url(#${id}-clip)`}>
        <path d={chart.area} fill={`url(#${id}-fill)`} />
        <path
          d={chart.path}
          fill="none"
          stroke="#c6fb83"
          strokeWidth="4"
          opacity={playing ? 0.43 : 0.12}
          filter={`url(#${id}-glow)`}
        />
        <path
          d={chart.path}
          fill="none"
          stroke={`url(#${id}-line)`}
          strokeWidth="1.9"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <line
          x1={chart.markerX}
          y1={plot.top}
          x2={chart.markerX}
          y2={plot.bottom}
          stroke="#cafa86"
          strokeWidth="0.85"
          strokeOpacity="0.55"
          strokeDasharray="3 5"
        />
        <circle
          className={playing ? "response-marker playing" : "response-marker"}
          cx={chart.markerX}
          cy={chart.markerY}
          r="8"
          fill="#cafa86"
          opacity={playing ? 0.2 : 0.08}
        />
        <circle
          cx={chart.markerX}
          cy={chart.markerY}
          r="3.4"
          fill="#d5ff9b"
          stroke="#182415"
          strokeWidth="1.2"
        />
      </g>
      <text
        x="340"
        y="286"
        textAnchor="middle"
        fill="#a6b49d"
        fontSize="9"
        letterSpacing="1.2"
      >
        FREQUENCY ω / ωₙ
      </text>
      <text
        transform="translate(12 145) rotate(-90)"
        textAnchor="middle"
        fill="#a6b49d"
        fontSize="9"
        letterSpacing="1"
      >
        |H(ω)| · NORMALIZED
      </text>
    </svg>
  );
}
