import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Search, Truck } from "lucide-react";
import { toast } from "sonner";

import { ContactLinks, Detail, EmptyState, LoadingBlock, Notice, Pill } from "@/components/cc";
import { LoadError, MatchingNote, OrderSummary, SectionHeading, StatCard } from "@/components/dashboard/shared";
import { RegistrationForm } from "@/components/RegistrationForm";
import { Button } from "@/components/ui/button";
import {
  driverToValues,
  friendlyError,
  saveProfile,
  type Company,
  type Driver,
  type Order,
} from "@/lib/account";
import { matchOrdersForDriver, matchedPlace } from "@/lib/matching";
import {
  addInterest,
  companiesByIdsQuery,
  driverInterestsQuery,
  driverOrdersQuery,
  removeInterest,
  uniqueSorted,
} from "@/lib/orders";
import type { RegistrationValues } from "@/lib/registration";

export type DriverTab = "overview" | "available" | "profile" | "tracking";

function useDriverData(driver: Driver) {
  const orders = useQuery(driverOrdersQuery(driver.id));
  const interests = useQuery(driverInterestsQuery(driver.id));
  const companies = useQuery(
    companiesByIdsQuery(uniqueSorted((orders.data ?? []).map((o) => o.company_id))),
  );

  const all = orders.data ?? [];
  const interestIds = new Set((interests.data ?? []).map((i) => i.order_id));
  const companyById = new Map<string, Company>((companies.data ?? []).map((c) => [c.id, c]));
  const available = matchOrdersForDriver(
    driver,
    all.filter((o) => o.status === "requested"),
  );
  const mine = all.filter((o) => o.accepted_driver_id === driver.id);
  const waiting = all.filter((o) => o.status === "requested" && interestIds.has(o.id));

  return {
    isPending: orders.isPending || interests.isPending,
    isError: orders.isError || interests.isError,
    retry: () => {
      void orders.refetch();
      void interests.refetch();
    },
    available,
    mine,
    waiting,
    interestIds,
    companyById,
  };
}

function useInterest(driver: Driver) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { orderId: string; interested: boolean }) =>
      input.interested ? addInterest(input.orderId, driver.id) : removeInterest(input.orderId, driver.id),
    onSuccess: async (_result, input) => {
      await queryClient.invalidateQueries({ queryKey: ["interests"] });
      toast.success(
        input.interested
          ? "Interest sent. The company can now see your details."
          : "Interest withdrawn.",
      );
    },
    onError: (error) => toast.error(friendlyError(error)),
  });
}

