export type Site = {
  TITLE: string
	TAGLINE: string
  DESCRIPTION: string
  EMAIL: string
  NUM_POSTS_ON_HOMEPAGE: number
  POSTS_PER_PAGE: number
  SITEURL: string
}

export type Link = {
  href: string
  label: string
}

export const SITE: Site = {
  TITLE: 'Mark L. Reyes',
	TAGLINE: 'Blending Code, Storytelling & Culture',
  DESCRIPTION: 'Digital Technologist Blending Code, Storytelling, and Culture',
  EMAIL: 'mr@marklreyes.com',
  NUM_POSTS_ON_HOMEPAGE: 3,
  POSTS_PER_PAGE: 3,
  SITEURL: 'https://marklreyes.com',
}

export const NAV_LINKS: Link[] = [
  { href: '/blog', label: 'blog' },
  { href: '/about', label: 'about' },
  { href: '/testimonials', label: 'testimonials' },
  { href: '/contact', label: 'contact' },
  { href: '/tags', label: 'tags' },
]

export const SOCIAL_LINKS: Link[] = [
  { href: 'https://www.linkedin.com/in/marklreyes', label: 'LinkedIn' },
  { href: 'https://github.com/marklreyes', label: 'GitHub' },
  { href: 'https://buymeacoffee.com/markreyes', label: 'Coffee' },
  { href: 'https://calendly.com/markreyes', label: 'Calendly' },
  { href: 'mr@marklreyes.com', label: 'Email' },
  { href: '/rss.xml', label: 'RSS' },
]

// Shown first in the rotating job title.
export const DEFAULT_ROLE = 'Digital Technologist'

// Tracking (in em) makes each title as wide as DEFAULT_ROLE, so the
// gap after it stays the same. Re-measure it if a title or the font changes.
export const ROLES = [
  { title: 'Front End Engineer', tracking: 0.026 },
  { title: 'Jiu Jitsu Instructor', tracking: 0.021 },
  { title: 'Podcast Producer', tracking: 0.06 },
  { title: 'Marketing Specialist', tracking: -0.0195 },
]
