import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsResponse {
  total: Record<string, number>;
  contributions: Day[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const levelClass = [
  "bg-foreground/[0.07]",
  "bg-primary/30",
  "bg-primary/55",
  "bg-primary/80",
  "bg-primary",
];

/** Extracts the username from a GitHub profile URL. */
export function githubUser(url?: string) {
  if (!url) return null;
  const m = url.match(/github\.com\/([^/?#]+)/i);
  return m ? m[1] : null;
}

/**
 * Last-year contribution heatmap, loaded client-side from a public
 * contributions API. Renders nothing if the request fails so the page
 * never shows a broken widget.
 */
export function GithubContributions({ username }: { username: string }) {
  const { data, isError, isLoading } = useQuery<ContributionsResponse>({
    queryKey: ["github-contributions", username],
    queryFn: async () => {
      const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`);
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    },
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });

  const { weeks, monthLabels, total } = useMemo(() => {
    const raw = data?.contributions ?? [];
    // Re-bucket levels from counts using quartiles of active days, so a few
    // very busy days don't flatten everything else into the lowest shade.
    const active = raw.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
    const q = (p: number) => active[Math.min(active.length - 1, Math.floor(p * active.length))] ?? 0;
    const cuts = [q(0.25), q(0.5), q(0.75)];
    const days: Day[] = raw.map((d) => ({
      ...d,
      level: d.count === 0 ? 0 : d.count <= cuts[0] ? 1 : d.count <= cuts[1] ? 2 : d.count <= cuts[2] ? 3 : 4,
    }));
    if (!days.length) return { weeks: [] as (Day | null)[][], monthLabels: [] as { col: number; label: string }[], total: 0 };
    // Pad the first week so columns line up with weekdays (Sunday first).
    const first = new Date(days[0].date + "T00:00:00");
    const padded: (Day | null)[] = [...Array(first.getDay()).fill(null), ...days];
    const weeks: (Day | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
    const monthLabels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((w, col) => {
      const d = w.find(Boolean);
      if (!d) return;
      const m = new Date(d.date + "T00:00:00").getMonth();
      if (m !== lastMonth) {
        if (col < weeks.length - 2) monthLabels.push({ col, label: MONTHS[m] });
        lastMonth = m;
      }
    });
    for (let i = monthLabels.length - 2; i >= 0; i--) {
      if (monthLabels[i + 1].col - monthLabels[i].col < 3) monthLabels.splice(i, 1);
    }
    const total = days.reduce((s, d) => s + d.count, 0);
    return { weeks, monthLabels, total };
  }, [data]);

  // On narrow screens the grid scrolls; start at the most recent weeks.
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [weeks.length]);

  if (isError || (!isLoading && weeks.length === 0)) return null;
  const cols = weeks.length || 53;

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-5 sm:p-6" data-testid="github-contributions">
      <div ref={scrollRef} className="overflow-x-auto pb-1">
        <div style={{ minWidth: `${cols * 12}px` }}>
          <div
            className="mb-2 grid font-mono text-[10px] text-muted-foreground"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {monthLabels.map((m) => (
              <span key={`${m.col}-${m.label}`} className="whitespace-nowrap" style={{ gridColumn: `${m.col + 1} / span 3` }}>
                {m.label}
              </span>
            ))}
          </div>
          <div
            className="grid gap-[3px]"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: "repeat(7, auto)", gridAutoFlow: "column" }}
          >
            {isLoading
              ? Array.from({ length: cols * 7 }).map((_, i) => (
                  <div key={i} className="aspect-square animate-pulse rounded-[2px] bg-foreground/[0.06]" />
                ))
              : weeks.flatMap((week, i) =>
                  Array.from({ length: 7 }).map((_, j) => {
                    const d = week[j];
                    return d ? (
                      <div
                        key={`${i}-${j}`}
                        className={`aspect-square rounded-[2px] ${levelClass[d.level]} transition-transform hover:scale-125`}
                        title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`}
                      />
                    ) : (
                      <div key={`${i}-${j}`} className="aspect-square" />
                    );
                  }),
                )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
        <span>
          {isLoading ? "loading…" : (
            <>
              <span className="text-primary">{total.toLocaleString()}</span> contributions in the last year
            </>
          )}
        </span>
        <span className="flex items-center gap-1.5">
          less
          {levelClass.map((c, i) => (
            <span key={i} className={`h-[11px] w-[11px] rounded-[2px] ${c}`} />
          ))}
          more
        </span>
      </div>
    </div>
  );
}
