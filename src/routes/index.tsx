import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Check, MapPin, Package, Search, Truck, Weight } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import videoAsset from "@/assets/trucks_yard.mp4.asset.json";
import posterAsset from "@/assets/trucks_yard_poster.jpg.asset.json";
import { EmptyState, Pill } from "@/components/cc";
import { Logo } from "@/components/Logo";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SAMPLE_LOADS, VEHICLE_TYPES } from "@/lib/constants";
import { useLanguage } from "@/lib/i18n";

const DESCRIPTION =
  "CargoConnect connects companies that need goods moved with drivers and vehicle owners, matched by location, language and vehicle capacity.";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ q: z.string().optional(), truck: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "CargoConnect — Good loads. Safer destinations." },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "CargoConnect — Good loads. Safer destinations." },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function HeroVideo() {
  // The still image always shows; the video is added only when motion is welcome.
  const [playVideo, setPlayVideo] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlayVideo(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <>
      <img
        src={posterAsset.url}
        alt=""
        fetchPriority="high"
        width={1280}
        height={720}
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      {playVideo ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterAsset.url}
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 -z-20 size-full object-cover"
        >
          <source src={videoAsset.url} type="video/mp4" />
        </video>
      ) : null}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/80 to-ink/35" />
    </>
  );
}

function RoleCard({
  id,
  icon,
  title,
  text,
  points,
  role,
  cta,
}: {
  id?: string;
  icon: React.ReactNode;
  title: string;
  text: string;
  points: string[];
  role: "company" | "driver";
  cta: string;
}) {
  return (
    <article id={id} className="flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-8">
      <div className="flex size-12 items-center justify-center rounded-xl border border-primary/40 text-primary">
        {icon}
      </div>
      <h3 className="mt-5 text-2xl font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-muted-foreground">{text}</p>
      <ul className="mt-5 space-y-3">
        {points.map((point) => (
          <li key={point} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm">
            <Check className="mt-0.5 size-4 text-success" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-7">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link to="/auth/$role" params={{ role }} search={{ mode: "register" }}>
            {cta} <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}

function Index() {
  const { t } = useLanguage();
  const { q = "", truck = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const setFilter = (next: { q?: string; truck?: string }) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const merged = { ...prev, ...next };
        return {
          ...(merged.q ? { q: merged.q } : {}),
          ...(merged.truck && merged.truck !== "all" ? { truck: merged.truck } : {}),
        };
      },
      replace: true,
      resetScroll: false,
    });

  const needle = q.trim().toLowerCase();
  const loads = SAMPLE_LOADS.filter(
    (load) =>
      (truck === "all" || load.vehicleType === truck) &&
      (!needle ||
        [load.pickup, load.destination, load.goods].some((v) => v.toLowerCase().includes(needle))),
  );

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden bg-ink">
          <HeroVideo />
          <div className="mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center px-4 py-20">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-glow">
              {t.tagline}
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-ink-foreground sm:text-6xl">
              {t.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-foreground/90">{t.heroText}</p>
            <p className="mt-8 text-sm font-medium text-ink-muted">{t.heroPrompt}</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 text-base shadow-(--shadow-brand)">
                <Link to="/auth/$role" params={{ role: "company" }}>
                  <Building2 aria-hidden="true" /> {t.company}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-ink-foreground/70 bg-transparent text-base text-ink-foreground hover:bg-ink-foreground hover:text-ink">
                <Link to="/auth/$role" params={{ role: "driver" }}>
                  <Truck aria-hidden="true" /> {t.driver}
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl">{t.howTitle}</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {t.howText}
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <RoleCard
              icon={<Truck className="size-6" aria-hidden="true" />}
              title={t.driverCardTitle}
              text={t.driverCardText}
              points={t.driverPoints}
              role="driver"
              cta={t.driverCta}
            />
            <RoleCard
              id="for-companies"
              icon={<Building2 className="size-6" aria-hidden="true" />}
              title={t.companyCardTitle}
              text={t.companyCardText}
              points={t.companyPoints}
              role="company"
              cta={t.companyCta}
            />
          </div>
        </section>

        <section id="find-cargo" className="border-y border-border bg-secondary/60">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">{t.samplesTitle}</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              {t.samplesText}
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  type="search"
                  aria-label={t.searchLabel}
                  placeholder={t.searchPlaceholder}
                  value={q}
                  onChange={(e) => setFilter({ q: e.target.value })}
                  className="h-11 pl-9"
                />
              </div>
              <Select value={truck} onValueChange={(v) => setFilter({ truck: v })}>
                <SelectTrigger aria-label={t.truckLabel} className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.allTrucks}</SelectItem>
                  {VEHICLE_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {loads.length === 0 ? (
              <div className="mt-8">
                <EmptyState title={t.noSamplesTitle}>
                  {t.noSamplesText}
                </EmptyState>
              </div>
            ) : (
              <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {loads.map((load) => (
                  <li key={load.id} className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <Pill tone="muted">{t.sample}</Pill>
                      <Pill tone="green">{t.open}</Pill>
                    </div>
                    <p className="mt-4 flex items-center gap-2 font-display text-lg font-semibold">
                      <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="min-w-0 truncate">
                        {load.pickup} → {load.destination}
                      </span>
                    </p>
                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Package className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        <dt className="sr-only">Goods</dt>
                        <dd>{load.goods}</dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <Weight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        <dt className="sr-only">Weight</dt>
                        <dd>{load.weightTonnes} {t.tonnes}</dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <Truck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        <dt className="sr-only">Vehicle type</dt>
                        <dd>{load.vehicleType}</dd>
                      </div>
                    </dl>
                    <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
                      {t.sampleBudget}{" "}
                      <span className="font-semibold text-primary">{load.budget}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="rounded-3xl border border-primary/25 bg-accent px-6 py-14 text-center shadow-(--shadow-brand)">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              {t.ctaTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              {t.ctaText}
            </p>
            <Button asChild size="lg" className="mt-7 h-12 text-base">
              <Link to="/auth/$role" params={{ role: "company" }} search={{ mode: "register" }}>
                {t.ctaButton} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[minmax(0,2fr)_1fr_1fr]">
          <div>
            <Logo onDark />
            <p className="mt-3 max-w-sm text-sm text-ink-muted">
              {t.footerText}
            </p>
          </div>
          <nav aria-label="Explore" className="space-y-2 text-sm">
            <p className="font-semibold text-ink-foreground">{t.footerExplore}</p>
            <a href="#how-it-works" className="block text-ink-muted hover:text-ink-foreground">{t.navHow}</a>
            <a href="#find-cargo" className="block text-ink-muted hover:text-ink-foreground">{t.navFind}</a>
            <a href="#for-companies" className="block text-ink-muted hover:text-ink-foreground">{t.navCompanies}</a>
          </nav>
          <nav aria-label="Accounts" className="space-y-2 text-sm">
            <p className="font-semibold text-ink-foreground">{t.footerAccounts}</p>
            <Link to="/auth/$role" params={{ role: "company" }} className="block text-ink-muted hover:text-ink-foreground">
              {t.companyLogin}
            </Link>
            <Link to="/auth/$role" params={{ role: "driver" }} className="block text-ink-muted hover:text-ink-foreground">
              {t.driverLogin}
            </Link>
          </nav>
        </div>
        <p className="border-t border-ink-foreground/15 py-5 text-center text-xs text-ink-muted">
          {t.footerNote}
        </p>
      </footer>
    </div>
  );
}
