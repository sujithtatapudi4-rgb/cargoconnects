import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { Building2, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { LoadingBlock, Notice } from "@/components/cc";
import { Logo } from "@/components/Logo";
import { RegistrationForm } from "@/components/RegistrationForm";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { accountQuery, friendlyError, saveProfile } from "@/lib/account";
import { ROLE_LABEL, isRole, type Role } from "@/lib/constants";
import {
  EMPTY_REGISTRATION,
  clearPendingRegistration,
  readPendingRegistration,
  type RegistrationValues,
} from "@/lib/registration";

export const Route = createFileRoute("/onboarding")({
  validateSearch: z.object({ role: z.string().optional() }),
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: "Finish your account — CargoConnect" },
      { name: "description", content: "Confirm your details to finish creating your CargoConnect account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Finish your account — CargoConnect" },
      { property: "og:description", content: "Confirm your details to finish creating your CargoConnect account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: session } = lovable.auth.useSession();
  const userId = session?.user.id ?? "";
  const account = useQuery({ ...accountQuery(userId), enabled: !!session });

  // Details typed before sign-up are only a pre-fill; they may be missing on another device.
  const [prefill, setPrefill] = useState<{ role: Role | null; values: RegistrationValues } | null>(null);
  useEffect(() => {
    const saved = readPendingRegistration();
    setPrefill({ role: saved?.role ?? null, values: saved?.values ?? EMPTY_REGISTRATION });
  }, []);

  const [chosenRole, setChosenRole] = useState<Role | null>(null);
  const role: Role | null = isRole(search.role) ? search.role : (chosenRole ?? prefill?.role ?? null);

  useEffect(() => {
    if (account.data) void navigate({ to: "/dashboard", replace: true });
  }, [account.data, navigate]);

  const save = useMutation({
    mutationFn: async (values: RegistrationValues) => {
      if (!role || !userId) throw new Error("Missing account type");
      await saveProfile(role, userId, values);
    },
    onSuccess: async () => {
      clearPendingRegistration();
      await queryClient.invalidateQueries({ queryKey: ["account"] });
      await navigate({ to: "/dashboard", replace: true });
    },
  });

  const body = () => {
    if (account.isError) {
      return (
        <div role="alert" className="space-y-4">
          <p className="text-destructive">We couldn't check your account. Please try again.</p>
          <Button onClick={() => void account.refetch()}>Try again</Button>
        </div>
      );
    }
    if (!session || account.isPending || account.data || !prefill) {
      return <LoadingBlock label="Checking your account…" />;
    }
    if (!role) {
      return (
        <div className="space-y-4">
          <p className="text-muted-foreground">Choose the type of account you want to create.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="lg" className="h-14" onClick={() => setChosenRole("company")}>
              <Building2 aria-hidden="true" /> Company
            </Button>
            <Button size="lg" variant="outline" className="h-14 border-primary text-primary" onClick={() => setChosenRole("driver")}>
              <Truck aria-hidden="true" /> Driver / Vehicle Owner
            </Button>
          </div>
        </div>
      );
    }
    const initial =
      prefill.role === role
        ? prefill.values
        : { ...EMPTY_REGISTRATION, email: session.user.email ?? "" };
    return (
      <div className="space-y-5">
        <p className="text-muted-foreground">
          You are creating a <span className="font-semibold text-primary">{ROLE_LABEL[role]}</span>{" "}
          account. Check your details and confirm to finish.
        </p>
        <RegistrationForm
          key={role}
          role={role}
          initial={{ ...initial, email: initial.email || (session.user.email ?? "") }}
          submitLabel="Confirm and open my dashboard"
          pendingLabel="Saving your details…"
          pending={save.isPending}
          error={save.isError ? friendlyError(save.error) : null}
          onSubmit={(values) => save.mutate(values)}
        />
        <Notice>
          Your name, city, languages, phone and email are shown to registered{" "}
          {role === "company" ? "drivers" : "companies"} so they can match with and contact you.
        </Notice>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <Link to="/" aria-label="CargoConnect home">
          <Logo />
        </Link>
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-foreground">Finish your account</h1>
          <div className="mt-4">{body()}</div>
        </div>
      </div>
    </div>
  );
}
