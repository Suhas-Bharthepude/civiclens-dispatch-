import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/* The type scale and the colour palette both use custom names, so out of the
   box tailwind-merge cannot tell `text-body` (a size) from `text-ink` (a
   colour) — it files both under `text-` and keeps whichever came last. That
   silently dropped the colour off any element styled with both, which is how
   the primary button ended up near-white on near-white. Teaching it the two
   groups fixes the whole class of bug rather than one call site. */

const FONT_SIZES = ['display', 'heading', 'body', 'caption', 'label']

const TEXT_COLORS = [
  'ink', 'ink-2', 'ink-muted',
  'accent', 'accent-ink',
  'background', 'surface', 'raised', 'border', 'border-strong',
  { sev: ['low', 'medium', 'high', 'critical'] },
  { state: ['pending', 'active', 'resolved'] },
]

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: FONT_SIZES }],
      'text-color': [{ text: TEXT_COLORS }],
    },
  },
})

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
