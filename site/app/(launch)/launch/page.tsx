import type { Metadata } from "next";
import { config, siteUrl } from "@/lib/config";
import { getT } from "@/lib/i18n-server";
import { demoCard } from "@/lib/demo-tags";
import demoPages from "@/data/demo-pages.json";
import { ProofCard } from "@/components/launch/proof-card";

// The public front page until site.publicAt (proxy.ts rewrites / here). Never indexed: the real front page replaces it.
const HERO_DEMO = "good";
const section = "mx-auto max-w-content px-5 sm:px-8";

async function dates() {
  const { locale } = await getT();
  const at = new Date(config.site.publicAt);
  const tag = locale === "ms" ? "ms-MY" : "en-GB";
  const tz = config.site.timeZone;
  return {
    date: new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", year: "numeric", timeZone: tz }).format(at),
    day: new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", timeZone: tz }).format(at),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  const { date } = await dates();
  const title = t("launch.metaTitle");
  const description = t("launch.metaDescription", { date });
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: config.name,
      title,
      description,
      url: "/",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t("launch.title") }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export default async function Launch() {
  const { t } = await getT();
  const { date, day } = await dates();
  const card = await demoCard(HERO_DEMO);
  const cardPath = `${demoPages.base}/${HERO_DEMO}`;
  const checks = Object.fromEntries(card.checks.map((c) => [c.id, t(`launch.checks.${c.id}`)]));

  return (
    <>
      <section className={`${section} pt-6 lg:pt-12`}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--spacing)*80))] lg:items-end xl:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--spacing)*144))]">
          <div className="min-w-0">
            <h1 className="text-7xl font-bold tracking-display">{t("launch.title")}</h1>
            <p className="mt-6 max-w-prose text-lg">{t("launch.lead")}</p>
            <p className="mt-6 font-mono text-sm" data-testid="opens">
              {t("launch.opens", { date })}
            </p>
            <a
              href={demoPages.base}
              className="mt-6 inline-flex min-h-touch items-center rounded-lg bg-primary px-5 font-semibold text-primary-foreground max-sm:w-full max-sm:justify-center"
            >
              {t("launch.trySample")}
            </a>
          </div>
          <ProofCard
            card={card}
            url={`${siteUrl}${cardPath}`}
            s={{
              from: t("launch.chatFrom"),
              text: t("launch.chatText"),
              caption: t("launch.cardCaption", { path: cardPath }),
              checksLabel: t("launch.checksLabel"),
              pass: t("launch.pass"),
              fail: t("launch.fail"),
              checks,
            }}
          />
        </div>
      </section>

      <section className={`${section} mt-section pt-section`} aria-labelledby="demo-title">
        <h2 id="demo-title" className="text-3xl font-bold tracking-display">{t("launch.demoTitle")}</h2>
        <p className="mt-3 max-w-prose text-lg text-muted-foreground">{t("launch.demoLead")}</p>
        <ul className="mt-8 border-t border-foreground" data-testid="demo-list">
          {demoPages.pages.map(({ id }) => (
            <li key={id} className="grid gap-x-8 gap-y-1 border-b py-3 sm:grid-cols-[minmax(0,calc(var(--spacing)*64))_minmax(0,1fr)] sm:items-center">
              <a href={`${demoPages.base}/${id}`} className="inline-flex min-h-touch items-center font-mono text-sm font-semibold underline underline-offset-4">
                {`${demoPages.base}/${id}`}
              </a>
              <span className="text-muted-foreground">{t(`launch.demo.${id}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${section} mt-section pt-section`}>
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          {(["when", "forge", "who", "source"] as const).map((id) => (
            <div key={id} className="border-t border-foreground pt-5">
              <h2 className="text-3xl font-bold tracking-display">{t(`launch.${id}.title`, { day })}</h2>
              <p className="mt-3 max-w-prose">{t(`launch.${id}.body`, { date })}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
