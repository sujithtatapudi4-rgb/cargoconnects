import { Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { statusLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

const STATUS_STYLE: Record<string, string> = {
  requested: "bg-success-soft text-success-soft-foreground border-transparent",
  accepted: "bg-primary text-primary-foreground border-transparent",
  in_transit: "border-primary text-primary",
  delivered: "border-success text-success",
  cancelled: "border-border text-muted-foreground",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLE[status] ?? STATUS_STYLE["cancelled"],
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

export function Pill({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "green" | "muted" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tone === "gold" && "border-primary/40 text-primary",
        tone === "green" && "border-transparent bg-success-soft text-success-soft-foreground",
        tone === "muted" && "border-border text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function ContactLinks({ phone, email }: { phone: string; email: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={`tel:${phone.replace(/[^+\d]/g, "")}`}
        className="inline-flex min-w-0 items-center gap-2 rounded-md border border-primary/50 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-accent"
      >
        <Phone className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{phone}</span>
      </a>
      <a
        href={`mailto:${email}`}
        className="inline-flex min-w-0 items-center gap-2 rounded-md border border-primary/50 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-accent"
      >
        <Mail className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{email}</span>
      </a>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
      <p className="font-display text-lg font-semibold text-foreground">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">{children}</div> : null}
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-border bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

export function LoadingBlock({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-muted-foreground">
      <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      {label}
    </div>
  );
}
