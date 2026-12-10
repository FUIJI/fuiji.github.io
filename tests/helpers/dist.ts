import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';

// Tests run from the repo root (npm scripts). import.meta.url is not a file: URL under happy-dom.
const DIST = resolve(process.cwd(), 'dist');

/** Absolute path of a file in the built site, e.g. distFile('resume.pdf'). */
export function distFile(rel: string): string {
  return resolve(DIST, rel.replace(/^\/+/, ''));
}

/** Raw HTML of a built page. Throws when the site has not been built. */
export function readHtml(rel: string): string {
  const path = distFile(rel);
  if (!existsSync(path)) throw new Error(`dist/${rel} not found: run npm run build first`);
  return readFileSync(path, 'utf8');
}

// A parser that never fetches the page's stylesheets or scripts (it would only log errors).
const parser = new new Window({
  settings: {
    disableCSSFileLoading: true,
    disableJavaScriptFileLoading: true,
    disableJavaScriptEvaluation: true,
    handleDisabledFileLoadingAsSuccess: true,
  },
}).DOMParser();

/** A built page parsed into a Document. */
export function readPage(rel: string): Document {
  return parser.parseFromString(readHtml(rel), 'text/html') as unknown as Document;
}
