type Props = { name: "visa" | "duke" | "aws" | "microsoft" | "nobias"; height?: number; className?: string };

const ratios: Record<string, number> = {
  visa: 1000 / 324.68,
  duke: 200.76 / 87.72,
  aws: 304 / 182,
  microsoft: 337.6 / 72,
};

const labels: Record<string, string> = {
  visa: "Visa",
  duke: "Duke University",
  aws: "Amazon Web Services",
  microsoft: "Microsoft",
  nobias: "Nobias Therapeutics",
};

/** Real brand marks drawn in the current text color so they sit cleanly on any background. */
export default function Logo({ name, height = 28, className = "" }: Props) {
  if (name === "nobias") {
    return (
      <span className={`logo-word ${className}`} style={{ fontSize: height * 0.82 }} role="img" aria-label={labels.nobias}>
        nobias
        <small>THERAPEUTICS</small>
      </span>
    );
  }
  const width = Math.round(height * ratios[name]);
  return (
    <span
      className={`logo-mark ${className}`}
      role="img"
      aria-label={labels[name]}
      style={{
        width,
        height,
        WebkitMaskImage: `url(/logos/${name}.svg)`,
        maskImage: `url(/logos/${name}.svg)`,
      }}
    />
  );
}
