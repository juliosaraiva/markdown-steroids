import type MarkdownIt from 'markdown-it'
import type Renderer from 'markdown-it/lib/renderer.mjs'
import type Token from 'markdown-it/lib/token.mjs'
import hljs from 'highlight.js'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export default function highlightPlugin(md: MarkdownIt): void {
  const originalFence = md.renderer.rules.fence

  md.renderer.rules.fence = (
    tokens: Token[],
    idx: number,
    options: MarkdownIt.Options,
    env: unknown,
    self: Renderer,
  ): string => {
    const token = tokens[idx]
    const info = token.info.trim()
    const lang = info.split(/\s+/)[0]?.toLowerCase()

    // Skip mermaid — handled by mermaidPlugin
    if (lang === 'mermaid') {
      if (originalFence) {
        return originalFence(tokens, idx, options, env, self)
      }
      return self.renderToken(tokens, idx, options)
    }

    if (lang && hljs.getLanguage(lang)) {
      const highlighted = hljs.highlight(token.content, { language: lang })
      return `<pre><code class="hljs language-${escapeHtml(lang)}">${highlighted.value}</code></pre>\n`
    }

    if (token.content) {
      const result = hljs.highlightAuto(token.content)
      return `<pre><code class="hljs">${result.value}</code></pre>\n`
    }

    if (originalFence) {
      return originalFence(tokens, idx, options, env, self)
    }
    return self.renderToken(tokens, idx, options)
  }
}
