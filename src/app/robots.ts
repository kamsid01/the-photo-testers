import type { MetadataRoute } from 'next';

const bots = [
  'bingbot',
  'Googlebot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'PerplexityBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: '/go/' },
      ...bots.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: '/go/',
      })),
    ],
    sitemap: 'https://www.thephototesters.com/sitemap.xml',
  };
}
