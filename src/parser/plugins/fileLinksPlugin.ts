import type MarkdownIt from 'markdown-it'
import type Renderer from 'markdown-it/lib/renderer.mjs'
import type Token from 'markdown-it/lib/token.mjs'

function isLocalPath(href: string): boolean {
  if (!href) return false
  if (/^https?:\/\//i.test(href)) return false
  if (/^mailto:/i.test(href)) return false
  if (href.startsWith('#')) return false
  return true
}

export default function fileLinksPlugin(md: MarkdownIt): void {
  const originalLinkOpen = md.renderer.rules.link_open

  md.renderer.rules.link_open = (
    tokens: Token[],
    idx: number,
    options: MarkdownIt.Options,
    env: unknown,
    self: Renderer,
  ): string => {
    const token = tokens[idx]
    const href = token.attrGet('href') || ''

    if (isLocalPath(href)) {
      token.attrSet('data-file-link', 'true')
      token.attrSet('data-file-path', href)
    }

    if (originalLinkOpen) {
      return originalLinkOpen(tokens, idx, options, env, self)
    }
    return self.renderToken(tokens, idx, options)
  }
}
