// Every name, title and URL the site uses, in one place.
export const SITE = {
  name: 'Jirawat Janthong',
  title: 'Jirawat Janthong · Data & AI infrastructure engineer',
  description:
    'Data, AI infrastructure and backend platform engineer in Bangkok: pipelines, data platforms, inference APIs and local LLMs.',
};

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/jirawat-janthong',
  github: 'https://github.com/FUIJI',
  repo: 'https://github.com/FUIJI/stock-streaming',
  live: 'https://stock-streaming.vercel.app',
  twitterApi: 'https://github.com/FUIJI/backend-twitter-api',
  resume: '/resume.pdf',
};

// The two halves of the contact address (design §5.7). They are never joined in the HTML:
// a small script builds the mailto: link, so simple scrapers don't find the address.
export const EMAIL = { user: 'jirawat.j4n', domain: 'gmail.com' };
