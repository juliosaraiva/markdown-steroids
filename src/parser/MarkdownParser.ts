import MarkdownIt from 'markdown-it'
import sourceMapPlugin from './plugins/sourceMapPlugin'
import katexPlugin from './plugins/katexPlugin'
import mermaidPlugin from './plugins/mermaidPlugin'
import highlightPlugin from './plugins/highlightPlugin'
import fileLinksPlugin from './plugins/fileLinksPlugin'
import { ParseCache } from './ParseCache'

export interface Heading {
  level: number
  text: string
  line: number
}

export interface SourceLocation {
  line: number
  endLine: number
}

export interface ParseResult {
  html: string
  headings: Heading[]
  sourceMap: Map<string, SourceLocation>
}

export class MarkdownParser {
  private md: MarkdownIt
  private cache: ParseCache

  constructor() {
    this.md = new MarkdownIt('commonmark', { html: true })
    this.md.enable('table')
    this.md.use(sourceMapPlugin)
    this.md.use(katexPlugin)
    this.md.use(mermaidPlugin)
    this.md.use(highlightPlugin)
    this.md.use(fileLinksPlugin)
    this.cache = new ParseCache()
  }

  parse(content: string, filePath: string): ParseResult {
    const cached = this.cache.get(filePath, content)
    if (cached) return cached

    const tokens = this.md.parse(content, {})
    const html = this.md.render(content)
    const headings = this.extractHeadings(tokens)
    const sourceMap = this.buildSourceMap(html)

    const result: ParseResult = { html, headings, sourceMap }
    this.cache.set(filePath, content, result)
    return result
  }

  clearCache(): void {
    this.cache.clear()
  }

  private extractHeadings(tokens: MarkdownIt.Token[]): Heading[] {
    const headings: Heading[] = []

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      if (token.type === 'heading_open') {
        const level = parseInt(token.tag.slice(1), 10)
        const line = token.map ? token.map[0] : 0
        const contentToken = tokens[i + 1]
        const text = contentToken?.type === 'inline' ? contentToken.content : ''
        headings.push({ level, text, line })
      }
    }

    return headings
  }

  private buildSourceMap(html: string): Map<string, SourceLocation> {
    const map = new Map<string, SourceLocation>()
    const regex = /id="(el-\d+)"\s+data-line="(\d+)"\s+data-line-end="(\d+)"/g
    // Also match when attributes are in different order
    const regex2 = /data-line="(\d+)"\s+data-line-end="(\d+)"\s+id="(el-\d+)"/g

    let match: RegExpExecArray | null
    while ((match = regex.exec(html)) !== null) {
      map.set(match[1], {
        line: parseInt(match[2], 10),
        endLine: parseInt(match[3], 10),
      })
    }
    while ((match = regex2.exec(html)) !== null) {
      map.set(match[3], {
        line: parseInt(match[1], 10),
        endLine: parseInt(match[2], 10),
      })
    }

    return map
  }
}
