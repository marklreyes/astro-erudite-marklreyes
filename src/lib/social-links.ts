import type { Link } from '@/consts'
import type { CollectionEntry } from 'astro:content'

// The one list of profile links, used by the author card and the footer.
// The URLs come from the author's file in src/content/authors.
export function getSocialLinks({
  website,
  github,
  twitter,
  linkedin,
  calendly,
  coffee,
  mail,
}: CollectionEntry<'authors'>['data']): Link[] {
  return [
    website && { href: website, label: 'Website' },
    github && { href: github, label: 'GitHub' },
    twitter && { href: twitter, label: 'Twitter' },
    linkedin && { href: linkedin, label: 'LinkedIn' },
    calendly && { href: calendly, label: 'Calendly' },
    coffee && { href: coffee, label: 'Coffee' },
    mail && { href: mail, label: 'Email' },
  ].filter(Boolean) as Link[]
}
