import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import { JudgeGuide } from "@/components/judges/guide";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("judges.metaTitle"), description: t("judges.lead"), alternates: { canonical: "/judges" } };
}

export default async function JudgesPage() {
  const { t } = await getT();
  const note = t("judges.note");
  return (
    <div className="mx-auto max-w-content px-5 pt-8 sm:px-8 lg:pt-14">
      <h1 className="text-7xl font-bold tracking-display">{t("judges.title")}</h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">{t("judges.lead")}</p>
      {note && <p className="mt-3 max-w-prose" data-testid="judges-note">{note}</p>}
      <div className="mt-10">
        <JudgeGuide />
      </div>
      <Link href="/#check" prefetch={false} className="mt-12 inline-flex min-h-touch items-center font-semibold underline underline-offset-4">
        {t("judges.back")}
      </Link>
    </div>
  );
}
