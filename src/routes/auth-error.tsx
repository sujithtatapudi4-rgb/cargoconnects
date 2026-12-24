import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth-error")({
  validateSearch: z.object({
    error: z.string().optional(),
    error_description: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Sign-in problem — CargoConnect" },
      { name: "description", content: "Sign-in did not complete. Start again as a company or a driver." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Sign-in problem — CargoConnect" },
      { property: "og:description", content: "Sign-in did not complete. Start again as a company or a driver." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthErrorPage,
});

function AuthErrorPage() {
  const search = Route.useSearch();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-foreground">Sign-in did not complete</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {search.error_description ?? "Please start again and choose your account type."}
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Button asChild size="lg">
            <Link to="/auth/$role" params={{ role: "company" }}>
              Try again as Company
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/auth/$role" params={{ role: "driver" }}>
              Try again as Driver / Vehicle Owner
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
