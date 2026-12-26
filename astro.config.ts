import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwind from '@astrojs/tailwind'
import { transformerCopyButton } from '@rehype-pretty/transformers'
import {
  transformerMetaHighlight,
  transformerNotationDiff,
} from '@shikijs/transformers'
import { defineConfig } from 'astro/config'
import rehypeKatex from 'rehype-katex'
import rehypeExternalLinks from 'rehype-external-links'
import rehypePrettyCode from 'rehype-pretty-code'
import remarkEmoji from 'remark-emoji'
import remarkMath from 'remark-math'
import remarkToc from 'remark-toc'
import sectionize from '@hbsnow/rehype-sectionize'

import icon from 'astro-icon'

import netlify from '@astrojs/netlify';

// https://astro.build/config
export default defineConfig({
  site: process.env.NODE_ENV === 'development'
    ? 'http://localhost:1234'
    : 'https://marklreyes.com',
  integrations: [
    tailwind({
      applyBaseStyles: false,
    }),
    sitemap(),
    mdx(),
    react(),
    icon(),
  ],

  markdown: {
    syntaxHighlight: false,
    processor: unified({
      rehypePlugins: [
        [
          rehypeExternalLinks,
          {
            target: '_blank',
            rel: ['nofollow', 'noreferrer', 'noopener'],
          },
        ],
        rehypeHeadingIds,
        rehypeKatex,
        sectionize,
        [
          rehypePrettyCode,
          {
            theme: {
              light: 'github-light-high-contrast',
              dark: 'github-dark-high-contrast',
            },
            transformers: [
              transformerNotationDiff(),
              transformerMetaHighlight(),
              transformerCopyButton({
                visibility: 'hover',
                feedbackDuration: 1000,
              }),
            ],
          },
        ],
      ],
      remarkPlugins: [remarkToc, remarkMath, remarkEmoji],
    }),
  },

  // Keep the spaces between inline elements, which Astro 7 strips by default.
  compressHTML: true,

  vite: {
    build: {
      // Keep the CSS prefixes that older Safari versions need.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },

  server: {
    port: 1234,
    host: true,
  },

  devToolbar: {
    enabled: false,
  },

	image: {
		responsiveStyles: true,
		layout: 'constrained',
	},

  adapter: netlify(),
})
