import type { ReactNode } from "react";
import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import { Logo } from "@/components/kit/logo";
import { LangToggle } from "@/components/kit/lang-toggle";

// The waiting page has no navigation into the full site: those pages open at site.publicAt (lib/launch.ts). The pages
// that are always open (/privacy, /support) share this layout, so the logo goes home and the footer links to both.
const footLink = "inline-flex min-h-touch min-w-touch items-center font-semibold underline-offset-4 hover:underline";
export default async function LaunchLayout({ children }: { children: ReactNode }) {
  const { t } = await getT();
  return (
    <>
      <header className="mx-auto flex max-w-content items-center justify-between gap-4 px-5 py-2 sm:px-8 sm:py-3">
        <Link href="/" prefetch={false} className="inline-flex min-h-touch items-center" aria-label={t("nav.home")}>
          <Logo />
        </Link>
        <LangToggle />
      </header>
      <main id="main">{children}</main>
      <footer className="mt-section border-t">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-6 text-sm sm:px-8">
          <p className="text-muted-foreground">{t("launch.footer")}</p>
          <nav className="flex flex-wrap items-center gap-x-6" aria-label={t("policy.nav")}>
            <Link href="/privacy" prefetch={false} className={footLink}>
              {t("privacy.title")}
            </Link>
            <Link href="/support" prefetch={false} className={footLink}>
              {t("support.title")}
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
