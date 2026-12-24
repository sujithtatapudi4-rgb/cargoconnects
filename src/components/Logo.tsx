import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <g
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M27 22a12 12 0 1 0 0 20" />
        <path d="M37 22a12 12 0 1 1 0 20" />
        <path d="M24 32h16" />
      </g>
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark className="size-8 shrink-0" />
      <span
        className={cn(
          "font-display text-lg font-semibold tracking-tight",
          onDark ? "text-ink-foreground" : "text-foreground",
        )}
      >
        Cargo<span className={onDark ? "text-primary-glow" : "text-primary"}>Connect</span>
      </span>
    </span>
  );
}
