// Panel entry: Jira theme first (view.theme.enable() loads the --ds-* tokens panel.css reads, D17), then the locale from
// the Forge context, then the React app. Strings come from locales/*.json.
import { view } from "@forge/bridge";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { TextContext, translator } from "./i18n";

async function main() {
  try {
    await view.theme.enable();
  } catch { /* the var() fallbacks in panel.css keep the light theme readable */ }
  let locale: string | undefined;
  try {
    locale = ((await view.getContext()) as { locale?: string }).locale;
  } catch { /* keep English */ }
  const text = translator(locale);
  document.documentElement.lang = text.lang;
  const root = document.getElementById("root");
  if (root) createRoot(root).render(<TextContext.Provider value={text}><App /></TextContext.Provider>);
}

void main();
