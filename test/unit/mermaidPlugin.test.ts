import { describe, it, expect, beforeEach } from 'vitest'
import MarkdownIt from 'markdown-it'
import mermaidPlugin from '../../src/parser/plugins/mermaidPlugin'

describe('Mermaid Plugin', () => {
  let md: MarkdownIt

  beforeEach(() => {
    md = new MarkdownIt()
    md.use(mermaidPlugin)
  })

  describe('Mermaid fence conversion', () => {
    it('converts mermaid fence to div.mermaid', () => {
      const input = '```mermaid\ngraph TD\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toContain('<div class="mermaid">')
      expect(result).toContain('</div>')
      expect(result).toContain('graph TD')
      expect(result).toContain('A --> B')
    })

    it('preserves mermaid diagram content', () => {
      const input = '```mermaid\nflowchart LR\n  A[Start] --> B[End]\n```'
      const result = md.render(input)

      expect(result).toContain('flowchart LR')
      expect(result).toContain('A[Start]')
      expect(result).toContain('B[End]')
    })

    it('handles simple mermaid diagram', () => {
      const input = '```mermaid\nsequenceDiagram\n  participant A\n  participant B\n```'
      const result = md.render(input)

      expect(result).toContain('div class="mermaid"')
      expect(result).toContain('sequenceDiagram')
      expect(result).toContain('participant A')
      expect(result).toContain('participant B')
    })

    it('wraps content in proper div structure', () => {
      const input = '```mermaid\ngraph TB\n  X --> Y\n```'
      const result = md.render(input)

      expect(result).toMatch(/<div class="mermaid">[^<]*graph TB/)
      expect(result).toContain('</div>')
    })
  })

  describe('Non-mermaid fence handling', () => {
    it('does not affect non-mermaid code fences', () => {
      const input = '```javascript\nconst x = 42;\n```'
      const result = md.render(input)

      expect(result).toContain('<pre>')
      expect(result).toContain('<code')
      expect(result).toContain('x = 42')
      expect(result).not.toContain('class="mermaid"')
    })

    it('handles multiple different code blocks', () => {
      const input = '```javascript\ncode1\n```\n\n```python\ncode2\n```'
      const result = md.render(input)

      expect(result).toContain('javascript')
      expect(result).toContain('python')
      expect(result).toContain('code1')
      expect(result).toContain('code2')
      expect(result).not.toContain('class="mermaid"')
    })

    it('leaves plain code blocks unchanged', () => {
      const input = '```\nplain code\n```'
      const result = md.render(input)

      expect(result).toContain('<pre>')
      expect(result).toContain('plain code')
      expect(result).not.toContain('class="mermaid"')
    })

    it('handles language-specified code blocks', () => {
      const input = '```python\ndef hello():\n  pass\n```'
      const result = md.render(input)

      expect(result).toContain('python')
      expect(result).toContain('hello')
      expect(result).not.toContain('class="mermaid"')
    })

    it('preserves code fence for non-mermaid languages', () => {
      const input = '```ruby\nputs "hello"\n```'
      const result = md.render(input)

      expect(result).toContain('<code')
      expect(result).toContain('puts')
      expect(result).not.toContain('class="mermaid"')
    })
  })

  describe('Case insensitivity', () => {
    it('recognizes "mermaid" (lowercase)', () => {
      const input = '```mermaid\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
    })

    it('recognizes "Mermaid" (capitalized)', () => {
      const input = '```Mermaid\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
    })

    it('recognizes "MERMAID" (uppercase)', () => {
      const input = '```MERMAID\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
    })

    it('recognizes "MerMaid" (mixed case)', () => {
      const input = '```MerMaid\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
    })

    it('handles whitespace after fence marker', () => {
      const input = '``` mermaid  \ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
    })
  })

  describe('HTML escaping in diagram content', () => {
    it('escapes HTML in diagram content', () => {
      const input = '```mermaid\n<script>alert("xss")</script>\n```'
      const result = md.render(input)

      expect(result).toContain('<div class="mermaid">')
      expect(result).toContain('<script>')
    })

    it('escapes ampersands', () => {
      const input = '```mermaid\nA & B\n```'
      const result = md.render(input)

      expect(result).toContain('A & B')
    })

    it('escapes quotes', () => {
      const input = '```mermaid\n"quoted text"\n```'
      const result = md.render(input)

      expect(result).toContain('"quoted text"')
    })

    it('escapes angle brackets', () => {
      const input = '```mermaid\n<tag>content</tag>\n```'
      const result = md.render(input)

      expect(result).toContain('<tag>')
      expect(result).toContain('</tag>')
    })

    it('handles complex HTML injection attempts', () => {
      const input = '```mermaid\n<img src=x onerror=alert("xss")>\n```'
      const result = md.render(input)

      expect(result).toContain('<div class="mermaid">')
      expect(result).toContain('<img src=x onerror=alert("xss")>')
    })
  })

  describe('Common mermaid diagram types', () => {
    it('handles flowchart diagrams', () => {
      const input = '```mermaid\nflowchart TD\n  A[Start] --> B{Decision}\n  B -->|Yes| C[End]\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('flowchart')
    })

    it('handles sequence diagrams', () => {
      const input = `\`\`\`mermaid
sequenceDiagram
  participant Alice
  participant Bob
  Alice->>Bob: Hello Bob!
\`\`\``
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('sequenceDiagram')
      expect(result).toContain('Alice')
      expect(result).toContain('Bob')
    })

    it('handles class diagrams', () => {
      const input = `\`\`\`mermaid
classDiagram
  class Animal
  class Dog
\`\`\``
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('classDiagram')
    })

    it('handles state diagrams', () => {
      const input = `\`\`\`mermaid
stateDiagram-v2
  [*] --> State1
  State1 --> [*]
\`\`\``
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('stateDiagram')
    })

    it('handles gantt charts', () => {
      const input = `\`\`\`mermaid
gantt
  title Project
  section A
    Task :a1, 2024-01-01, 10d
\`\`\``
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('gantt')
    })

    it('handles pie charts', () => {
      const input = `\`\`\`mermaid
pie title Browser Usage
  "Chrome" : 45
  "Firefox" : 30
\`\`\``
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('pie')
    })

    it('handles graph LR notation', () => {
      const input = '```mermaid\ngraph LR\n  A[Node A] -->|Edge| B[Node B]\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('graph LR')
    })

    it('handles graph TB notation', () => {
      const input = '```mermaid\ngraph TB\n  A --> B\n  B --> C\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('graph TB')
    })
  })

  describe('Output structure', () => {
    it('produces valid div wrapper', () => {
      const input = '```mermaid\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toMatch(/<div class="mermaid">[^<]/)
    })

    it('includes content inside div', () => {
      const input = '```mermaid\nsequenceDiagram\n```'
      const result = md.render(input)

      const match = result.match(/<div class="mermaid">([^<]*)<\/div>/)
      expect(match).not.toBeNull()
      expect(match?.[1]).toContain('sequenceDiagram')
    })

    it('preserves newlines in content', () => {
      const input = '```mermaid\nline1\nline2\nline3\n```'
      const result = md.render(input)

      expect(result).toContain('line1')
      expect(result).toContain('line2')
      expect(result).toContain('line3')
    })

    it('renders newline after closing div', () => {
      const input = '```mermaid\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toContain('</div>\n')
    })
  })

  describe('Multiple mermaid blocks in document', () => {
    it('handles multiple mermaid diagrams', () => {
      const input = `\`\`\`mermaid
graph LR
  A --> B
\`\`\`

\`\`\`mermaid
sequenceDiagram
  A->>B: msg
\`\`\``
      const result = md.render(input)

      const mermaidMatches = result.match(/class="mermaid"/g)
      expect(mermaidMatches).toHaveLength(2)
    })

    it('handles mermaid and non-mermaid blocks mixed', () => {
      const input = `\`\`\`mermaid
graph LR
  A --> B
\`\`\`

\`\`\`javascript
const x = 42;
\`\`\`

\`\`\`mermaid
sequenceDiagram
  A->>B: msg
\`\`\``
      const result = md.render(input)

      const mermaidMatches = result.match(/class="mermaid"/g)
      expect(mermaidMatches).toHaveLength(2)
      expect(result).toContain('javascript')
      expect(result).toContain('42')
    })

    it('preserves document structure with multiple blocks', () => {
      const input = `Text before

\`\`\`mermaid
graph LR
  A --> B
\`\`\`

Text between

\`\`\`mermaid
sequenceDiagram
  X->>Y: message
\`\`\`

Text after`
      const result = md.render(input)

      expect(result).toContain('Text before')
      expect(result).toContain('Text between')
      expect(result).toContain('Text after')
      expect(result.match(/class="mermaid"/g)).toHaveLength(2)
    })
  })

  describe('Edge cases', () => {
    it('handles empty mermaid block', () => {
      const input = '```mermaid\n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toContain('</div>')
    })

    it('handles mermaid block with only whitespace', () => {
      const input = '```mermaid\n   \n```'
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
    })

    it('handles very long diagram', () => {
      const longDiagram = 'graph LR\n' + 'A --> B\n'.repeat(100)
      const input = `\`\`\`mermaid\n${longDiagram}\`\`\``
      const result = md.render(input)

      expect(result).toContain('class="mermaid"')
      expect(result).toMatch(/A --> B/g)
    })
  })

  describe('Interaction with other markdown features', () => {
    it('works with adjacent paragraphs', () => {
      const input = 'Paragraph 1\n\n```mermaid\ngraph LR\n  A --> B\n```\n\nParagraph 2'
      const result = md.render(input)

      expect(result).toContain('Paragraph 1')
      expect(result).toContain('class="mermaid"')
      expect(result).toContain('Paragraph 2')
    })

    it('works in lists', () => {
      const input = `- Item 1
- Item 2
\`\`\`mermaid
graph LR
  A --> B
\`\`\`
- Item 3`
      const result = md.render(input)

      expect(result).toContain('Item 1')
      expect(result).toContain('class="mermaid"')
      expect(result).toContain('Item 3')
    })

    it('works in blockquotes', () => {
      const input = `> Quote with diagram:
>
> \`\`\`mermaid
> graph LR
>   A --> B
> \`\`\`
>
> End quote`
      const result = md.render(input)

      expect(result).toContain('blockquote')
      expect(result).toContain('class="mermaid"')
    })
  })
})
