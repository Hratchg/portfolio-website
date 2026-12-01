import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { RevealFx } from "@/components/reveal-fx";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Greeting that rolls letter by letter through several languages      */
/* ------------------------------------------------------------------ */

export function GreetingRoll({ words, interval = 2800 }: { words: string[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"enter" | "shown" | "exit">("enter");

  useEffect(() => {
    if (prefersReducedMotion() || words.length < 2) {
      setPhase("shown");
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    if (phase === "enter") t = setTimeout(() => setPhase("shown"), 30);
    else if (phase === "shown") t = setTimeout(() => setPhase("exit"), interval);
    else
      t = setTimeout(() => {
        setIndex((i) => (i + 1) % words.length);
        setPhase("enter");
      }, 450);
    return () => clearTimeout(t);
  }, [phase, interval, words.length]);

  const word = words[index] ?? "";
  const offset = phase === "enter" ? "110%" : phase === "exit" ? "-120%" : "0%";

  return (
    <span className="relative inline-flex">
      <span className="sr-only">{words[0]}</span>
      <span className="inline-flex overflow-hidden pb-3" aria-hidden="true">
        {Array.from(word).map((ch, i) => (
          <span
            key={`${index}-${i}`}
            className="inline-block whitespace-pre"
            style={{
              transform: `translateY(${offset})`,
              transition: phase === "enter" ? "none" : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
              transitionDelay: `${i * 35}ms`,
            }}
          >
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* JSON "about_me" card whose values type themselves in               */
/* ------------------------------------------------------------------ */

export function CodeCard({ title = "about_me", entries }: { title?: string; entries: [string, string | string[]][] }) {
  const flat = entries.map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : v] as const);
  const total = flat.reduce((n, [, v]) => n + v.length, 0);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setTyped(total);
      return;
    }
    if (typed >= total) return;
    const t = setTimeout(() => setTyped((n) => Math.min(total, n + 2)), typed === 0 ? 700 : 22);
    return () => clearTimeout(t);
  }, [typed, total]);

  let offset = 0;
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-lg bg-[hsl(60_2%_12%)] shadow-2xl ring-1 ring-white/5">
      <div className="flex gap-2 px-4 pt-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
      </div>
      <pre className="whitespace-pre-wrap break-words px-4 pb-5 pt-3 font-mono text-[13px] leading-7 sm:text-base">
        {"{\n"}
        {`  "${title}": {\n`}
        {flat.map(([k, v], i) => {
          const start = offset;
          offset += v.length;
          const shown = v.slice(0, Math.max(0, typed - start));
          const typing = typed > start && typed < start + v.length;
          return (
            <span key={k}>
              {`    "${k}": "`}
              <span className="text-primary">{shown}</span>
              {typing && <span className="cursor-blink text-primary">▍</span>}
              {`"${i < flat.length - 1 ? "," : ""}\n`}
            </span>
          );
        })}
        {"  }\n}"}
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Statement whose words fill in with the accent as you scroll past    */
/* ------------------------------------------------------------------ */

export function ScrollFillText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(prefersReducedMotion() ? 1 : 0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the block's top reaches 85% of the viewport, 1 when its bottom reaches 40%.
      const p = (vh * 0.85 - r.top) / (r.height + vh * 0.45);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const words = text.split(/\s+/);
  return (
    <p ref={ref} className="text-3xl font-medium leading-snug md:text-4xl xl:text-5xl" aria-label={text}>
      {words.map((w, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="transition-colors duration-300"
          style={{ color: i / words.length < progress ? "hsl(var(--primary))" : "hsl(var(--foreground) / 0.15)" }}
        >
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Infinite marquee row                                                */
/* ------------------------------------------------------------------ */

export function Marquee({ items, reverse = false, duration = 40 }: { items: string[]; reverse?: boolean; duration?: number }) {
  const row = (
    <span className="flex shrink-0 gap-6 pr-6">
      {items.map((it, i) => (
        <span key={i} className="whitespace-nowrap">
          {it}
        </span>
      ))}
    </span>
  );
  return (
    <div className="overflow-hidden" aria-label={items.join(", ")}>
      <div
        className={`marquee-track font-mono text-3xl font-semibold md:text-5xl ${reverse ? "reverse" : ""}`}
        style={{ ["--marquee-duration" as string]: `${duration}s` }}
        aria-hidden="true"
      >
        {row}
        {row}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contact rows that slide in from the left and turn green on hover    */
/* ------------------------------------------------------------------ */

export function ContactRows({ rows }: { rows: { label: string; sub: string; href: string; external?: boolean }[] }) {
  return (
    <ul className="mx-auto max-w-2xl">
      {rows.map((r, i) => (
        <li key={r.label}>
          <RevealFx translateY={0} translateX={-80} delay={i * 0.1}>
            <a
              href={r.href}
              {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex items-center justify-between border-b-2 border-foreground/40 py-5 transition-colors duration-300 hover:text-primary"
              data-testid={`link-contact-${r.label.toLowerCase()}`}
            >
              <span>
                <span className="block text-lg font-semibold">{r.label}</span>
                <span className="mt-1 block font-mono text-sm text-muted-foreground transition-colors duration-300 group-hover:text-primary">
                  {r.sub}
                </span>
              </span>
              <ArrowUpRight className="h-7 w-7 text-primary transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </a>
          </RevealFx>
        </li>
      ))}
    </ul>
  );
}

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`py-20 md:py-28 ${className}`}>
      <div className="mx-auto max-w-6xl px-6">{children}</div>
    </section>
  );
}
