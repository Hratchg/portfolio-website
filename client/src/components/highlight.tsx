import { Fragment } from "react";

/**
 * Phrases that get the green accent when they appear in CMS text.
 * Purely presentational: the stored content is never modified, and if a
 * phrase is reworded in the CMS it simply stops being highlighted.
 */
export const ACCENT_PHRASES = [
  "software engineer",
  "software engineering",
  "full-stack",
  "full-stack products",
  "CoursePick",
  "pothole-aware router",
  "UC Santa Barbara",
  "UCSB",
  "Data Science",
  "building products",
  "solve real problems",
  "data pipelines",
  "machine learning",
  "scalable web applications",
  "data engineering",
  "product development",
];

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const pattern = new RegExp(
  `(${[...ACCENT_PHRASES].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})`,
  "gi",
);

/** Renders text with known phrases wrapped in the accent color. */
export function Highlight({ text, className = "text-primary" }: { text: string; className?: string }) {
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className={className}>
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
