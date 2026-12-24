import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { PackagePlus, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Detail, EmptyState, FieldError, LoadingBlock } from "@/components/cc";
import { DriverCard, LoadError, MatchingNote, OrderSummary, SectionHeading, StatCard } from "@/components/dashboard/shared";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { friendlyError, type Company, type Driver, type Order } from "@/lib/account";
import { LANGUAGES, VEHICLE_TYPES, type OrderStatus } from "@/lib/constants";
import { matchDriversForOrder } from "@/lib/matching";
import {
  ANY_VEHICLE,
  EMPTY_ORDER,
  candidateDriversQuery,
  companyOrdersQuery,
  companyStatsQuery,
  createOrder,
  driversByIdsQuery,
  formatDate,
  interestsForOrdersQuery,
  localToday,
  uniqueSorted,
  updateOrder,
  validateOrder,
  type OrderErrors,
  type OrderValues,
} from "@/lib/orders";

export type CompanyTab = "overview" | "new-order" | "orders" | "matches";

function useOrderUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { orderId: string; status: OrderStatus; driverId?: string }) =>
      updateOrder(input.orderId, {
        status: input.status,
        ...(input.driverId ? { accepted_driver_id: input.driverId } : {}),
      }),
    onSuccess: async (_order, input) => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(
        input.status === "accepted"
          ? "Driver chosen. The order is now accepted."
          : input.status === "in_transit"
            ? "Order marked as in transit."
            : input.status === "delivered"
              ? "Order marked as delivered."
              : "Order cancelled.",
      );
    },
    onError: (error) => toast.error(friendlyError(error)),
  });
}

