export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-card stroke-primary/40" strokeWidth="2" />
      <g
        fill="none"
        className="stroke-primary"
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

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark className="size-8 shrink-0" />
      <span className="font-display text-lg font-semibold tracking-tight text-primary">
        CargoConnect
      </span>
    </span>
  );
}
