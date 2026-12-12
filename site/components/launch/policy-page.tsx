import type { Metadata } from "next";
import { config } from "@/lib/config";
import { getT } from "@/lib/i18n-server";
import type { T } from "@/lib/i18n";

// Privacy and support (app listing links). Read pages: one big word as the title, then question rows that answer first
// in one short line and explain after. Text lives in messages/<locale>.json under `privacy` / `support`.

const ROW = "grid gap-x-8 gap-y-2 border-b py-6 md:grid-cols-[minmax(0,calc(var(--spacing)*64))_minmax(0,1fr)]";

export type PolicyKind = "privacy" | "support";

/** Row ids per page, in reading order. Each id has `title`, `answer` and `body` under `<kind>.rows.<id>`. */
export const POLICY_ROWS: Record<PolicyKind, readonly string[]> = {
  privacy: ["stored", "personal", "leaving", "permissions", "hosting", "site"],
  support: ["start", "samples", "blocked", "insecure", "security"],
};

export async function policyMetadata(kind: PolicyKind): Promise<Metadata> {
  const { t } = await getT();
  const title = t(`${kind}.metaTitle`);
  const description = t(`${kind}.lead`);
  return {
    title,
    description,
    alternates: { canonical: `/${kind}` },
    openGraph: {
      type: "website",
      siteName: config.name,
      title,
      description,
      url: `/${kind}`,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t("launch.title") }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

function updated(locale: string) {
  const tag = locale === "ms" ? "ms-MY" : "en-GB";
  const at = new Date(`${config.policy.updated}T00:00:00Z`);
  return new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(at);
}

/** The contact row: a configured address when there is one, otherwise the listing's own contact. */
function Contact({ t }: { t: T }) {
  const email = config.policy.contact;
  return (
    <p className="max-w-prose text-lg">
      {email ? (
        <>
          {t("support.contact.with")}{" "}
          <a href={`mailto:${email}`} className="font-mono text-sm font-semibold underline underline-offset-4">
            {email}
          </a>
        </>
      ) : (
        t("support.contact.listing")
      )}
    </p>
  );
}

export async function PolicyPage({ kind }: { kind: PolicyKind }) {
  const { t, locale } = await getT();
  const other: PolicyKind = kind === "privacy" ? "support" : "privacy";
  return (
    <article className="mx-auto max-w-content px-5 pt-6 sm:px-8 lg:pt-12" data-testid={`policy-${kind}`}>
      <h1 className="text-7xl font-bold tracking-display">{t(`${kind}.title`)}</h1>
      <p className="mt-6 max-w-prose text-lg">{t(`${kind}.lead`)}</p>
      <p className="mt-4 text-sm text-muted-foreground">
        {t("policy.updated")} <time dateTime={config.policy.updated}>{updated(locale)}</time>
      </p>

      <div className="mt-section border-t border-foreground">
        {POLICY_ROWS[kind].map((id) => (
          <section
            key={id}
            aria-labelledby={`row-${id}`}
            className={ROW}
          >
            <h2 id={`row-${id}`} className="text-xl font-bold">
              {t(`${kind}.rows.${id}.title`)}
            </h2>
            <div className="min-w-0">
              <p className="text-lg font-semibold">{t(`${kind}.rows.${id}.answer`)}</p>
              <p className="mt-2 max-w-prose text-muted-foreground">{t(`${kind}.rows.${id}.body`)}</p>
            </div>
          </section>
        ))}
        <section aria-labelledby="row-contact" className={ROW}>
          <h2 id="row-contact" className="text-xl font-bold">
            {t("support.contact.title")}
          </h2>
          <div className="min-w-0">
            <Contact t={t} />
          </div>
        </section>
      </div>

      <p className="mt-8">
        <a href={`/${other}`} className="inline-flex min-h-touch items-center font-semibold underline underline-offset-4">
          {t(`${other}.title`)}
        </a>
      </p>
    </article>
  );
}
