import type { ReactNode } from "react";

interface GradientBackgroundProps {
  children: ReactNode;
  variant?: "default" | "subtle" | "vibrant";
}

/**
 * Flat warm-charcoal canvas with a faint green glow and a dotted grid that
 * fades out toward the bottom. Kept deliberately quiet so content leads.
 */
export function GradientBackground({ children, variant = "default" }: GradientBackgroundProps) {
  const glow = variant === "subtle" ? 0.06 : variant === "vibrant" ? 0.12 : 0.09;
  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 overflow-hidden bg-background" aria-hidden="true">
        <div
          className="absolute -top-[20%] -left-[10%] h-[70vh] w-[70vw] rounded-full blur-3xl"
          style={{ background: `radial-gradient(closest-side, hsl(var(--primary) / ${glow}), transparent)` }}
        />
        <div
          className="absolute -bottom-[30%] -right-[15%] h-[60vh] w-[60vw] rounded-full blur-3xl"
          style={{ background: `radial-gradient(closest-side, hsl(var(--primary) / ${glow * 0.5}), transparent)` }}
        />
        <div
          className="absolute inset-0 text-foreground opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "28px 28px",
            maskImage: "linear-gradient(to bottom, black, transparent 70%)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent 70%)",
          }}
        />
      </div>
      {children}
    </div>
  );
}
