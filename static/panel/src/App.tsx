// Work item panel (L5). State lives here; every change goes through one resolver call (api.ts) and the answer replaces the
// local view, so the panel never shows something the backend did not store. Links are checked one per call (D13), at most
// app.panelConcurrentChecks at a time; links without a result are checked when the panel opens.
import { useCallback, useEffect, useRef, useState } from "react";
import { appConfig } from "../../../src/core/app-config";
import { call, isFail, type FixPreview, type ItemView, type SamplePlan } from "./api";
import { AddLink } from "./components/AddLink";
import { FixTasks } from "./components/FixTasks";
import { Header } from "./components/Header";
import { LinkItem } from "./components/LinkItem";
import type { CardStyle } from "./components/PreviewCards";
import { Sample } from "./components/Sample";
import { Settings } from "./components/Settings";
import { errorText, useT } from "./i18n";
import { runLimited, sampleNotice } from "./model";

export function App() {
  const t = useT();
  const [view, setView] = useState<ItemView>();
  const [fatal, setFatal] = useState<string>();
  const [checking, setChecking] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string>();
  const [linkErrors, setLinkErrors] = useState<Record<string, string>>({});
  const [style, setStyle] = useState<CardStyle>("chat");
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<FixPreview>();
  const [fixNotice, setFixNotice] = useState<string>();
  const [settingsMsg, setSettingsMsg] = useState<{ notice?: string; error?: string }>({});
  const [statusNote, setStatusNote] = useState<string>();
  const [samplePlan, setSamplePlan] = useState<SamplePlan>();
  const [sampleMsg, setSampleMsg] = useState<{ notice?: string; error?: string }>({});
  const [sampleLoaded, setSampleLoaded] = useState<{ added: number; urls: string[] }>();
  const viewRef = useRef(view);
  viewRef.current = view;

  const mark = (url: string, on: boolean) =>
    setChecking((s) => {
      const next = new Set(s);
      if (on) next.add(url);
      else next.delete(url);
      return next;
    });

  const checkOne = useCallback(async (url: string) => {
    mark(url, true);
    setLinkErrors(({ [url]: _gone, ...rest }) => rest);
    const a = await call("checkLink", { url });
    mark(url, false);
    if (isFail(a)) {
      setLinkErrors((e) => ({ ...e, [url]: errorText(t, a) }));
      return;
    }
    setStatusNote(a.statusSaved ? undefined : t("panel.status.notSaved"));
    setView((v) => v && { ...v, status: a.status, links: v.links.map((l) => (l.url === url ? { url, result: a.result } : l)) });
  }, [t]);

  const checkMany = useCallback((urls: string[]) => runLimited(urls, appConfig.panelConcurrentChecks.value, checkOne), [checkOne]);

  useEffect(() => {
    void (async () => {
      const a = await call("load", {});
      if (isFail(a)) return setFatal(errorText(t, a));
      setView(a);
      const first = a.links.find((l) => l.result?.report.verdict === "fail") ?? a.links[0];
      setOpen(first?.url);
      await checkMany(a.links.filter((l) => !l.result).map((l) => l.url));
    })();
  }, [t, checkMany]);

  const add = async (raw: string) => {
    setBusy(true);
    const a = await call("addLink", { url: raw });
    setBusy(false);
    if (isFail(a)) return errorText(t, a);
    const url = a.links.at(-1)?.url;
    setView(a);
    setOpen(url);
    setPlan(undefined);
    if (url) void checkOne(url);
    return undefined;
  };

  const remove = async (url: string) => {
    setBusy(true);
    const a = await call("removeLink", { url });
    setBusy(false);
    if (isFail(a)) return setLinkErrors((e) => ({ ...e, [url]: errorText(t, a) }));
    setView(a);
    setPlan(undefined);
  };

  const previewFix = async () => {
    setBusy(true);
    setFixNotice(undefined);
    const a = await call("previewFixTasks", {});
    setBusy(false);
    if (isFail(a)) return setFixNotice(errorText(t, a));
    setPlan(a);
  };

  const confirmFix = async () => {
    setBusy(true);
    const a = await call("createFixTasks", { confirm: true });
    setBusy(false);
    setPlan(undefined);
    if (isFail(a)) return setFixNotice(errorText(t, a));
    setFixNotice(a.created.length ? t("panel.fixTasks.created", { keys: a.created.join(", ") }) : t("panel.fixTasks.createdNone"));
  };

  const save = async (campaign: string, urlField: string) => {
    setBusy(true);
    const a = await call("saveSettings", { campaign, urlField });
    setBusy(false);
    if (isFail(a)) return setSettingsMsg({ error: errorText(t, a) });
    setView(a);
    setSettingsMsg({ notice: t("panel.settings.saved") });
  };

  const importField = async () => {
    setBusy(true);
    const a = await call("importFromField", {});
    setBusy(false);
    if (isFail(a)) return setSettingsMsg({ error: errorText(t, a) });
    const fresh = a.links.filter((l) => !l.result).map((l) => l.url);
    setView(a);
    setSettingsMsg({ notice: t("panel.settings.imported", { added: a.added, skipped: a.skipped }) });
    await checkMany(fresh);
  };

  const loadSample = async () => {
    setBusy(true);
    setSampleMsg({});
    setSampleLoaded(undefined);
    const a = await call("loadSample", {});
    setBusy(false);
    if (isFail(a)) return setSampleMsg({ error: errorText(t, a) });
    setView(a);
    setPlan(undefined);
    setOpen(a.links.find((l) => !l.result)?.url);
    const fresh = a.links.filter((l) => !l.result).map((l) => l.url);
    setSampleLoaded({ added: a.added, urls: fresh });
    await checkMany(fresh);
  };

  const previewRemoveSample = async () => {
    setBusy(true);
    setSampleMsg({});
    setSampleLoaded(undefined);
    const a = await call("previewRemoveSample", {});
    setBusy(false);
    if (isFail(a)) return setSampleMsg({ error: errorText(t, a) });
    setSamplePlan(a);
  };

  const removeSample = async () => {
    setBusy(true);
    const a = await call("removeSample", { confirm: true });
    setBusy(false);
    setSamplePlan(undefined);
    if (isFail(a)) return setSampleMsg({ error: errorText(t, a) });
    const { urls, results, tasks } = a.removed;
    setView(a);
    setPlan(undefined);
    setFixNotice(undefined);
    setSampleMsg({ notice: t("panel.sample.removed", { links: urls, results, tasks: tasks.length }) });
  };

  if (fatal) return <p className="lp-error" role="alert">{fatal}</p>;
  if (!view) return <p className="lp-muted" role="status">{t("panel.loading")}</p>;
  const anyChecking = checking.size > 0;
  const sampleText = sampleMsg.notice ?? (sampleLoaded && sampleNotice(t, sampleLoaded, view.links, checking, linkErrors));
  const full = view.links.length >= appConfig.maxLinksPerItem.value;
  return (
    <div className="lp-panel">
      <Header status={view.status} busy={anyChecking || busy}
        onRecheckAll={view.links.length ? () => void checkMany(view.links.map((l) => l.url)) : undefined} />
      {statusNote && <p className="lp-hint">{statusNote}</p>}
      {view.links.length > 0 && (
        <ul className="lp-links">
          {view.links.map((l) => (
            <LinkItem key={l.url} url={l.url} result={l.result} checking={checking.has(l.url)} open={open === l.url}
              error={linkErrors[l.url]} style={style} onStyle={setStyle}
              onToggle={() => setOpen((o) => (o === l.url ? undefined : l.url))}
              onRecheck={() => void checkOne(l.url)} onRemove={() => void remove(l.url)} />
          ))}
        </ul>
      )}
      <Sample loaded={view.sample} plan={samplePlan} busy={busy || anyChecking} notice={sampleText} error={sampleMsg.error}
        onLoad={() => void loadSample()} onPreviewRemove={() => void previewRemoveSample()} onConfirmRemove={() => void removeSample()}
        onCancel={() => setSamplePlan(undefined)} />
      {!full && <AddLink onAdd={add} disabled={busy} label={t(view.sample ? "panel.add.labelTry" : "panel.add.label")} />}
      {view.status.failing > 0 && (
        <FixTasks plan={plan} busy={busy || anyChecking} notice={fixNotice} onPreview={previewFix} onConfirm={confirmFix}
          onCancel={() => setPlan(undefined)} />
      )}
      {view.status.failing === 0 && fixNotice && <p className="lp-notice" role="status">{fixNotice}</p>}
      <Settings settings={view.settings} busy={busy} notice={settingsMsg.notice} error={settingsMsg.error} onSave={save}
        onImport={importField} />
    </div>
  );
}
