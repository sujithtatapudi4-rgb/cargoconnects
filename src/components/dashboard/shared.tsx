import { ArrowRight, CalendarDays, Languages, MapPin, Package, Truck, Weight } from "lucide-react";
import type { ReactNode } from "react";

import { ContactLinks, Pill, StatusBadge } from "@/components/cc";
import type { Driver, Order } from "@/lib/account";
import { matchedPlace } from "@/lib/matching";
import { formatDate } from "@/lib/orders";

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      {children ? <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{children}</p> : null}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold text-primary">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div className="min-w-0">
        <dt className="sr-only">{label}</dt>
        <dd className="break-words">{children}</dd>
      </div>
    </div>
  );
}

/** The route, cargo, weight, date and language of one order. */
export function OrderSummary({ order, heading }: { order: Order; heading?: string }) {
  return (
    <div className="min-w-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          {heading ? <p className="truncate text-sm font-medium text-muted-foreground">{heading}</p> : null}
          <h3 className="flex flex-wrap items-center gap-x-2 text-lg font-semibold text-foreground">
            <span className="break-words">{order.pickup_location}</span>
            <ArrowRight className="size-4 shrink-0 text-primary" aria-label="to" />
            <span className="break-words">{order.delivery_location}</span>
          </h3>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <Fact icon={<Package className="size-4" aria-hidden="true" />} label="Cargo">
          {order.cargo_description}
        </Fact>
        <Fact icon={<Weight className="size-4" aria-hidden="true" />} label="Weight">
          {Number(order.weight_tonnes)} tonnes
        </Fact>
        <Fact icon={<CalendarDays className="size-4" aria-hidden="true" />} label="Preferred date">
          {formatDate(order.preferred_date)}
        </Fact>
        <Fact icon={<Languages className="size-4" aria-hidden="true" />} label="Preferred language">
          {order.preferred_language}
        </Fact>
        <Fact icon={<Truck className="size-4" aria-hidden="true" />} label="Vehicle needed">
          {order.vehicle_type ?? "Any vehicle type"}
        </Fact>
      </dl>
    </div>
  );
}

/** A registered driver's details and contact links, with the reason they match an order. */
export function DriverCard({
  driver,
  order,
  action,
}: {
  driver: Driver;
  order: Order;
  action?: ReactNode;
}) {
  const place = matchedPlace(driver, order.pickup_location);
  const speaks = driver.languages.includes(order.preferred_language);
  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h4 className="truncate font-display text-lg font-semibold text-foreground">{driver.name}</h4>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 break-words">
              {driver.city}
              {driver.service_areas.length > 0 ? ` · also ${driver.service_areas.join(", ")}` : ""}
            </span>
          </p>
        </div>
        {speaks ? (
          <Pill tone="green">Speaks {order.preferred_language}</Pill>
        ) : (
          <Pill tone="muted">No {order.preferred_language}</Pill>
        )}
      </div>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <Fact icon={<Truck className="size-4" aria-hidden="true" />} label="Vehicle">
          {driver.vehicle_type} · {driver.vehicle_number} · up to {Number(driver.capacity_tonnes)} tonnes
        </Fact>
        <Fact icon={<Languages className="size-4" aria-hidden="true" />} label="Languages">
          {driver.languages.join(", ")}
        </Fact>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        {place
          ? `Why this driver: their saved location “${place}” matches the pickup “${order.pickup_location}”, and their vehicle can carry this ${Number(order.weight_tonnes)}-tonne load.`
          : `This driver's saved locations do not match the pickup “${order.pickup_location}”.`}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ContactLinks phone={driver.phone} email={driver.email} />
        {action}
      </div>
    </article>
  );
}

export function MatchingNote() {
  return (
    <p className="rounded-lg border border-border bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
      Matching compares the city and area names saved in profiles and orders, so “Hyderabad” matches
      “Hyderabad, Telangana”. It is not GPS distance or live tracking.
    </p>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/5 p-5">
      <p className="text-sm text-destructive">We couldn't load this. Please check your connection and try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-md border border-destructive/50 px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/10"
      >
        Try again
      </button>
    </div>
  );
}
