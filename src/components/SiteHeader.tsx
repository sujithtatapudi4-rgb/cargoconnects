import { Link } from "@tanstack/react-router";
import { Globe } from "lucide-react";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { lovable } from "@/integrations/lovable-client";
import { SITE_LANGUAGES, useLanguage, type SiteLanguage } from "@/lib/i18n";

export function SiteHeader() {
  const { language, setLanguage, t } = useLanguage();
  const { data: session } = lovable.auth.useSession();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="shrink-0" aria-label="CargoConnect home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="order-3 flex w-full gap-5 overflow-x-auto text-sm font-medium md:order-none md:w-auto">
          <a href="/#how-it-works" className="whitespace-nowrap text-foreground hover:text-primary">
            {t.navHow}
          </a>
          <a href="/#find-cargo" className="whitespace-nowrap text-foreground hover:text-primary">
            {t.navFind}
          </a>
          <a href="/#for-companies" className="whitespace-nowrap text-foreground hover:text-primary">
            {t.navCompanies}
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Select value={language} onValueChange={(v) => setLanguage(v as SiteLanguage)}>
            <SelectTrigger aria-label="Site language" className="h-9 w-auto gap-2">
              <Globe className="size-4 text-primary" aria-hidden="true" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SITE_LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {session ? (
            <Button asChild size="sm">
              <Link to="/dashboard">{t.dashboard}</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="sm" variant="outline">
                <Link to="/auth/$role" params={{ role: "company" }}>
                  {t.company}
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth/$role" params={{ role: "driver" }}>
                  {t.driverShort}
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
