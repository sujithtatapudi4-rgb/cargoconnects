import { SignOutButton } from "@lovable.dev/lovable-auth-js";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { z } from "zod";

import { Detail, LoadingBlock, Notice } from "@/components/cc";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { accountQuery } from "@/lib/account";
import { ROLE_LABEL, isRole } from "@/lib/constants";

export const Route = createFileRoute("/dashboard")({
  validateSearch: z.object({ as: z.string().optional() }),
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
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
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
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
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
            <dl className="grid gap-5 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
              <Detail label="Email">{profile.email}</Detail>
              <Detail label="Phone">{profile.phone}</Detail>
              <Detail label="Location">{profile.city}</Detail>
              <Detail label="Languages">{profile.languages.join(", ")}</Detail>
              {account.data.role === "driver" ? (
                <>
                  <Detail label="Vehicle">
                    {account.data.driver.vehicle_type} · {account.data.driver.vehicle_number}
                  </Detail>
                  <Detail label="Capacity">{account.data.driver.capacity_tonnes} tonnes</Detail>
                </>
              ) : null}
            </dl>
            <Notice>
              Your details are saved. Placing orders, order tracking and driver matching are not
              available on this page yet.
            </Notice>
          </>
        )}
      </main>
    </div>
  );
}
