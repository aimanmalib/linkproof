/**
 * Split a URL path into pieces that each end at a slash, so a line may break after "/" but never inside a segment
 * ("/demo/" + "robots-blocked" at 320 px). Written without regex lookbehind: Safari before 16.4 rejects the whole
 * script when it meets a lookbehind group.
 */
export function pathParts(text: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length - 1; i++) {
    if (text[i] === "/") {
      parts.push(text.slice(start, i + 1));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}
