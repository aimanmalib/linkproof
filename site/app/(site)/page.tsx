import Link from "next/link";
import { config, siteUrl, videoEmbed } from "@/lib/config";
import { getT } from "@/lib/i18n-server";
import { demoCard } from "@/lib/demo-tags";
import demoPages from "@/data/demo-pages.json";
import { Button } from "@/components/ui/button";
import { ProofCard } from "@/components/launch/proof-card";
import { Checker } from "@/components/check/checker";

const section = "mx-auto max-w-content px-5 sm:px-8";
const cta = "h-auto min-h-13 max-w-full py-2 text-center whitespace-normal max-sm:w-full";
// The hero rests on the conflict (DESIGN.md): a live demo page whose card is broken, with its checks stamped beside it.
const HERO_DEMO = "no-image";

export default async function Home() {
  const { t } = await getT();
  const card = await demoCard(HERO_DEMO);
  const cardPath = `${demoPages.base}/${HERO_DEMO}`;
  const embed = videoEmbed(config.video);

  return (
    <>
      <section className={`${section} pt-6 lg:pt-12`}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--spacing)*80))] lg:items-end xl:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--spacing)*144))]">
          <div className="min-w-0">
            <h1 className="text-7xl font-bold tracking-display">{t("home.title")}</h1>
            <p className="mt-6 max-w-prose text-lg">{t("home.lead")}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2.5">
              <Button asChild size="lg" className={cta}>
                <a href="#check">{t("home.primary")}</a>
              </Button>
              <Button asChild size="lg" variant="outline" className={cta}>
                <Link href="/judges" prefetch={false}>{t("home.secondary")}</Link>
              </Button>
            </div>
            <p className="mt-8 max-w-prose text-muted-foreground">{t("home.how")}</p>
          </div>
          <ProofCard
            card={card}
            url={`${siteUrl}${cardPath}`}
            s={{
              from: t("home.heroChatFrom"),
              text: t("home.heroChatText"),
              caption: t("home.heroCaption", { path: cardPath }),
              checksLabel: t("home.checksLabel"),
              pass: t("launch.pass"),
              fail: t("launch.fail"),
              checks: Object.fromEntries(card.checks.map((c) => [c.id, t(`launch.checks.${c.id}`)])),
            }}
          />
        </div>
      </section>

      <section id="check" className={`${section} mt-section scroll-mt-4 pt-section`} aria-labelledby="check-title">
        <h2 id="check-title" className="text-3xl font-bold tracking-display">{t("checker.title")}</h2>
        <p className="mt-3 mb-10 max-w-prose text-lg text-muted-foreground">{t("checker.lead")}</p>
        <Checker />
      </section>

      {embed && (
        <section className={`${section} mt-section pt-section`} aria-labelledby="watch-title">
          <h2 id="watch-title" className="text-3xl font-bold tracking-display">{t("home.watch.title")}</h2>
          <p className="mt-3 mb-8 max-w-prose text-lg text-muted-foreground">{t("home.watch.lead")}</p>
          <div className="aspect-video w-full max-w-4xl overflow-hidden rounded-xl border bg-foreground">
            <iframe
              src={embed}
              title={t("home.watch.title")}
              className="size-full"
              loading="lazy"
              allow="encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </section>
      )}

      <section id="install" className={`${section} mt-section scroll-mt-4 pt-section`}>
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div className="border-t border-foreground pt-5">
            <h2 className="text-3xl font-bold tracking-display">{t("home.install.title")}</h2>
            <p className="mt-3 max-w-prose">{t("home.install.lead")}</p>
            {config.install ? (
              <Button asChild variant="outline" size="lg" className={`mt-6 ${cta}`}>
                <a href={config.install}>{t("home.install.button")}</a>
              </Button>
            ) : (
              <p className="mt-3 max-w-prose text-muted-foreground" data-testid="install-none">{t("home.install.none")}</p>
            )}
            <Link href="/judges" prefetch={false} className="mt-4 inline-flex min-h-touch items-center font-semibold underline underline-offset-4">
              {t("home.secondary")}
            </Link>
            <ul className="mt-6 space-y-2 border-t pt-4 text-sm text-muted-foreground">
              {(["storage", "fetch", "tasks"] as const).map((id) => (
                <li key={id}>{t(`home.install.facts.${id}`)}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-foreground pt-5">
            <h2 className="text-3xl font-bold tracking-display">{t("home.real.title")}</h2>
            <ul className="mt-3 space-y-3">
              {(["engine", "pages", "limits"] as const).map((id) => (
                <li key={id} className="max-w-prose">{t(`home.real.items.${id}`)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
