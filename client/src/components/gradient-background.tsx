import type { ReactNode } from "react";

interface GradientBackgroundProps {
  children: ReactNode;
  variant?: "default" | "subtle" | "vibrant";
}

/** Flat charcoal canvas with an animated film-grain overlay. */
export function GradientBackground({ children }: GradientBackgroundProps) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      <div className="grain" aria-hidden="true" />
      {children}
    </div>
  );
}
