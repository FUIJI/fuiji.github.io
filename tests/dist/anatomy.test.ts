// @vitest-environment happy-dom
import { existsSync, readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
import { describe, expect, test, vi } from 'vitest';
import { PROJECTS } from '../../src/data/projects';
import { distFile, listDist, readHtml, readPage } from '../helpers/dist';

const doc = () => readPage('index.html');
const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

test('home sections run hero, lab (only with posts), about, anatomy, contact', () => {
  const hasLab = existsSync(distFile('lab'));
  const ids = [...doc().querySelectorAll('#top, #lab, #about, #anatomy, #contact')].map((el) => el.id);
  expect(ids).toEqual(['top', ...(hasLab ? ['lab'] : []), 'about', 'anatomy', 'contact']);
});

describe('anatomy head', () => {
  test('one heading over every project', () => {
    expect(text(doc().querySelector('#anatomy h2'))).toBe('Anatomy of the systems I build');
    expect(text(doc().querySelector('#anatomy h2 em'))).toBe('the systems I build');
  });
});

describe('anatomy stage (server HTML)', () => {
  test('one article per project, in order, each with its own slabs and index', () => {
    const articles = [...doc().querySelectorAll('#stage article.project')];
    expect(articles.map((a) => a.id)).toEqual(PROJECTS.map((p) => `work-${p.slug}`));
    articles.forEach((a, k) => {
      expect(a.querySelectorAll('.layer')).toHaveLength(PROJECTS[k].layers.length);
      expect(a.querySelectorAll('ol.index li')).toHaveLength(PROJECTS[k].layers.length);
    });
  });

  test('without JavaScript, every layer of every project is readable as text', () => {
    expect(doc().querySelector('#stage')?.classList.contains('js')).toBe(false);
    PROJECTS.forEach((p) => {
      const items = [...doc().querySelectorAll(`#work-${p.slug} ol.layer-list li`)];
      expect(items).toHaveLength(p.layers.length);
      items.forEach((li, i) => {
        for (const field of ['name', 'tech', 'what', 'stat', 'statText'] as const) expect(text(li)).toContain(p.layers[i][field]);
      });
      expect(text(doc().querySelector(`#work-${p.slug} .project-name`))).toBe(p.name);
      expect(text(doc().querySelector(`#work-${p.slug} .lead`))).toBe(`${p.intro.title} ${p.intro.text}`);
    });
  });

  test('every project links to its repo, and to its live demo where there is one', () => {
    PROJECTS.forEach((p) => {
      const links = [...doc().querySelectorAll(`#work-${p.slug} .work-links a`)].map((a) => [text(a), a.getAttribute('href')]);
      expect(links).toEqual([...(p.live ? [[`${p.live.label} ↗`, p.live.href]] : []), ['Repo ↗', p.repo]]);
    });
  });

  test('the switcher has one tab per project and starts hidden', () => {
    const switcher = doc().querySelector('#stage .switcher');
    expect(switcher?.hasAttribute('hidden')).toBe(true);
    const tabs = [...doc().querySelectorAll('#stage [role=tab]')];
    expect(tabs.map((t) => t.getAttribute('aria-controls'))).toEqual(PROJECTS.map((p) => `work-${p.slug}`));
    expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual(PROJECTS.map((_, k) => String(k === 0)));
  });

  test('the old one-line project list is gone', () => {
    expect(doc().querySelector('.also')).toBeNull();
  });
});

// Runs the page's built module scripts against the built HTML, with the stage scrolled to progress `p`.
// `top` overrides the stage's viewport top (for the jump-to-stage-start test); `scrollY` is the
// page's scroll position the script reads when it calls scrollTo. With `frames: 'manual'`,
// requestAnimationFrame callbacks wait for `flush()`, as two switches inside one frame would.
type RunOptions = { reducedMotion?: boolean; scrollY?: number; top?: number; frames?: 'sync' | 'manual' };
function runScripts(p: number, { reducedMotion = false, scrollY = 0, top, frames = 'sync' }: RunOptions = {}) {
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
  let stageTop = top ?? -p * (height - vh);
  stage.getBoundingClientRect = () => ({ top: stageTop, height }) as DOMRect;
  const listeners: Record<string, (e?: Event) => void> = {};
  const scrollTo = vi.fn();
  const queued: (() => void)[] = [];
  const raf = (cb: () => void) => { if (frames === 'manual') queued.push(cb); else cb(); return 0; };
  const flush = () => { for (const cb of queued.splice(0)) cb(); };
  const sources = [...document.querySelectorAll('script[type="module"][src]')].map((s) => s.getAttribute('src')!);
  expect(sources.length).toBeGreaterThan(0);
  for (const src of sources) {
    const code = readFileSync(distFile(src), 'utf8');
    new Function('document', 'matchMedia', 'addEventListener', 'requestAnimationFrame', 'innerHeight', 'scrollY', 'scrollTo', code)(
      document,
      () => ({ matches: reducedMotion }),
      (type: string, fn: (e?: Event) => void) => { listeners[type] = fn; },
      raf,
      vh, scrollY, scrollTo,
    );
  }
  const first = () => stage.querySelector('#work-stock-streaming')!;
  const hud = (selector: string) => text(stage.querySelector(`.hud ${selector}`));
  const classes = (selector: string) => [...first().querySelectorAll(selector)].map((el) => [...el.classList].filter((c) => c !== 'layer').sort().join(' '));
  // happy-dom's event classes don't satisfy lib.dom's `Event`; the script under test only reads the fields we set.
  const asDom = (e: unknown) => e as unknown as Event;
  const click = (selector: string) => { (stage.querySelector(selector)! as HTMLElement).click(); };
  const key = (selector: string, k: string) => stage.querySelector(selector)!.dispatchEvent(asDom(new win.KeyboardEvent('keydown', { key: k, bubbles: true })));
  type PointerOptions = { pointerType?: string; pointerId?: number; isPrimary?: boolean };
  const pointer = (type: 'pointerdown' | 'pointerup' | 'pointercancel', x: number, y: number, { pointerType = 'touch', pointerId = 1, isPrimary = true }: PointerOptions = {}) =>
    stage.querySelector('.sticky')!.dispatchEvent(asDom(new win.PointerEvent(type, { clientX: x, clientY: y, pointerId, pointerType, isPrimary, bubbles: true })));
  const swipe = (x0: number, y0: number, x1: number, y1: number, pointerType = 'touch') => {
    pointer('pointerdown', x0, y0, { pointerType });
    pointer('pointerup', x1, y1, { pointerType });
  };
  const transitionEnd = (el: Element) => el.dispatchEvent(asDom(new win.Event('transitionend', { bubbles: true })));
  const wheel = (dx: number, dy: number) => {
    const e = new win.WheelEvent('wheel', { deltaX: dx, deltaY: dy, bubbles: true, cancelable: true });
    stage.dispatchEvent(asDom(e));
    return e;
  };
  const setProgress = (q: number) => { stageTop = -q * (height - vh); listeners.scroll?.(); };
  return {
    stage, hud, classes, explode: (first().querySelector('.stack') as HTMLElement).style.getPropertyValue('--explode'),
    click, key, pointer, swipe, transitionEnd, wheel, setProgress, scrollTo, flush,
    activeElement: () => stage.ownerDocument!.activeElement,
  };
}

describe('anatomy script (built)', () => {
  test('at 57% the HUD shows layer 04, Spark, and the layers above it lift away', () => {
    const { stage, hud, classes, explode } = runScripts(0.57);
    expect(stage.classList.contains('js')).toBe(true);
    expect(hud('.label')).toBe('Layer 04 / 07');
    expect(hud('h3')).toBe('Spark');
    expect(hud('.tech')).toBe(PROJECTS[0].layers[3].tech);
    expect(hud('.stat b')).toBe(PROJECTS[0].layers[3].stat);
    expect(explode).toBe('1.0000');
    expect(classes('.layer')).toEqual(['above dim', 'above dim', 'above dim', 'on', 'dim', 'dim', 'dim']);
    expect(classes('.index li')).toEqual(['', '', '', 'on', '', '', '']);
    expect(text(stage.querySelector('.progress'))).toBe('layer 4 / 7');
  });

  test('before 20% the HUD is the intro and the stack starts closed', () => {
    const { stage, hud, classes, explode } = runScripts(0);
    expect(stage.querySelector('.hud')?.classList.contains('intro')).toBe(true);
    expect(hud('.label')).toBe(PROJECTS[0].intro.label);
    expect(hud('h3')).toBe(PROJECTS[0].intro.title);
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

describe('switching projects (built script)', () => {
  test('next switches to backend-twitter-api: tab, panel, HUD and height', () => {
    const { stage, hud, click } = runScripts(0);
    click('.switcher .next');
    expect(stage.querySelector('#tab-backend-twitter-api')?.getAttribute('aria-selected')).toBe('true');
    expect(stage.querySelector('#work-backend-twitter-api')?.classList.contains('on')).toBe(true);
    expect(hud('.label')).toBe('backend-twitter-api');
    expect(hud('h3')).toBe(PROJECTS[1].intro.title);
    expect(stage.style.getPropertyValue('--layers')).toBe('6');
    expect([...stage.querySelectorAll('.project-links:not([hidden])')].map((e) => e.getAttribute('data-project'))).toEqual(['backend-twitter-api']);
    expect((stage.querySelector('.switcher .next') as HTMLButtonElement).disabled).toBe(true);
    expect((stage.querySelector('.switcher .prev') as HTMLButtonElement).disabled).toBe(false);
  });

  test('inactive projects are inert', () => {
    const { stage, click } = runScripts(0);
    expect(stage.querySelector('#work-backend-twitter-api')?.hasAttribute('inert')).toBe(true);
    click('.switcher .next');
    expect(stage.querySelector('#work-stock-streaming')?.hasAttribute('inert')).toBe(true);
    expect(stage.querySelector('#work-backend-twitter-api')?.hasAttribute('inert')).toBe(false);
  });

  test('rapid switches leave exactly one active project', () => {
    const { stage, click } = runScripts(0);
    click('.switcher .next'); click('.switcher .next'); click('.switcher .prev'); click('.switcher .next');
    expect([...stage.querySelectorAll('article.project.on')].map((a) => a.id)).toEqual(['work-backend-twitter-api']);
  });

  test('jumps to the stage start after the height changes, only when inside the stage', () => {
    const inside = runScripts(0.6, { scrollY: 4000, top: -1500 });
    inside.click('.switcher .next');
    expect(inside.scrollTo).toHaveBeenCalledWith({ top: 2500, behavior: 'instant' });
    const before = runScripts(0, { scrollY: 1000, top: 300 });
    before.click('.switcher .next');
    expect(before.scrollTo).not.toHaveBeenCalled();
  });

  test('after switching, the last layer reads 06 / 06', () => {
    const { hud, click, setProgress } = runScripts(0);
    click('.switcher .next');
    setProgress(0.999);
    expect(hud('.label')).toBe('Layer 06 / 06');
    expect(hud('h3')).toBe('Tests & CI');
  });

  test('switching drives the active article\'s stack, not the first project\'s', () => {
    const { stage, click, setProgress } = runScripts(0);
    click('.switcher .next');
    setProgress(0.57);
    const active = stage.querySelector('#work-backend-twitter-api')!;
    expect([...active.querySelectorAll('.layer')].filter((l) => l.classList.contains('on'))).toHaveLength(1);
    expect((active.querySelector('.stack') as HTMLElement).style.getPropertyValue('--explode')).toBe('1.0000');
    expect([...stage.querySelectorAll('#work-stock-streaming .layer.on')]).toHaveLength(0);
  });

  test('the active scene carries no stale slide class after switching back and forth', () => {
    const { stage, click } = runScripts(0);
    click('.switcher .next');
    click('.switcher .prev');
    click('.switcher .next');
    const scene = stage.querySelector('#work-backend-twitter-api .scene')!;
    expect(scene.classList.contains('slide-out-left')).toBe(false);
    expect(scene.classList.contains('slide-out-right')).toBe(false);
    expect(scene.classList.contains('slide-in-from-right')).toBe(false);
  });

  test('on the last layer of stock-streaming, next reads "Next: backend-twitter-api"', () => {
    const { stage } = runScripts(0.999);
    expect(stage.querySelector('.switcher .next')?.classList.contains('ready')).toBe(true);
    expect(text(stage.querySelector('.next-label'))).toBe('Next: backend-twitter-api');
  });

  test('ArrowRight in the tab list selects and focuses the next tab', () => {
    const { stage, key, activeElement } = runScripts(0);
    key('#tab-stock-streaming', 'ArrowRight');
    expect(stage.querySelector('#tab-backend-twitter-api')?.getAttribute('aria-selected')).toBe('true');
    expect(activeElement()?.id).toBe('tab-backend-twitter-api');
  });

  test('a sideways swipe switches; a mostly vertical one does not', () => {
    const vertical = runScripts(0);
    vertical.swipe(300, 400, 240, 460);
    expect(vertical.stage.querySelector('#work-stock-streaming')?.classList.contains('on')).toBe(true);
    const sideways = runScripts(0);
    sideways.swipe(300, 400, 200, 410);
    expect(sideways.stage.querySelector('#work-backend-twitter-api')?.classList.contains('on')).toBe(true);
  });

  test('a sideways trackpad swipe switches once and is kept from the browser; vertical wheel is not', () => {
    const { stage, wheel } = runScripts(0);
    const events = [wheel(50, 0), wheel(50, 0), wheel(50, 0)];
    expect(events.every((e) => e.defaultPrevented)).toBe(true);
    expect(stage.querySelector('#work-backend-twitter-api')?.classList.contains('on')).toBe(true);
    expect(wheel(0, 80).defaultPrevented).toBe(false);
  });

  test('a mouse drag over the stage does not switch (it selects text)', () => {
    const { stage, swipe } = runScripts(0);
    swipe(300, 400, 200, 410, 'mouse');
    expect(stage.querySelector('#work-stock-streaming')?.classList.contains('on')).toBe(true);
  });

  test('a pointerup whose pointerdown the stage never saw does not switch', () => {
    const { stage, swipe, pointer } = runScripts(0);
    swipe(300, 400, 300, 400);       // a tap: the gesture ends here
    pointer('pointerup', 200, 410);  // a press that began outside the stage
    expect(stage.querySelector('#work-stock-streaming')?.classList.contains('on')).toBe(true);
  });

  test('a touch the browser took over as a scroll (pointercancel) does not switch', () => {
    const { stage, pointer } = runScripts(0);
    pointer('pointerdown', 300, 400);
    pointer('pointercancel', 300, 400);
    pointer('pointerup', 200, 410);
    expect(stage.querySelector('#work-stock-streaming')?.classList.contains('on')).toBe(true);
  });

  test('a second finger makes it a pinch, not a swipe', () => {
    const { stage, pointer } = runScripts(0);
    pointer('pointerdown', 300, 400);
    pointer('pointerdown', 320, 420, { pointerId: 2, isPrimary: false });
    pointer('pointerup', 200, 410, { pointerId: 2, isPrimary: false });
    pointer('pointerup', 200, 410);
    expect(stage.querySelector('#work-stock-streaming')?.classList.contains('on')).toBe(true);
  });

  test('two switches inside one frame leave the active stack visible', () => {
    const { stage, click, flush } = runScripts(0, { frames: 'manual' });
    click('.switcher .next');
    click('.switcher .prev');
    flush();
    expect([...stage.querySelector('#work-stock-streaming .scene')!.classList]).toEqual(['scene']);
  });

  test('the outgoing project stays on screen while it slides out, then goes', () => {
    const { stage, click, flush, transitionEnd } = runScripts(0, { frames: 'manual' });
    click('.switcher .next');
    flush();
    const out = stage.querySelector('#work-stock-streaming')!;
    expect(out.classList.contains('leaving')).toBe(true);
    expect(out.querySelector('.scene')?.classList.contains('slide-out-left')).toBe(true);
    transitionEnd(out.querySelector('.layer')!);  // a slab's own transition bubbling up is not the slide
    expect(out.classList.contains('leaving')).toBe(true);
    transitionEnd(out.querySelector('.scene')!);
    expect(out.classList.contains('leaving')).toBe(false);
    expect(stage.querySelectorAll('article.project.leaving')).toHaveLength(0);
  });

  test('the end of a slide in does not hide a project that is about to slide out', () => {
    const { stage, click, flush, transitionEnd } = runScripts(0, { frames: 'manual' });
    click('.switcher .next');
    flush();
    click('.switcher .prev');
    const twitter = stage.querySelector('#work-backend-twitter-api')!;
    transitionEnd(twitter.querySelector('.scene')!);  // its slide in ends before the frame starts its slide out
    expect(twitter.classList.contains('leaving')).toBe(true);
    flush();
    transitionEnd(twitter.querySelector('.scene')!);
    expect(twitter.classList.contains('leaving')).toBe(false);
  });

  test('switching back mid-slide leaves only the project just left leaving', () => {
    const { stage, click } = runScripts(0);
    click('.switcher .next');
    click('.switcher .prev');
    expect([...stage.querySelectorAll('article.project.leaving')].map((a) => a.id)).toEqual(['work-backend-twitter-api']);
    expect(stage.querySelector('#work-stock-streaming')?.classList.contains('leaving')).toBe(false);
  });

  test('each project is a focusable tabpanel labelled by its tab once the script runs, and a plain article without it', () => {
    const { stage } = runScripts(0);
    const articles = [...stage.querySelectorAll('article.project')];
    expect(articles.map((a) => a.getAttribute('role'))).toEqual(PROJECTS.map(() => 'tabpanel'));
    expect(articles.map((a) => a.getAttribute('aria-labelledby'))).toEqual(PROJECTS.map((p) => `tab-${p.slug}`));
    expect(articles.map((a) => a.getAttribute('tabindex'))).toEqual(PROJECTS.map(() => '0'));
    expect([...doc().querySelectorAll('#stage article.project[role]')]).toHaveLength(0);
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
