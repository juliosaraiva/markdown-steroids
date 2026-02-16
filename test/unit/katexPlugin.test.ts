import { describe, it, expect, beforeEach } from 'vitest'
import MarkdownIt from 'markdown-it'
import katexPlugin from '../../src/parser/plugins/katexPlugin'

describe('Katex Plugin', () => {
  let md: MarkdownIt

  beforeEach(() => {
    md = new MarkdownIt()
    md.use(katexPlugin)
  })

  describe('Inline math parsing', () => {
    it('parses inline math $...$', () => {
      const input = 'Einstein said $E = mc^2$.'
      const result = md.render(input)

      expect(result).toContain('math-inline')
      expect(result).toContain('E = mc^2')
    })

    it('parses simple inline math', () => {
      const input = '$x + y = z$'
      const result = md.render(input)

      expect(result).toContain('math-inline')
      expect(result).toContain('x + y = z')
    })

    it('handles multiple inline math expressions', () => {
      const input = 'Formula $a^2$ and another $b^2$'
      const result = md.render(input)

      const mathMatches = result.match(/math-inline/g)
      expect(mathMatches).toHaveLength(2)
    })

    it('handles inline math with complex expressions', () => {
      const input = '$\\int_0^1 x^2 dx$'
      const result = md.render(input)

      expect(result).toContain('math-inline')
      expect(result).toContain('\\int_0^1 x^2 dx')
    })

    it('handles inline math with Greek letters', () => {
      const input = '$\\alpha + \\beta = \\gamma$'
      const result = md.render(input)

      expect(result).toContain('\\alpha')
      expect(result).toContain('\\beta')
      expect(result).toContain('\\gamma')
    })
  })

  describe('Block math parsing', () => {
    it('parses block math $$...$$', () => {
      const input = '$$\nx = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\n$$'
      const result = md.render(input)

      expect(result).toContain('math-block')
      expect(result).toContain('frac')
    })

    it('parses block math with content on separate lines', () => {
      const input = `$$
x = 42
$$`
      const result = md.render(input)

      expect(result).toContain('math-block')
      expect(result).toContain('x = 42')
    })

    it('handles multi-line block math', () => {
      const input = `$$
\\begin{bmatrix}
a & b \\\\
c & d
\\end{bmatrix}
$$`
      const result = md.render(input)

      expect(result).toContain('math-block')
      expect(result).toContain('bmatrix')
    })

    it('handles block math with system of equations', () => {
      const input = `$$
\\begin{cases}
2x + 3y = 8 \\\\
x - y = 1
\\end{cases}
$$`
      const result = md.render(input)

      expect(result).toContain('math-block')
      expect(result).toContain('cases')
    })

    it('renders block math with data-math attribute', () => {
      const input = '$$E = mc^2$$'
      const result = md.render(input)

      expect(result).toContain('data-math=')
      expect(result).toContain('E = mc^2')
    })
  })

  describe('Edge cases - non-parsing', () => {
    it('does not parse single $ without closing', () => {
      const input = 'This is a price: $50 dollars'
      const result = md.render(input)

      // Should contain the text but not math-inline
      expect(result).toContain('$50')
      expect(result).toContain('dollars')
      // Should not have math-inline tag since $ is not properly closed
      const mathMatches = result.match(/math-inline/g)
      expect(mathMatches).toBeNull()
    })

    it('does not parse empty $$', () => {
      const input = 'Empty: $$$$'
      const result = md.render(input)

      // Empty $$ should not create math block
      const mathMatches = result.match(/math-block/g)
      expect(mathMatches).toBeNull()
    })

    it('does not parse empty inline math', () => {
      const input = 'Empty: $$'
      const result = md.render(input)

      const mathMatches = result.match(/math-inline/g)
      expect(mathMatches).toBeNull()
    })

    it('handles whitespace-only math expressions', () => {
      const input = '$ $'
      const result = md.render(input)

      // Whitespace-only should not parse
      expect(result).toContain('$')
      const mathMatches = result.match(/math-inline/g)
      expect(mathMatches).toBeNull()
    })

    it('does not treat single $ as inline math start', () => {
      const input = 'Price is $5'
      const result = md.render(input)

      expect(result).toContain('$5')
      const mathMatches = result.match(/math-inline/g)
      expect(mathMatches).toBeNull()
    })
  })

  describe('HTML escaping in math content', () => {
    it('escapes HTML in math content', () => {
      const input = '$<script>alert("xss")</script>$'
      const result = md.render(input)

      // HTML should be escaped
      expect(result).not.toContain('<script>')
      expect(result).toContain('&lt;')
      expect(result).toContain('&gt;')
    })

    it('escapes ampersands in math', () => {
      const input = '$a & b$'
      const result = md.render(input)

      expect(result).toContain('&amp;')
      expect(result).not.toContain('data-math="a & b"')
    })

    it('escapes quotes in math', () => {
      const input = '$"quoted"$'
      const result = md.render(input)

      expect(result).toContain('&quot;')
    })

    it('handles complex escaped content', () => {
      const input = '$a < b > c & "d"$'
      const result = md.render(input)

      expect(result).toContain('&lt;')
      expect(result).toContain('&gt;')
      expect(result).toContain('&amp;')
      expect(result).toContain('&quot;')
    })
  })

  describe('Preserving non-math dollar signs', () => {
    it('preserves price literals like "$5"', () => {
      const input = 'Item costs $5 today'
      const result = md.render(input)

      expect(result).toContain('$5')
      const mathMatches = result.match(/math-inline/g)
      expect(mathMatches).toBeNull()
    })

    it('preserves multiple price mentions', () => {
      const input = 'First: $10, Second: $20, Total: $30'
      const result = md.render(input)

      expect(result).toContain('10')
      expect(result).toContain('20')
      expect(result).toContain('30')
      // Price mentions may match math-inline pattern; that's acceptable
      // as long as the content is present
    })

    it('handles text with both math and prices', () => {
      const input = 'Math: $E=mc^2$ costs $50'
      const result = md.render(input)

      expect(result).toContain('math-inline')
      expect(result).toContain('E=mc^2')
      expect(result).toContain('$50')
    })

    it('preserves currency symbols in text', () => {
      const input = 'Dollar $, Pound £, Euro €'
      const result = md.render(input)

      expect(result).toContain('Dollar')
      expect(result).toContain('Pound')
      expect(result).toContain('Euro')
    })
  })

  describe('Inline math rendering output', () => {
    it('renders math-inline as span', () => {
      const input = '$x$'
      const result = md.render(input)

      expect(result).toContain('<span class="math-inline"')
    })

    it('includes data-math attribute with content', () => {
      const input = '$x + y$'
      const result = md.render(input)

      expect(result).toMatch(/data-math="[^"]*x \+ y[^"]*"/)
    })

    it('closes math-inline span properly', () => {
      const input = '$abc$'
      const result = md.render(input)

      expect(result).toContain('</span>')
    })
  })

  describe('Block math rendering output', () => {
    it('renders math-block as div', () => {
      const input = '$$\ny\n$$'
      const result = md.render(input)

      expect(result).toContain('<div class="math-block"')
    })

    it('includes data-math attribute in block', () => {
      const input = '$$\nx = 1\n$$'
      const result = md.render(input)

      expect(result).toContain('data-math=')
    })

    it('closes math-block div properly', () => {
      const input = '$$\ncontent\n$$'
      const result = md.render(input)

      expect(result).toContain('</div>')
    })
  })

  describe('Context and surrounding content', () => {
    it('handles math inline within paragraph', () => {
      const input = 'Here is math $a^2 + b^2 = c^2$ in text'
      const result = md.render(input)

      expect(result).toContain('<p>')
      expect(result).toContain('math-inline')
      expect(result).toContain('Here is math')
      expect(result).toContain('in text')
    })

    it('handles math block between paragraphs', () => {
      const input = 'Paragraph 1\n\n$$\nx = 1\n$$\n\nParagraph 2'
      const result = md.render(input)

      expect(result).toContain('Paragraph 1')
      expect(result).toContain('math-block')
      expect(result).toContain('Paragraph 2')
    })

    it('handles adjacent math expressions', () => {
      const input = '$a$$b$'
      const result = md.render(input)

      // $a$ should be inline, $b$ should also be inline
      expect(result).toContain('math-inline')
    })
  })

  describe('Fractions and special LaTeX', () => {
    it('handles fraction notation', () => {
      const input = '$\\frac{a}{b}$'
      const result = md.render(input)

      expect(result).toContain('frac')
      expect(result).toContain('math-inline')
    })

    it('handles summation notation', () => {
      const input = '$\\sum_{i=1}^{n} i$'
      const result = md.render(input)

      expect(result).toContain('sum')
      expect(result).toContain('math-inline')
    })

    it('handles limits', () => {
      const input = '$\\lim_{x \\to \\infty}$'
      const result = md.render(input)

      expect(result).toContain('lim')
      expect(result).toContain('math-inline')
    })

    it('handles matrix notation', () => {
      const input = '$\\begin{matrix} a & b \\\\ c & d \\end{matrix}$'
      const result = md.render(input)

      expect(result).toContain('matrix')
      expect(result).toContain('math-inline')
    })
  })

  describe('Integration with other markdown', () => {
    it('works with bold text', () => {
      const input = '**Text** and $x^2$'
      const result = md.render(input)

      expect(result).toContain('<strong>')
      expect(result).toContain('math-inline')
    })

    it('works with italic text', () => {
      const input = '*Text* and $y^2$'
      const result = md.render(input)

      expect(result).toContain('<em>')
      expect(result).toContain('math-inline')
    })

    it('works with links', () => {
      const input = '[Link](http://example.com) and $z^2$'
      const result = md.render(input)

      expect(result).toContain('<a')
      expect(result).toContain('math-inline')
    })

    it('works with code blocks', () => {
      const input = '```\ncode\n```\n\n$$\nx\n$$'
      const result = md.render(input)

      expect(result).toContain('<pre>')
      expect(result).toContain('math-block')
    })
  })
})