function DriverOrderCard({
  order,
  driver,
  company,
  interested,
  interest,
}: {
  order: Order;
  driver: Driver;
  company: Company | undefined;
  interested: boolean;
  interest: ReturnType<typeof useInterest>;
}) {
  const place = matchedPlace(driver, order.pickup_location);
  const speaks = driver.languages.includes(order.preferred_language);
  return (
    <article className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <OrderSummary order={order} heading={company?.name ?? "Company"} />
      <div className="flex flex-wrap gap-2">
        {speaks ? (
          <Pill tone="green">You speak {order.preferred_language}</Pill>
        ) : (
          <Pill tone="muted">Company prefers {order.preferred_language}</Pill>
        )}
        {interested ? <Pill tone="gold">You expressed interest</Pill> : null}
      </div>
      {order.status === "requested" && place ? (
        <p className="text-xs text-muted-foreground">
          Why you see this: your saved location “{place}” matches the pickup “{order.pickup_location}”,
          and your {driver.vehicle_type.toLowerCase()} (up to {Number(driver.capacity_tonnes)} tonnes)
          can carry it.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        {company ? <ContactLinks phone={company.phone} email={company.email} /> : null}
        {order.status === "requested" ? (
          interested ? (
            <Button
              size="sm"
              variant="outline"
              disabled={interest.isPending}
              onClick={() => interest.mutate({ orderId: order.id, interested: false })}
            >
              Withdraw interest
            </Button>
          ) : (
            <Button
              size="sm"
              disabled={interest.isPending}
              onClick={() => interest.mutate({ orderId: order.id, interested: true })}
            >
              I'm interested
            </Button>
          )
        ) : null}
      </div>
    </article>
  );
}

function Overview({ driver }: { driver: Driver }) {
  const data = useDriverData(driver);
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Orders that match you" value={data.isPending ? "–" : data.available.length} />
        <StatCard label="Waiting for the company" value={data.isPending ? "–" : data.waiting.length} />
        <StatCard
          label="Orders given to you"
          value={data.isPending ? "–" : data.mine.filter((o) => o.status === "accepted" || o.status === "in_transit").length}
        />
      </div>
      {data.isError ? <LoadError onRetry={data.retry} /> : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to="/dashboard" search={{ tab: "available" }}>
            <Search aria-hidden="true" /> See available orders
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/dashboard" search={{ tab: "profile" }}>
            <Truck aria-hidden="true" /> Edit my vehicle and profile
          </Link>
        </Button>
      </div>

      <section className="space-y-4">
        <SectionHeading title="Your details">
          Registered companies see these details when your vehicle suits their order.
        </SectionHeading>
        <dl className="grid gap-5 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
          <Detail label="Email">{driver.email}</Detail>
          <Detail label="Phone">{driver.phone}</Detail>
          <Detail label="Location">{driver.city}</Detail>
          <Detail label="Other service areas">
            {driver.service_areas.length > 0 ? driver.service_areas.join(", ") : "None added"}
          </Detail>
          <Detail label="Languages">{driver.languages.join(", ")}</Detail>
          <Detail label="Vehicle">
            {driver.vehicle_type} · {driver.vehicle_number} · up to {Number(driver.capacity_tonnes)} tonnes
          </Detail>
        </dl>
      </section>
    </div>
  );
}

function Available({ driver }: { driver: Driver }) {
  const data = useDriverData(driver);
  const interest = useInterest(driver);

  return (
    <div className="space-y-6">
      <SectionHeading title="Available orders">
        Open orders picked up in {driver.city}
        {driver.service_areas.length > 0 ? ` or ${driver.service_areas.join(", ")}` : ""} that your{" "}
        {driver.vehicle_type.toLowerCase()} can carry. Orders in a language you speak come first.
      </SectionHeading>
      {data.isError ? (
        <LoadError onRetry={data.retry} />
      ) : data.isPending ? (
        <LoadingBlock label="Looking for orders…" />
      ) : data.available.length === 0 ? (
        <EmptyState title="No open orders match you right now">
          No company has an open order with a pickup that matches your saved locations and fits a{" "}
          {driver.vehicle_type.toLowerCase()} of up to {Number(driver.capacity_tonnes)} tonnes.{" "}
          <Link to="/dashboard" search={{ tab: "profile" }} className="font-medium text-primary underline underline-offset-4">
            Add more service areas
          </Link>{" "}
          to see orders from other cities.
        </EmptyState>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {data.available.map(({ item }) => (
            <li key={item.id}>
              <DriverOrderCard
                order={item}
                driver={driver}
                company={data.companyById.get(item.company_id)}
                interested={data.interestIds.has(item.id)}
                interest={interest}
              />
            </li>
          ))}
        </ul>
      )}
      <MatchingNote />
    </div>
  );
}

function Profile({ driver }: { driver: Driver }) {
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (values: RegistrationValues) => saveProfile("driver", driver.user_id, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["account"] });
      toast.success("Your profile is saved.");
    },
  });

  return (
    <div className="space-y-6">
      <SectionHeading title="My vehicle and profile">
        Keep your location, languages and vehicle up to date. They decide which orders you see and
        which companies can find you.
      </SectionHeading>
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <RegistrationForm
          role="driver"
          initial={driverToValues(driver)}
          submitLabel="Save changes"
          pendingLabel="Saving…"
          pending={save.isPending}
          error={save.isError ? friendlyError(save.error) : null}
          onSubmit={(values) => save.mutate(values)}
        />
      </div>
    </div>
  );
}

function Tracking({ driver }: { driver: Driver }) {
  const data = useDriverData(driver);
  const interest = useInterest(driver);

  if (data.isError) return <LoadError onRetry={data.retry} />;
  if (data.isPending) return <LoadingBlock label="Loading your orders…" />;

  const card = (order: Order) => (
    <li key={order.id}>
      <DriverOrderCard
        order={order}
        driver={driver}
        company={data.companyById.get(order.company_id)}
        interested={data.interestIds.has(order.id)}
        interest={interest}
      />
    </li>
  );

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <SectionHeading title="Orders given to you">
          The company chose you for these orders and updates the status as the load moves.
        </SectionHeading>
        {data.mine.length === 0 ? (
          <EmptyState title="No company has chosen you for an order yet">
            Express interest in an order and call the company to agree the details.
          </EmptyState>
        ) : (
          <ul className="grid gap-5 lg:grid-cols-2">{data.mine.map(card)}</ul>
        )}
      </section>
      <section className="space-y-4">
        <SectionHeading title="Waiting for the company">
          Orders you expressed interest in that are still open.
        </SectionHeading>
        {data.waiting.length === 0 ? (
          <EmptyState title="You have no open interests" />
        ) : (
          <ul className="grid gap-5 lg:grid-cols-2">{data.waiting.map(card)}</ul>
        )}
      </section>
      <Notice>
        If a company chooses another driver for an order, it is removed from this list. Statuses are
        set by the company; this is not live GPS tracking.
      </Notice>
    </div>
  );
}

export function DriverDashboard({ driver, tab }: { driver: Driver; tab: DriverTab }) {
  if (tab === "available") return <Available driver={driver} />;
  if (tab === "profile") return <Profile driver={driver} />;
  if (tab === "tracking") return <Tracking driver={driver} />;
  return <Overview driver={driver} />;
}
