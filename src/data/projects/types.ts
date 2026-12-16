// One project's anatomy (design §5.6). Top of the stack = where data or requests enter.
// Each layer: name, tech, what it does, the number, a face drawing (SVG children drawn in a
// 100×100 box with currentColor strokes). Text edits happen here and never touch the logic.
export interface AnatomyLayer {
  name: string;
  tech: string;
  what: string;
  stat: string;
  statText: string;
  svg: string;
}

export interface Project {
  slug: string; // lowercase-hyphen; the article id is `work-${slug}`
  name: string; // as on GitHub
  repo: string; // https://github.com/FUIJI/<repo>
  live?: { label: string; href: string }; // link text without the arrow, e.g. 'Live dashboard'
  intro: { label: string; count: string; title: string; text: string };
  layers: AnatomyLayer[];
}
