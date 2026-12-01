import { useEffect, useState } from "react";
import { RevealFx } from "@/components/reveal-fx";

/**
 * Centered uppercase title with a green monospace subtitle. If `rotating` is
 * given, the subtitle ends with a cream chip that types through each phrase.
 */
export function SectionHeading({
  title,
  subtitle,
  rotating,
  className = "",
}: {
  title: string;
  subtitle: string;
  rotating?: string[];
  className?: string;
}) {
  return (
    <RevealFx translateY={16} className={`mb-12 text-center md:mb-16 ${className}`}>
      <h2 className="text-3xl font-bold uppercase md:text-4xl">{title}</h2>
      <p className="mt-2 flex flex-wrap items-center justify-center gap-2 font-mono text-sm uppercase tracking-wide text-primary md:text-base">
        {subtitle}
        {rotating && rotating.length > 0 && <TypingChip phrases={rotating} />}
      </p>
    </RevealFx>
  );
}

function TypingChip({ phrases }: { phrases: string[] }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setText(phrases[0]);
      return;
    }
    const word = phrases[i % phrases.length];
    let t: ReturnType<typeof setTimeout> | undefined;
    if (!deleting && text === word) t = setTimeout(() => setDeleting(true), 1800);
    else if (deleting && text === "") {
      setDeleting(false);
      setI((n) => n + 1);
    } else {
      t = setTimeout(() => setText(deleting ? word.slice(0, -1 + text.length) : word.slice(0, text.length + 1)), deleting ? 30 : 65);
    }
    return () => clearTimeout(t);
  }, [text, deleting, i, phrases]);

  return (
    <span className="inline-flex min-h-[2rem] items-center rounded-md bg-foreground px-2.5 py-1 text-primary-foreground">
      <span className="text-[hsl(150_64%_28%)]">{text || " "}</span>
    </span>
  );
}
