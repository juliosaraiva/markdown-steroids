import type MarkdownIt from 'markdown-it'
import type StateInline from 'markdown-it/lib/rules_inline/state_inline.mjs'
import type StateBlock from 'markdown-it/lib/rules_block/state_block.mjs'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function parseInlineMath(state: StateInline, silent: boolean): boolean {
  const src = state.src
  const start = state.pos

  if (src.charCodeAt(start) !== 0x24 /* $ */) return false
  // Reject $$ (that's block math)
  if (src.charCodeAt(start + 1) === 0x24) return false

  const end = src.indexOf('$', start + 1)
  if (end === -1) return false

  // No empty content
  const content = src.slice(start + 1, end).trim()
  if (!content) return false

  if (!silent) {
    const token = state.push('math_inline', 'span', 0)
    token.content = content
    token.markup = '$'
  }

  state.pos = end + 1
  return true
}

function parseBlockMath(
  state: StateBlock,
  startLine: number,
  endLine: number,
  silent: boolean,
): boolean {
  const startPos = state.bMarks[startLine] + state.tShift[startLine]
  const maxPos = state.eMarks[startLine]

  if (startPos + 2 > maxPos) return false
  if (
    state.src.charCodeAt(startPos) !== 0x24 ||
    state.src.charCodeAt(startPos + 1) !== 0x24
  )
    return false

  // Opening line must be exactly $$
  const openingLine = state.src.slice(startPos, maxPos).trim()
  if (openingLine !== '$$') return false

  if (silent) return true

  let nextLine = startLine + 1
  let found = false

  while (nextLine < endLine) {
    const lineStart = state.bMarks[nextLine] + state.tShift[nextLine]
    const lineMax = state.eMarks[nextLine]
    const lineText = state.src.slice(lineStart, lineMax).trim()

    if (lineText === '$$') {
      found = true
      break
    }
    nextLine++
  }

  if (!found) return false

  const content = state.getLines(startLine + 1, nextLine, state.tShift[startLine], false).trim()

  const token = state.push('math_block', 'div', 0)
  token.content = content
  token.markup = '$$'
  token.map = [startLine, nextLine + 1]
  token.block = true

  state.line = nextLine + 1
  return true
}

export default function katexPlugin(md: MarkdownIt): void {
  md.inline.ruler.push('math_inline', parseInlineMath)
  md.block.ruler.before('fence', 'math_block', parseBlockMath)

  md.renderer.rules.math_inline = (tokens, idx) => {
    const content = escapeHtml(tokens[idx].content)
    return `<span class="math-inline" data-math="${content}">${content}</span>`
  }

  md.renderer.rules.math_block = (tokens, idx) => {
    const content = escapeHtml(tokens[idx].content)
    return `<div class="math-block" data-math="${content}">${content}</div>\n`
  }
}
