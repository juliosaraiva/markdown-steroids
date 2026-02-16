import type MarkdownIt from 'markdown-it'
import type Renderer from 'markdown-it/lib/renderer.mjs'
import type Token from 'markdown-it/lib/token.mjs'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export default function mermaidPlugin(md: MarkdownIt): void {
  const originalFence = md.renderer.rules.fence

  md.renderer.rules.fence = (
    tokens: Token[],
    idx: number,
    options: MarkdownIt.Options,
    env: unknown,
    self: Renderer,
  ): string => {
    const token = tokens[idx]
    const info = token.info.trim().toLowerCase()

    if (info === 'mermaid') {
      // Mermaid.js parses raw text content — do not HTML-escape arrows like -->
      return `<div class="mermaid">${token.content}</div>\n`
    }

    if (originalFence) {
      return originalFence(tokens, idx, options, env, self)
    }
    return self.renderToken(tokens, idx, options)
  }
}
