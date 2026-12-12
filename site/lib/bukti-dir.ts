// Where the live spec writes its screenshots (D68). LP_BUKTI is written from the repo root's point of view
// (`docs/bukti/<slice>`), but the run starts in site/, so a relative value is resolved against the repo root,
// never the working directory. Unset → the autopilot evidence folder → a temp folder (never a tracked folder).
import { isAbsolute, join, resolve } from "node:path";

export function buktiDir(env: Record<string, string | undefined>, repoRoot: string, tmp: string): string {
  const named = env.LP_BUKTI?.trim();
  if (named) return isAbsolute(named) ? named : resolve(repoRoot, named);
  const autopilot = env.AUTOPILOT_BUKTI_DIR?.trim();
  if (autopilot) return autopilot;
  return join(tmp, "linkproof-hidup");
}
