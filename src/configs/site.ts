export const SITE = {
  name: 'Gvstang',
  url: 'https://akmal.is-a.dev',
  /** Homepage `<title>`; other pages use `"<title> — Gvstang"`. */
  title: 'Gvstang — Farih Akmal Haqiqi’s software engineering blog',
  /** Default OG card title; same text as the manifest `description`. */
  tagline: 'Notes on building software, and the craft behind it.',
  description:
    'Notes on building software and the craft behind it by Farih Akmal Haqiqi, a software engineer in Malang, Indonesia: engineering practice, workflow and AI.',
  author: 'Farih Akmal Haqiqi',
  jobTitle: 'Software Engineer',
  /** Rendered at build time by `src/pages/og.png.ts`. */
  image: {
    src: '/og.png',
    alt: 'Gvstang — Notes on building software, by Farih Akmal Haqiqi, software engineer',
    width: 1200,
    height: 630,
  },
  keywords: [
    'gvstang',
    'blog',
    'software engineering',
    'software engineer',
    'software development',
    'web development',
    'programming',
    'engineering workflow',
    'AI',
  ],
  links: {
    github: 'https://github.com/rapelista',
    linkedin: 'https://www.linkedin.com/in/farihakmal',
  },
} as const;
