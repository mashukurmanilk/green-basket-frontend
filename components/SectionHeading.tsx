import { Leaf } from "lucide-react";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  tone?: "light" | "dark";
  align?: "center" | "left";
  className?: string;
};

/**
 * Shared heading style so every section on the page uses the same
 * eyebrow / display-title treatment (assignment UI requirement).
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  tone = "light",
  align = "center",
  className = "",
}: SectionHeadingProps) {
  const dark = tone === "dark";

  return (
    <div
      className={`${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className}`}
    >
      <span
        className={`inline-flex items-center gap-2 font-display text-xs tracking-[0.28em] uppercase sm:text-sm ${
          dark ? "text-brand-400" : "text-brand-600"
        }`}
      >
        <span
          className={`h-px w-6 ${dark ? "bg-brand-400" : "bg-brand-600"}`}
        />
        {eyebrow}
        <Leaf className="h-4 w-4" />
      </span>

      <h2
        className={`heading-grunge mt-4 font-display text-3xl leading-[1.05] uppercase sm:text-4xl lg:text-5xl ${
          dark ? "text-white" : "text-ink-950"
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            dark ? "text-white/65" : "text-ink-600"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
