// @vitest-environment happy-dom
import { existsSync, readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
import { describe, expect, test } from 'vitest';
import { INTRO, LAYERS } from '../../src/data/anatomy';
import { LINKS } from '../../src/data/site';
import { distFile, listDist, readHtml, readPage } from '../helpers/dist';

const doc = () => readPage('index.html');
const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

test('home sections run hero, lab (only with posts), about, anatomy, contact', () => {
  const hasLab = existsSync(distFile('lab'));
  const ids = [...doc().querySelectorAll('#top, #lab, #about, #anatomy, #contact')].map((el) => el.id);
  expect(ids).toEqual(['top', ...(hasLab ? ['lab'] : []), 'about', 'anatomy', 'contact']);
});

describe('anatomy stage', () => {
  test('is rendered on the server: 7 slabs, 7 index entries, one HUD', () => {
    expect(doc().querySelectorAll('#stage .layer')).toHaveLength(7);
    expect(doc().querySelectorAll('#stage ol.index li')).toHaveLength(7);
    expect(doc().querySelector('#stage aside.hud')?.getAttribute('aria-hidden')).toBe('true');
  });

  test('without JavaScript, every layer is readable as text (the script adds .js)', () => {
    expect(doc().querySelector('#stage')?.classList.contains('js')).toBe(false);
    const items = [...doc().querySelectorAll('#stage ol.layer-list li')];
    expect(items).toHaveLength(7);
    items.forEach((li, i) => {
      for (const field of ['name', 'tech', 'what', 'stat', 'statText'] as const) {
        expect(text(li)).toContain(LAYERS[i][field]);
      }
    });
  });

  test('the intro (what runs in production) is readable outside the aria-hidden HUD', () => {
    const readable = [...doc().querySelectorAll('#stage p')]
      .filter((p) => !p.closest('[aria-hidden]'))
      .map(text)
      .join(' ');
    expect(readable).toContain(INTRO.title);
    expect(readable).toContain(INTRO.text);
  });

  test('links to the live dashboard, the repo and backend-twitter-api below the stage', () => {
    const links = [...doc().querySelectorAll('.work-links a, .also a')].map((a) => [text(a), a.getAttribute('href')]);
    expect(links).toEqual([
      ['Live dashboard ↗', LINKS.live],
      ['Repo ↗', LINKS.repo],
      ['backend-twitter-api ↗', LINKS.twitterApi],
    ]);
    expect(text(doc().querySelector('.also'))).toContain('a small FastAPI service for recent posts by hashtag or user');
  });
});

// Runs the page's built module scripts against the built HTML, with the stage scrolled to progress `p`.
function runScripts(p: number, { reducedMotion = false } = {}) {
  const vh = 800;
  const win = new Window({
    innerWidth: 1280, innerHeight: vh,
    settings: { disableJavaScriptEvaluation: true, disableJavaScriptFileLoading: true, disableCSSFileLoading: true, handleDisabledFileLoadingAsSuccess: true },
  });
  // happy-dom's own types differ from lib.dom's; the script under test only sees the DOM API.
  const document = win.document as unknown as Document;
  document.write(readHtml('index.html'));
  const stage = document.getElementById('stage')!;
  const height = 5.2 * vh;
  stage.getBoundingClientRect = () => ({ top: -p * (height - vh), height }) as DOMRect;
  const sources = [...document.querySelectorAll('script[type="module"][src]')].map((s) => s.getAttribute('src')!);
  expect(sources.length).toBeGreaterThan(0);
  for (const src of sources) {
    const code = readFileSync(distFile(src), 'utf8');
    new Function('document', 'matchMedia', 'addEventListener', 'requestAnimationFrame', 'innerHeight', code)(
      document, () => ({ matches: reducedMotion }), () => {}, () => 0, vh,
    );
  }
  const hud = (selector: string) => text(stage.querySelector(`.hud ${selector}`));
  const classes = (selector: string) => [...stage.querySelectorAll(selector)].map((el) => [...el.classList].filter((c) => c !== 'layer').sort().join(' '));
  return { stage, hud, classes, explode: (stage.querySelector('.stack') as HTMLElement).style.getPropertyValue('--explode') };
}

describe('anatomy script (built)', () => {
  test('at 57% the HUD shows layer 04, Spark, and the layers above it lift away', () => {
    const { stage, hud, classes, explode } = runScripts(0.57);
    expect(stage.classList.contains('js')).toBe(true);
    expect(hud('.label')).toBe('Layer 04 / 07');
    expect(hud('h3')).toBe('Spark');
    expect(hud('.tech')).toBe(LAYERS[3].tech);
    expect(hud('.stat b')).toBe(LAYERS[3].stat);
    expect(explode).toBe('1.0000');
    expect(classes('.layer')).toEqual(['above dim', 'above dim', 'above dim', 'on', 'dim', 'dim', 'dim']);
    expect(classes('.index li')).toEqual(['', '', '', 'on', '', '', '']);
    expect(text(stage.querySelector('.progress'))).toBe('layer 4 / 7');
  });

  test('before 20% the HUD is the intro and the stack starts closed', () => {
    const { stage, hud, classes, explode } = runScripts(0);
    expect(stage.querySelector('.hud')?.classList.contains('intro')).toBe(true);
    expect(hud('.label')).toBe(INTRO.label);
    expect(hud('h3')).toBe(INTRO.title);
    expect((stage.querySelector('.hud .tech') as HTMLElement).hidden).toBe(true);
    expect(explode).toBe('0.0000');
    expect(classes('.layer').every((c) => c === '')).toBe(true);
  });

  test('with reduced motion the script leaves the stage static', () => {
    const { stage, explode } = runScripts(0.57, { reducedMotion: true });
    expect(stage.classList.contains('js')).toBe(false);
    expect(explode).toBe('');
  });
});

test('no screenshot hooks (#p=, #show=, #theme=) ship in any script', () => {
  const external = listDist('.js').map((f) => readFileSync(distFile(f), 'utf8'));
  const inline = listDist('.html').flatMap((f) => [...readPage(f).querySelectorAll('script')].map((s) => s.textContent ?? ''));
  for (const code of [...external, ...inline]) {
    expect(code).not.toContain('location.hash');
    expect(code).not.toContain('show=');
  }
});
