import { SignInButton } from "@lovable.dev/lovable-auth-js";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Building2, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { FieldError, Notice } from "@/components/cc";
import { Logo } from "@/components/Logo";
import { RegistrationForm } from "@/components/RegistrationForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lovable } from "@/integrations/lovable-client";
import { ROLE_LABEL, isRole, type Role } from "@/lib/constants";
import {
  EMPTY_REGISTRATION,
  emailSchema,
  savePendingRegistration,
  type RegistrationValues,
} from "@/lib/registration";

export const Route = createFileRoute("/auth/$role")({
  validateSearch: z.object({
    mode: z.string().optional(),
    error: z.string().optional(),
    error_description: z.string().optional(),
  }),
  loader: ({ params }) => {
    if (!isRole(params.role)) throw notFound();
  },
  head: ({ params }) => {
    const label = isRole(params.role) ? ROLE_LABEL[params.role] : "Account";
    const title = `${label} login — CargoConnect`;
    const description = `Log in or create a ${label} account on CargoConnect.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: AuthPage,
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Account type not found</h1>
      <Button asChild>
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  ),
  errorComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">This page didn't load</h1>
      <Button asChild>
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  ),
});

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function errorText(error: unknown): string | null {
  if (!error) return null;
  if (typeof error === "object" && "name" in error && error.name === "AbortError") return null;
  if (typeof error === "string") return error;
  if (error instanceof Error && error.message) return error.message;
  return "Sign-in did not complete. Please try again.";
}

function AuthPage() {
  const { role: rawRole } = Route.useParams();
  const role: Role = isRole(rawRole) ? rawRole : "company";
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  const errorCallbackURL = `/auth/${role}`;
  const dashboardURL = `/dashboard?as=${role}`;
  const onboardingURL = `/onboarding?role=${role}`;
  const mode = search.mode === "register" ? "register" : "login";
  const label = ROLE_LABEL[role];
  const other: Role = role === "company" ? "driver" : "company";

  const startEmailSignIn = async (address: string, callbackURL: string) => {
    setPending(true);
    setSignInError(null);
    const { error } = await lovable.auth.signIn({
      callbackURL,
      errorCallbackURL,
      loginMethod: "email",
      loginHint: address,
      locale: "en",
    });
    setPending(false);
    const message = errorText(error);
    if (message) setSignInError(message);
    else if (!error) void router.invalidate();
  };

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }
    setEmailError(undefined);
    void startEmailSignIn(parsed.data, dashboardURL);
  };

  const handleRegister = (values: RegistrationValues) => {
    savePendingRegistration(role, values);
    void startEmailSignIn(values.email.trim(), onboardingURL);
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="CargoConnect home">
            <Logo />
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" /> Home
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/40 text-primary">
              {role === "company" ? <Building2 aria-hidden="true" /> : <Truck aria-hidden="true" />}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Account type
              </p>
              <h1 className="text-2xl font-bold text-foreground">{label}</h1>
            </div>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Everything on this screen is for a {label} account.{" "}
            <Link to="/auth/$role" params={{ role: other }} className="text-primary underline underline-offset-4">
              I'm a {ROLE_LABEL[other]} instead
            </Link>
          </p>

          {search.error ? (
            <div role="alert" className="mt-5 rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm">
              <p className="font-semibold text-destructive">Sign-in did not complete.</p>
              <p className="mt-1 text-foreground/90">
                {search.error_description ?? "Please try again below."}
              </p>
            </div>
          ) : null}

          {session ? (
            <div className="mt-6 space-y-4">
              <p>
                You are signed in{session.user.email ? ` as ${session.user.email}` : ""}.
              </p>
              <Button asChild size="lg">
                <Link to="/dashboard" search={{ as: role }}>
                  Go to my dashboard
                </Link>
              </Button>
            </div>
          ) : (
            <Tabs
              value={mode}
              onValueChange={(next) =>
                void navigate({ to: ".", search: next === "register" ? { mode: "register" } : {}, replace: true })
              }
              className="mt-6"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Create account</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-6 space-y-5">
                <SignInButton
                  client={lovable.auth}
                  callbackURL={dashboardURL}
                  errorCallbackURL={errorCallbackURL}
                  loginMethod="google"
                  locale="en"
                  onSignedIn={() => {
                    void router.invalidate();
                  }}
                  onError={(error) => setSignInError(errorText(error))}
                >
                  <Button
                    type="button"
                    className="h-11 w-full gap-2.5 border border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F2F2F2]"
                  >
                    <GoogleLogo /> Continue with Google
                  </Button>
                </SignInButton>
                <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
                </div>
                <form onSubmit={handleLogin} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="login-email">{role === "company" ? "Company email" : "Email"}</Label>
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={emailError ? true : undefined}
                      aria-describedby={emailError ? "login-email-error" : undefined}
                      className="h-11"
                    />
                    <FieldError id="login-email-error" message={emailError} />
                  </div>
                  <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
                    {pending ? "Opening secure sign-in…" : `Log in as ${label}`}
                  </Button>
                </form>
                <Notice>
                  Next, you enter your password on CargoConnect's secure sign-in page. You can show
                  or hide the password and reset a forgotten one there.
                </Notice>
              </TabsContent>

              <TabsContent value="register" className="mt-6 space-y-5">
                <RegistrationForm
                  role={role}
                  initial={EMPTY_REGISTRATION}
                  submitLabel={`Create ${label} account`}
                  pendingLabel="Opening secure sign-up…"
                  pending={pending}
                  error={null}
                  onSubmit={handleRegister}
                />
                <Notice>
                  After this step you choose your password on CargoConnect's secure sign-in page
                  (with a show/hide control), then confirm these details to finish.
                </Notice>
              </TabsContent>

              {signInError ? (
                <p role="alert" className="mt-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {signInError}
                </p>
              ) : null}
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}
