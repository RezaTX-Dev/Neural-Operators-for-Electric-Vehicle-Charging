import katex from "katex";
import "katex/dist/katex.min.css";

export function MathBlock({
  formula,
  label,
}: {
  formula: string;
  label?: string;
}) {
  const html = katex.renderToString(formula, {
    displayMode: true,
    throwOnError: false,
    strict: "ignore",
    trust: false,
  });
  return (
    <div
      className="math-block"
      role="group"
      aria-label={label || "Mathematical equation"}
    >
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {label && <span className="math-label">{label}</span>}
    </div>
  );
}
