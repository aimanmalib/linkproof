// Summary page entry (L7): Jira theme first (view.theme.enable() loads the --ds-* tokens the styles read, D17), then locale
// and site address from the Forge context, then the React app. Strings come from locales/*.json.
import { view } from "@forge/bridge";
import { createRoot } from "react-dom/client";
import { TextContext, translator } from "../../panel/src/i18n";
import { SummaryApp } from "./SummaryApp";

async function main() {
  try {
    await view.theme.enable();
  } catch { /* the var() fallbacks keep the light theme readable */ }
  let context: { locale?: string; siteUrl?: string } = {};
  try {
    context = (await view.getContext()) as typeof context;
  } catch { /* keep English, link by path */ }
  const text = translator(context.locale);
  document.documentElement.lang = text.lang;
  const root = document.getElementById("root");
  if (root) createRoot(root).render(<TextContext.Provider value={text}><SummaryApp siteUrl={context.siteUrl} /></TextContext.Provider>);
}

void main();
