import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Loads the Spectra v4 knowledge base (KB-02..07) from kb/v4 once at module
 * init and caches the concatenated markdown. Appended to the Gemini system
 * instruction so the model answers only from canonical Spectra facts.
 *
 * Note: the fact-confirmation worksheet is intentionally excluded — it is an
 * internal checklist, not buyer-facing knowledge.
 *
 * On Vercel these files are bundled into the function via
 * `outputFileTracingIncludes` in next.config.js.
 */
const KB_FILES = [
  'KB-02-project-spectra-facts.md',
  'KB-03-market-intelligence.md',
  'KB-04-competitive-landscape.md',
  'KB-05-persona-playbook.md',
  'KB-06-objection-library.md',
  'KB-07-resale-framework.md',
] as const;

let cache: string | null = null;

export function loadKBs(): string {
  if (cache !== null) return cache;

  const dir = join(process.cwd(), 'kb', 'v4');
  const parts: string[] = [];
  let loaded = 0;

  for (const file of KB_FILES) {
    try {
      const text = readFileSync(join(dir, file), 'utf8');
      parts.push(`<!-- BEGIN ${file} -->\n${text}\n<!-- END ${file} -->`);
      loaded += 1;
    } catch (err) {
      console.warn(`[kbLoader] could not read ${file}:`, (err as Error).message);
    }
  }

  cache = parts.join('\n\n---\n\n');
  console.log(`[kbLoader] loaded ${loaded}/${KB_FILES.length} KB files (${cache.length} chars)`);
  return cache;
}
