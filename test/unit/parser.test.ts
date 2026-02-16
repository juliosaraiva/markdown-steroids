import { describe, it, expect, beforeEach } from 'vitest'
import { MarkdownParser, type Heading } from '../../src/parser/MarkdownParser'

describe('MarkdownParser', () => {
  let parser: MarkdownParser

  beforeEach(() => {
    parser = new MarkdownParser()
  })

  describe('Basic markdown parsing', () => {
    it('parses basic markdown content', () => {
      const content = '# Heading\n\nParagraph text'
      const result = parser.parse(content, 'test.md')

      expect(result.html).toBeDefined()
      expect(result.html).toContain('<h1')
      expect(result.html).toContain('Heading')
      expect(result.html).toContain('<p')
      expect(result.html).toContain('Paragraph text')
    })

    it('parses headings with correct levels', () => {
      const content = '# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6'
      const result = parser.parse(content, 'test.md')

      expect(result.headings).toHaveLength(6)
      expect(result.headings[0]).toEqual({
        level: 1,
        text: 'H1',
        line: 0,
      })
      expect(result.headings[1]).toEqual({
        level: 2,
        text: 'H2',
        line: 1,
      })
      expect(result.headings[5]).toEqual({
        level: 6,
        text: 'H6',
        line: 5,
      })
    })

    it('extracts headings with text content', () => {
      const content = '# Main Title\n## Subsection\n### Deep Section'
      const result = parser.parse(content, 'test.md')

      expect(result.headings).toHaveLength(3)
      expect(result.headings[0].text).toBe('Main Title')
      expect(result.headings[1].text).toBe('Subsection')
      expect(result.headings[2].text).toBe('Deep Section')
    })

    it('parses unordered lists', () => {
      const content = '- Item 1\n- Item 2\n- Item 3'
      const result = parser.parse(content, 'test.md')

      expect(result.html).toContain('<ul')
      expect(result.html).toContain('<li')
      expect(result.html).toContain('Item 1')
      expect(result.html).toContain('Item 2')
      expect(result.html).toContain('Item 3')
    })

    it('parses ordered lists', () => {
      const content = '1. First\n2. Second\n3. Third'
      const result = parser.parse(content, 'test.md')

      expect(result.html).toContain('<ol')
      expect(result.html).toContain('<li')
      expect(result.html).toContain('First')
      expect(result.html).toContain('Second')
      expect(result.html).toContain('Third')
    })
  })

  describe('HTML generation with source mapping', () => {
    it('generates HTML with data-line attributes', () => {
      const content = '# Heading\n\nParagraph'
      const result = parser.parse(content, 'test.md')

      expect(result.html).toMatch(/data-line="\d+"/)
      expect(result.html).toMatch(/data-line-end="\d+"/)
      expect(result.html).toMatch(/id="el-\d+"/)
    })

    it('builds source map from parsed HTML', () => {
      const content = '# Title\n\nContent'
      const result = parser.parse(content, 'test.md')

      expect(result.sourceMap.size).toBeGreaterThan(0)

      for (const [elementId, location] of result.sourceMap) {
        expect(elementId).toMatch(/^el-\d+$/)
        expect(typeof location.line).toBe('number')
        expect(typeof location.endLine).toBe('number')
        expect(location.line >= 0).toBe(true)
      }
    })

    it('creates unique element IDs in source map', () => {
      const content = '# H1\n\n## H2\n\n### H3'
      const result = parser.parse(content, 'test.md')

      const ids = Array.from(result.sourceMap.keys())
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })
  })

  describe('Empty and edge cases', () => {
    it('handles empty content', () => {
      const result = parser.parse('', 'test.md')

      expect(result.html).toBeDefined()
      expect(result.headings).toEqual([])
      expect(result.sourceMap).toBeDefined()
      expect(result.sourceMap.size).toBeGreaterThanOrEqual(0)
    })

    it('handles content with only whitespace', () => {
      const result = parser.parse('   \n\n   \n', 'test.md')

      expect(result.html).toBeDefined()
      expect(result.headings).toEqual([])
    })

    it('handles content with no headings', () => {
      const content = 'Just a paragraph.\n\nAnother paragraph.'
      const result = parser.parse(content, 'test.md')

      expect(result.headings).toEqual([])
      expect(result.html).toBeDefined()
    })
  })

  describe('Caching', () => {
    it('returns cached results on second call with same content', () => {
      const content = '# Test\n\nContent'
      const filePath = 'test.md'

      const result1 = parser.parse(content, filePath)
      const result2 = parser.parse(content, filePath)

      expect(result1).toBe(result2)
      expect(result1.html).toBe(result2.html)
      expect(result1.headings).toBe(result2.headings)
      expect(result1.sourceMap).toBe(result2.sourceMap)
    })

    it('returns fresh results when content changes', () => {
      const filePath = 'test.md'
      const content1 = '# First Heading'
      const content2 = '# Different Heading'

      const result1 = parser.parse(content1, filePath)
      const result2 = parser.parse(content2, filePath)

      expect(result1).not.toBe(result2)
      expect(result1.headings[0].text).toBe('First Heading')
      expect(result2.headings[0].text).toBe('Different Heading')
    })

    it('maintains separate cache entries for different files', () => {
      const content = '# Heading'
      const result1 = parser.parse(content, 'file1.md')
      const result2 = parser.parse(content, 'file2.md')

      // Same content but different files should have separate cache entries
      expect(result1).not.toBe(result2)
    })

    it('clears cache when clearCache is called', () => {
      const content = '# Heading'
      const filePath = 'test.md'

      const result1 = parser.parse(content, filePath)
      parser.clearCache()
      const result2 = parser.parse(content, filePath)

      expect(result1).not.toBe(result2)
      // But content should be the same
      expect(result1.html).toBe(result2.html)
    })
  })

  describe('Complex markdown', () => {
    it('handles mixed content', () => {
      const content = `# Main
## Section 1
Some text with **bold** and *italic*.

- List item 1
- List item 2

## Section 2
Another paragraph.

### Subsection
Final content.`

      const result = parser.parse(content, 'test.md')

      expect(result.headings).toHaveLength(4)
      expect(result.headings[0].level).toBe(1)
      expect(result.headings[1].level).toBe(2)
      expect(result.headings[2].level).toBe(2)
      expect(result.headings[3].level).toBe(3)
    })

    it('handles inline formatting', () => {
      const content = '**bold**, *italic*, ***bold italic***, `code`'
      const result = parser.parse(content, 'test.md')

      expect(result.html).toContain('<strong>')
      expect(result.html).toContain('<em>')
      expect(result.html).toContain('<code>')
    })

    it('handles links', () => {
      const content = '[Link text](https://example.com)'
      const result = parser.parse(content, 'test.md')

      expect(result.html).toContain('<a')
      expect(result.html).toContain('href')
      expect(result.html).toContain('example.com')
    })

    it('handles code blocks', () => {
      const content = '```javascript\nconst x = 42;\n```'
      const result = parser.parse(content, 'test.md')

      expect(result.html).toContain('<pre>')
      expect(result.html).toContain('<code')
      expect(result.html).toContain('42')
      expect(result.html).toContain('hljs')
    })
  })

  describe('Heading extraction edge cases', () => {
    it('extracts heading text with formatting', () => {
      const content = '# Heading with **bold** and *italic*'
      const result = parser.parse(content, 'test.md')

      expect(result.headings).toHaveLength(1)
      // The text content should preserve the markdown
      expect(result.headings[0].text).toContain('bold')
    })

    it('handles headings at different line positions', () => {
      const content = '# H1 at line 0\n\n\n## H2 at line 3\n\n\n### H3 at line 6'
      const result = parser.parse(content, 'test.md')

      expect(result.headings).toHaveLength(3)
      expect(result.headings[0].line).toBe(0)
      expect(result.headings[1].line).toBe(3)
      expect(result.headings[2].line).toBe(6)
    })
  })
})
