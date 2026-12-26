import { SignOutButton } from "@lovable.dev/lovable-auth-js";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { z } from "zod";

import { LoadingBlock, Notice } from "@/components/cc";
import { CompanyDashboard, type CompanyTab } from "@/components/dashboard/CompanyDashboard";
import { DriverDashboard, type DriverTab } from "@/components/dashboard/DriverDashboard";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { accountQuery } from "@/lib/account";
import { ROLE_LABEL, isRole } from "@/lib/constants";
import { cn } from "@/lib/utils";

const COMPANY_TABS: { key: CompanyTab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "new-order", label: "Place an order" },
  { key: "orders", label: "Order tracking" },
  { key: "matches", label: "Driver matches" },
];
const DRIVER_TABS: { key: DriverTab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "available", label: "Available orders" },
  { key: "profile", label: "My vehicle / profile" },
  { key: "tracking", label: "Order tracking" },
];

function pickTab<T extends string>(tabs: { key: T }[], value: string | undefined, fallback: T): T {
  return tabs.find((tab) => tab.key === value)?.key ?? fallback;
}

function TabNav<T extends string>({ tabs, current }: { tabs: { key: T; label: string }[]; current: T }) {
  return (
    <nav aria-label="Dashboard sections" className="flex gap-1 overflow-x-auto border-b border-border">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          to="/dashboard"
          search={tab.key === "overview" ? {} : { tab: tab.key }}
          aria-current={tab.key === current ? "page" : undefined}
          className={cn(
            "-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors",
            tab.key === current
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

export const Route = createFileRoute("/dashboard")({
  validateSearch: z.object({
    as: z.string().optional(),
    tab: z.string().optional(),
    order: z.string().optional(),
  }),
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: "Dashboard — CargoConnect" },
      { name: "description", content: "Your CargoConnect account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Dashboard — CargoConnect" },
      { property: "og:description", content: "Your CargoConnect account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const account = useQuery({ ...accountQuery(session?.user.id ?? ""), enabled: !!session });

  // A signed-in user without a saved profile finishes registration first.
  useEffect(() => {
    if (account.isSuccess && account.data === null) {
      void navigate({
        to: "/onboarding",
        search: isRole(search.as) ? { role: search.as } : {},
        replace: true,
      });
    }
  }, [account.isSuccess, account.data, navigate, search.as]);

  const profile = account.data
    ? account.data.role === "company"
      ? account.data.company
      : account.data.driver
    : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" aria-label="CargoConnect home">
            <Logo />
          </Link>
          <SignOutButton
            client={lovable.auth}
            callbackURL="/"
            onSignedOut={() => {
              void router.invalidate();
            }}
          >
            <Button variant="outline" size="sm">
              Sign out
            </Button>
          </SignOutButton>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        {account.isError ? (
          <div role="alert" className="space-y-4">
            <p className="text-destructive">We couldn't load your account. Please try again.</p>
            <Button onClick={() => void account.refetch()}>Try again</Button>
          </div>
        ) : !account.data || !profile ? (
          <LoadingBlock label="Loading your account…" />
        ) : (
          <>
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                {ROLE_LABEL[account.data.role]} account
              </p>
              <h1 className="mt-1 text-3xl font-bold text-foreground">{profile.name}</h1>
            </div>
            {isRole(search.as) && search.as !== account.data.role ? (
              <Notice>
                This login is registered as a {ROLE_LABEL[account.data.role]} account, so that is
                what you see here.
              </Notice>
            ) : null}
            {account.data.role === "company" ? (
              <>
                <TabNav tabs={COMPANY_TABS} current={pickTab(COMPANY_TABS, search.tab, "overview")} />
                <CompanyDashboard
                  company={account.data.company}
                  tab={pickTab(COMPANY_TABS, search.tab, "overview")}
                  orderId={search.order}
                />
              </>
            ) : (
              <>
                <TabNav tabs={DRIVER_TABS} current={pickTab(DRIVER_TABS, search.tab, "overview")} />
                <DriverDashboard
                  driver={account.data.driver}
                  tab={pickTab(DRIVER_TABS, search.tab, "overview")}
                />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
