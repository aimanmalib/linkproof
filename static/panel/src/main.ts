// P0 panel: calls the "hello" resolver once and shows a localized status. Strings come from locales/*.json.
// Colours follow the Jira theme: view.theme.enable() loads the --ds-* tokens that panel.css reads.
import { invoke, view } from "@forge/bridge";
import en from "../../../locales/en.json";
import ms from "../../../locales/ms.json";

type Strings = typeof en;
const pick = (locale: string | undefined): Strings => (locale?.toLowerCase().startsWith("ms") ? ms : en);

async function main() {
  const el = document.getElementById("status");
  if (!el) return;
  try {
    await view.theme.enable();
  } catch { /* fallbacks in panel.css keep the light theme readable */ }
  let t: Strings = en;
  try {
    const ctx = await view.getContext();
    t = pick(ctx.locale);
    document.documentElement.lang = t === ms ? "ms" : "en";
  } catch { /* keep English */ }
  el.dataset.state = "checking";
  el.textContent = t["panel.p0.checking"];
  try {
    await invoke("hello");
    el.dataset.state = "ready";
    el.textContent = t["panel.p0.ready"];
  } catch {
    el.dataset.state = "failed";
    el.textContent = t["panel.p0.failed"];
  }
}

void main();
