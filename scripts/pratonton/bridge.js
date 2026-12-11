// Stand-in for the Jira host bridge in the local preview (written for this repo; same idea as the host's window.__bridge).
// ?theme=light|dark picks the token set Jira would load on view.theme.enable(); ?locale=en_US|ms_MY the context locale.
// Token values: Atlassian design tokens, light and dark themes (only the ones panel.css reads).
(() => {
  const q = new URLSearchParams(location.search);
  const theme = q.get("theme") === "dark" ? "dark" : "light";
  const locale = q.get("locale") || "en_US";
  // /summary/ = the project summary page (project context); anything else = the work item panel (issue context).
  const page = location.pathname.startsWith("/summary/") ? "summary" : "panel";
  const TOKENS = {
    light: {
      "--ds-text": "#172B4D", "--ds-text-subtle": "#44546F", "--ds-text-subtlest": "#626F86", "--ds-text-inverse": "#FFFFFF",
      "--ds-text-danger": "#AE2E24", "--ds-text-warning": "#A54800", "--ds-text-success": "#216E4E", "--ds-text-information": "#0055CC",
      "--ds-text-disabled": "#091E424F", "--ds-text-selected": "#0C66E4", "--ds-link": "#0C66E4", "--ds-border-selected": "#0C66E4",
      "--ds-icon": "#44546F", "--ds-icon-subtle": "#626F86", "--ds-icon-brand": "#0C66E4", "--ds-icon-success": "#22A06B",
      "--ds-icon-warning": "#E56910", "--ds-icon-danger": "#C9372C",
      "--ds-border": "#091E4224", "--ds-border-input": "#8590A2", "--ds-border-focused": "#388BFF", "--ds-border-danger": "#E2483D",
      "--ds-background-neutral": "#091E420F", "--ds-background-neutral-hovered": "#091E4224",
      "--ds-background-neutral-subtle-hovered": "#091E420F", "--ds-background-neutral-bold": "#44546F",
      "--ds-background-brand-bold": "#0C66E4", "--ds-background-brand-bold-hovered": "#0055CC",
      "--ds-background-disabled": "#091E4208", "--ds-background-input": "#FFFFFF", "--ds-background-input-hovered": "#F7F8F9",
      "--ds-background-selected": "#E9F2FF", "--ds-background-information": "#E9F2FF", "--ds-background-success": "#DCFFF1",
      "--ds-background-warning": "#FFF7D6", "--ds-background-danger": "#FFECEB",
      "--ds-surface": "#FFFFFF", "--ds-surface-raised": "#FFFFFF", "--ds-shadow-raised": "0px 1px 1px #091E4240, 0px 0px 1px #091E424F",
    },
    dark: {
      "--ds-text": "#B6C2CF", "--ds-text-subtle": "#9FADBC", "--ds-text-subtlest": "#8C9BAB", "--ds-text-inverse": "#1D2125",
      "--ds-text-danger": "#FD9891", "--ds-text-warning": "#FEC195", "--ds-text-success": "#7EE2B8", "--ds-text-information": "#85B8FF",
      "--ds-text-disabled": "#BFDBF847", "--ds-text-selected": "#579DFF", "--ds-link": "#579DFF", "--ds-border-selected": "#579DFF",
      "--ds-icon": "#9FADBC", "--ds-icon-subtle": "#8C9BAB", "--ds-icon-brand": "#579DFF", "--ds-icon-success": "#2ABB7F",
      "--ds-icon-warning": "#F38A3F", "--ds-icon-danger": "#E2483D",
      "--ds-border": "#A6C5E229", "--ds-border-input": "#738496", "--ds-border-focused": "#85B8FF", "--ds-border-danger": "#E2483D",
      "--ds-background-neutral": "#A1BDD914", "--ds-background-neutral-hovered": "#A6C5E229",
      "--ds-background-neutral-subtle-hovered": "#A1BDD914", "--ds-background-neutral-bold": "#9FADBC",
      "--ds-background-brand-bold": "#579DFF", "--ds-background-brand-bold-hovered": "#85B8FF",
      "--ds-background-disabled": "#BCD6F00A", "--ds-background-input": "#22272B", "--ds-background-input-hovered": "#282E33",
      "--ds-background-selected": "#1C2B41", "--ds-background-information": "#1C2B41", "--ds-background-success": "#1C3329",
      "--ds-background-warning": "#332E1B", "--ds-background-danger": "#42221F",
      "--ds-surface": "#22272B", "--ds-surface-raised": "#282E33", "--ds-shadow-raised": "0px 1px 1px #03040480, 0px 0px 1px #03040480",
    },
  };
  const tokens = TOKENS[theme];
  window.__bridge = {
    callBridge: async (name, args) => {
      if (name === "enableTheming") {
        for (const [k, v] of Object.entries(tokens)) document.documentElement.style.setProperty(k, v);
        document.documentElement.dataset.colorMode = theme;
        return undefined;
      }
      if (name === "getContext") {
        return page === "summary"
          ? { locale, siteUrl: "https://example.atlassian.net", extension: { project: { id: "10000", key: "MKT" } } }
          : { locale, extension: { issue: { id: "10012", key: "MKT-12" } } };
      }
      if (name === "navigate") {
        window.__navigated = [...(window.__navigated || []), args];
        return undefined;
      }
      if (name === "invoke") {
        const res = await fetch("/__invoke", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...args, locale, page }) });
        return res.json();
      }
      return undefined;
    },
  };
  document.addEventListener("DOMContentLoaded", () => { document.body.style.background = tokens["--ds-surface"]; });
})();
