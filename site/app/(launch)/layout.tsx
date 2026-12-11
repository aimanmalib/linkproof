import type { ReactNode } from "react";
import { getT } from "@/lib/i18n-server";
import { Logo } from "@/components/kit/logo";
import { LangToggle } from "@/components/kit/lang-toggle";

// The waiting page has no navigation into the full site: those pages open at site.publicAt (lib/launch.ts).
export default async function LaunchLayout({ children }: { children: ReactNode }) {
  const { t } = await getT();
  return (
    <>
      <header className="mx-auto flex max-w-content items-center justify-between gap-4 px-5 py-2 sm:px-8 sm:py-3">
        <span className="inline-flex min-h-touch items-center" aria-label={t("nav.home")}>
          <Logo />
        </span>
        <LangToggle />
      </header>
      <main id="main">{children}</main>
      <footer className="mt-section border-t">
        <p className="mx-auto max-w-content px-5 py-6 text-sm text-muted-foreground sm:px-8">{t("launch.footer")}</p>
      </footer>
    </>
  );
}