function Overview({ company }: { company: Company }) {
  const stats = useQuery(companyStatsQuery(company.id));
  const orders = useQuery(companyOrdersQuery(company.id));
  const latest = (orders.data ?? []).slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Waiting for a driver" value={stats.data?.waiting ?? "–"} />
        <StatCard label="Accepted or in transit" value={stats.data?.active ?? "–"} />
        <StatCard label="Delivered" value={stats.data?.delivered ?? "–"} />
      </div>
      {stats.isError ? <LoadError onRetry={() => void stats.refetch()} /> : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to="/dashboard" search={{ tab: "new-order" }}>
            <PackagePlus aria-hidden="true" /> Place an order
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/dashboard" search={{ tab: "matches" }}>
            <Search aria-hidden="true" /> Find drivers
          </Link>
        </Button>
      </div>

      <section className="space-y-4">
        <SectionHeading title="Latest orders" />
        {orders.isError ? (
          <LoadError onRetry={() => void orders.refetch()} />
        ) : orders.isPending ? (
          <LoadingBlock label="Loading your orders…" />
        ) : latest.length === 0 ? (
          <EmptyState title="You have not placed an order yet">
            Place your first order to see which registered drivers can take it.
          </EmptyState>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {latest.map((order) => (
              <li key={order.id} className="rounded-2xl border border-border bg-card p-5">
                <OrderSummary order={order} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <SectionHeading title="Company details">
          Registered drivers see these details so they can contact you about an order.
        </SectionHeading>
        <dl className="grid gap-5 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
          <Detail label="Email">{company.email}</Detail>
          <Detail label="Phone">{company.phone}</Detail>
          <Detail label="Location">{company.city}</Detail>
          <Detail label="Languages">{company.languages.join(", ")}</Detail>
        </dl>
      </section>
    </div>
  );
}

function PlaceOrder({ company }: { company: Company }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const today = localToday();
  const [values, setValues] = useState<OrderValues>({
    ...EMPTY_ORDER,
    pickup: company.city,
    language: company.languages[0] ?? "",
  });
  const [errors, setErrors] = useState<OrderErrors>({});

  const set = (key: keyof OrderValues, value: string) => setValues((prev) => ({ ...prev, [key]: value }));

  const save = useMutation({
    mutationFn: (input: OrderValues) => createOrder(company.id, input),
    onSuccess: async (order) => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order placed. Here are the drivers who can take it.");
      await navigate({ to: "/dashboard", search: { tab: "matches", order: order.id } });
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = validateOrder(values, today);
    setErrors(found);
    if (Object.keys(found).length === 0) save.mutate(values);
  };

  const field = (key: keyof OrderValues) => ({
    id: `order-${key}`,
    value: values[key],
    "aria-invalid": errors[key] ? (true as const) : undefined,
    "aria-describedby": errors[key] ? `order-${key}-error` : undefined,
  });

  return (
    <div className="space-y-6">
      <SectionHeading title="Place an order">
        Tell drivers what needs to be moved. After you submit, you will see registered drivers near
        the pickup with a suitable vehicle.
      </SectionHeading>
      <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="order-pickup">Pickup location</Label>
            <Input {...field("pickup")} onChange={(e) => set("pickup", e.target.value)} placeholder="Hyderabad, Telangana" />
            <FieldError id="order-pickup-error" message={errors.pickup} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-delivery">Delivery location</Label>
            <Input {...field("delivery")} onChange={(e) => set("delivery", e.target.value)} placeholder="Bengaluru, Karnataka" />
            <FieldError id="order-delivery-error" message={errors.delivery} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="order-cargo">Cargo description</Label>
          <Textarea {...field("cargo")} onChange={(e) => set("cargo", e.target.value)} rows={3} placeholder="For example: 120 cartons of packaged food" />
          <FieldError id="order-cargo-error" message={errors.cargo} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="order-weight">Weight (tonnes)</Label>
            <Input {...field("weight")} onChange={(e) => set("weight", e.target.value)} inputMode="decimal" placeholder="8" />
            <FieldError id="order-weight-error" message={errors.weight} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-date">Preferred date</Label>
            <Input {...field("date")} onChange={(e) => set("date", e.target.value)} type="date" min={today} />
            <FieldError id="order-date-error" message={errors.date} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-language">Preferred language for communication</Label>
            <Select value={values.language} onValueChange={(v) => set("language", v)}>
              <SelectTrigger
                id="order-language"
                aria-invalid={errors.language ? true : undefined}
                aria-describedby={errors.language ? "order-language-error" : undefined}
              >
                <SelectValue placeholder="Choose a language" />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((language) => (
                  <SelectItem key={language} value={language}>
                    {language}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="order-language-error" message={errors.language} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-vehicleType">Vehicle type needed</Label>
            <Select value={values.vehicleType} onValueChange={(v) => set("vehicleType", v)}>
              <SelectTrigger id="order-vehicleType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY_VEHICLE}>Any vehicle type</SelectItem>
                {VEHICLE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {save.isError ? (
          <p role="alert" className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {friendlyError(save.error)}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={save.isPending} className="w-full sm:w-auto">
          {save.isPending ? "Placing your order…" : "Place order and find drivers"}
        </Button>
      </form>
      <MatchingNote />
    </div>
  );
}

function CancelOrderButton({ onConfirm, disabled }: { onConfirm: () => void; disabled: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled} className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive">
          Cancel order
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
          <AlertDialogDescription>
            Drivers will no longer see it as available. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep order</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Cancel order</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Tracking({ company }: { company: Company }) {
  const orders = useQuery(companyOrdersQuery(company.id));
  const list = orders.data ?? [];
  const openIds = uniqueSorted(list.filter((o) => o.status === "requested").map((o) => o.id));
  const interests = useQuery(interestsForOrdersQuery(openIds));
  const driverIds = uniqueSorted([
    ...(interests.data ?? []).map((i) => i.driver_id),
    ...list.map((o) => o.accepted_driver_id),
  ]);
  const drivers = useQuery(driversByIdsQuery(driverIds));
  const update = useOrderUpdate();

  const driverById = new Map<string, Driver>((drivers.data ?? []).map((d) => [d.id, d]));

  if (orders.isError) return <LoadError onRetry={() => void orders.refetch()} />;
  if (orders.isPending) return <LoadingBlock label="Loading your orders…" />;

  return (
    <div className="space-y-6">
      <SectionHeading title="Order tracking">
        You update the status yourself as the order moves along. It is not live GPS tracking.
      </SectionHeading>
      {list.length === 0 ? (
        <EmptyState title="No orders yet">
          <Link to="/dashboard" search={{ tab: "new-order" }} className="font-medium text-primary underline underline-offset-4">
            Place your first order
          </Link>{" "}
          to start.
        </EmptyState>
      ) : (
        <ul className="space-y-5">
          {list.map((order) => {
            const interested = (interests.data ?? [])
              .filter((i) => i.order_id === order.id)
              .map((i) => driverById.get(i.driver_id))
              .filter((d): d is Driver => !!d);
            const accepted = order.accepted_driver_id ? driverById.get(order.accepted_driver_id) : undefined;
            return (
              <li key={order.id} className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
                <OrderSummary order={order} heading={`Placed ${formatDate(order.created_at.slice(0, 10))}`} />

                {order.status === "requested" ? (
                  <div className="space-y-3 border-t border-border pt-4">
                    <p className="text-sm font-semibold text-foreground">
                      {interested.length === 0
                        ? "No driver has expressed interest yet."
                        : `Interested drivers (${interested.length})`}
                    </p>
                    {interested.map((driver) => (
                      <DriverCard
                        key={driver.id}
                        driver={driver}
                        order={order}
                        action={
                          <Button
                            size="sm"
                            disabled={update.isPending}
                            onClick={() => update.mutate({ orderId: order.id, status: "accepted", driverId: driver.id })}
                          >
                            Choose this driver
                          </Button>
                        }
                      />
                    ))}
                  </div>
                ) : null}

                {accepted && order.status !== "requested" ? (
                  <div className="space-y-3 border-t border-border pt-4">
                    <p className="text-sm font-semibold text-foreground">Driver for this order</p>
                    <DriverCard driver={accepted} order={order} />
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                  {order.status === "requested" ? (
                    <Button asChild size="sm" variant="outline">
                      <Link to="/dashboard" search={{ tab: "matches", order: order.id }}>
                        <Search aria-hidden="true" /> Find matching drivers
                      </Link>
                    </Button>
                  ) : null}
                  {order.status === "accepted" ? (
                    <Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ orderId: order.id, status: "in_transit" })}>
                      Mark as in transit
                    </Button>
                  ) : null}
                  {order.status === "in_transit" ? (
                    <Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ orderId: order.id, status: "delivered" })}>
                      Mark as delivered
                    </Button>
                  ) : null}
                  {order.status === "requested" || order.status === "accepted" ? (
                    <CancelOrderButton
                      disabled={update.isPending}
                      onConfirm={() => update.mutate({ orderId: order.id, status: "cancelled" })}
                    />
                  ) : null}
                  {order.status === "delivered" || order.status === "cancelled" ? (
                    <p className="text-sm text-muted-foreground">This order is closed.</p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function MatchList({ order }: { order: Order }) {
  const candidates = useQuery(candidateDriversQuery(Number(order.weight_tonnes), order.vehicle_type));
  const update = useOrderUpdate();

  if (candidates.isError) return <LoadError onRetry={() => void candidates.refetch()} />;
  if (candidates.isPending) return <LoadingBlock label="Looking for drivers…" />;

  const matches = matchDriversForOrder(order, candidates.data);
  if (matches.length === 0) {
    return (
      <EmptyState title="No matching drivers were found">
        No registered driver has a saved location that matches “{order.pickup_location}” with a{" "}
        {order.vehicle_type ? order.vehicle_type.toLowerCase() : "vehicle"} that can carry{" "}
        {Number(order.weight_tonnes)} tonnes. Try a wider pickup area (for example the city name
        only), choose “Any vehicle type”, or split the load into smaller orders. Language never
        hides a driver — it only changes the order of the list.
      </EmptyState>
    );
  }
  const speaking = matches.filter((m) => m.languageMatch).length;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {matches.length} {matches.length === 1 ? "driver matches" : "drivers match"} this order.{" "}
        {speaking > 0
          ? `${speaking} speak ${order.preferred_language} and are listed first.`
          : `None of them list ${order.preferred_language}, so check which language suits you both.`}
      </p>
      <ul className="grid gap-4 lg:grid-cols-2">
        {matches.map(({ item }) => (
          <li key={item.id}>
            <DriverCard
              driver={item}
              order={order}
              action={
                order.status === "requested" ? (
                  <Button
                    size="sm"
                    disabled={update.isPending}
                    onClick={() => update.mutate({ orderId: order.id, status: "accepted", driverId: item.id })}
                  >
                    Choose this driver
                  </Button>
                ) : undefined
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Matches({ company, orderId }: { company: Company; orderId: string | undefined }) {
  const navigate = useNavigate();
  const orders = useQuery(companyOrdersQuery(company.id));

  if (orders.isError) return <LoadError onRetry={() => void orders.refetch()} />;
  if (orders.isPending) return <LoadingBlock label="Loading your orders…" />;

  const list = orders.data;
  const selected =
    list.find((o) => o.id === orderId) ?? list.find((o) => o.status === "requested") ?? list[0];

  return (
    <div className="space-y-6">
      <SectionHeading title="Driver contacts and matches">
        Registered drivers whose saved location matches the pickup and whose vehicle suits the load.
        Call or email them directly, then choose the driver you agree with.
      </SectionHeading>
      {!selected ? (
        <EmptyState title="Place an order to see matching drivers">
          <Link to="/dashboard" search={{ tab: "new-order" }} className="font-medium text-primary underline underline-offset-4">
            Place an order
          </Link>{" "}
          and matching drivers will appear here.
        </EmptyState>
      ) : (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="match-order">Order</Label>
            <Select
              value={selected.id}
              onValueChange={(id) => void navigate({ to: "/dashboard", search: { tab: "matches", order: id } })}
            >
              <SelectTrigger id="match-order" className="h-11 sm:max-w-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {list.map((order) => (
                  <SelectItem key={order.id} value={order.id}>
                    {order.pickup_location} → {order.delivery_location} · {formatDate(order.preferred_date)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <OrderSummary order={selected} />
          </div>
          <MatchList key={selected.id} order={selected} />
          <MatchingNote />
        </>
      )}
    </div>
  );
}

export function CompanyDashboard({
  company,
  tab,
  orderId,
}: {
  company: Company;
  tab: CompanyTab;
  orderId: string | undefined;
}) {
  if (tab === "new-order") return <PlaceOrder company={company} />;
  if (tab === "orders") return <Tracking company={company} />;
  if (tab === "matches") return <Matches company={company} orderId={orderId} />;
  return <Overview company={company} />;
}
