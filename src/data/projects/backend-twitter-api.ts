import type { Project } from './types';

export const backendTwitterApi: Project = {
  slug: 'backend-twitter-api',
  name: 'backend-twitter-api',
  repo: 'https://github.com/FUIJI/backend-twitter-api',
  intro: {
    label: 'backend-twitter-api',
    count: '6 layers',
    title: 'A hashtag or a user in, one flat JSON shape out.',
    text: 'A time-boxed take-home kept small on purpose: two endpoints, no database, no SDK.',
  },
  layers: [
    { name: 'Request', tech: 'FastAPI · two GET endpoints', what: 'Recent tweets for a hashtag or a user, plus /health. Each endpoint bounds its limit.', stat: '10–100', statText: 'limit for hashtags · 5–100 for users',
      svg: `<path d="M8 50h32M28 42l8 8-8 8" fill="none"/><rect x="52" y="22" width="40" height="56"/><path d="M60 38h24M60 50h24M60 62h16" fill="none"/>` },
    { name: 'Validation', tech: 'Path and Query rules', what: "A hashtag holds only word characters, Thai included, so it cannot change the search query; usernames follow X's 1–15 rule.", stat: '422', statText: 'before X is ever called',
      svg: `<path d="M26 18v64M14 18h12M14 82h12" fill="none"/><path d="M74 18v64M86 18H74M86 82H74" fill="none"/><path d="M44 32l12 36M56 32L44 68M38 44h24M36 56h26" fill="none"/>` },
    { name: 'Service', tech: 'TwitterService · Pydantic', what: 'Strips # and @ and builds every tweet in one flat JSON shape.', stat: '1 shape', statText: 'account, date, hashtags, counts, text',
      svg: `<rect x="8" y="22" width="26" height="16"/><rect x="8" y="62" width="26" height="16"/><path d="M34 30h12v40H34M34 50h12" fill="none"/><rect x="54" y="32" width="38" height="36"/><path d="M62 44h22M62 56h14" fill="none"/>` },
    { name: 'X client', tech: 'httpx · lifespan · Depends', what: "One HTTP client for the app's lifetime, injected, so tests swap in a fake without a token.", stat: '0 SDKs', statText: "two GETs don't need one",
      svg: `<path d="M42 20l26 15v30L42 80 16 65V35z" fill="none"/><path d="M68 44h22M82 36l8 8-8 8" fill="none"/>` },
    { name: 'Error mapping', tech: 'Exception handlers', what: 'The one place errors become HTTP answers: an unknown user is a 404, X\'s rate limit a 429 with Retry-After.', stat: '404 · 429 · 502', statText: 'instead of a generic 500',
      svg: `<path d="M8 50h22M30 50c16 0 10-26 26-26h24M30 50h56M30 50c16 0 10 26 26 26h24" fill="none"/><circle cx="88" cy="24" r="4"/><circle cx="92" cy="50" r="4"/><circle cx="88" cy="76" r="4"/>` },
    { name: 'Tests & CI', tech: 'pytest · MockTransport · Actions', what: 'Tests never call X: the client runs against httpx.MockTransport, the routes against a fake service.', stat: '0', statText: 'calls to X in the test suite',
      svg: `<path d="M36 10h28M44 10v50a12 12 0 0 0 24 0V10" fill="none"/><path d="M44 52l8 8 16-16" fill="none"/>` },
  ],
};
