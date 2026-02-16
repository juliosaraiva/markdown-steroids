import type MarkdownIt from 'markdown-it'
import type Token from 'markdown-it/lib/token.mjs'

let elementCounter = 0

export function resetElementCounter(): void {
  elementCounter = 0
}

function addSourceAttributes(token: Token): void {
  if (token.map) {
    const id = `el-${elementCounter++}`
    token.attrSet('data-line', String(token.map[0]))
    token.attrSet('data-line-end', String(token.map[1]))
    token.attrSet('id', id)
  }
}

function walkTokens(tokens: Token[]): void {
  for (const token of tokens) {
    if (token.type.endsWith('_open')) {
      addSourceAttributes(token)
    }
    if (token.children) {
      walkTokens(token.children)
    }
  }
}

export default function sourceMapPlugin(md: MarkdownIt): void {
  md.core.ruler.push('source_map', (state) => {
    elementCounter = 0
    walkTokens(state.tokens)
  })
}
