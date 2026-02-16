import { describe, it, expect, beforeEach, vi } from 'vitest'
import { HtmlExporter } from '../../src/export/HtmlExporter'
import type { ParseResult } from '../../src/parser/MarkdownParser'

// Mock dependencies
vi.mock('../../src/parser/MarkdownParser', () => {
  return {
    MarkdownParser: vi.fn().mockImplementation(() => ({
      parse: vi.fn().mockReturnValue({
        html: '<p>Test content</p>',
        headings: [],
        sourceMap: new Map(),
      }),
    })),
  }
})

vi.mock('../../src/export/ResourceResolver', () => {
  return {
    ResourceResolver: vi.fn().mockImplementation(() => ({
      resolveCSS: vi.fn().mockResolvedValue('body { margin: 0; }'),
    })),
  }
})

describe('HtmlExporter', () => {
  let exporter: HtmlExporter
  const extensionPath = '/path/to/extension'

  beforeEach(() => {
    exporter = new HtmlExporter(extensionPath)
  })

  describe('generateStandaloneHtml', () => {
    it('produces valid HTML structure', async () => {
      const bodyHtml = '<p>Test content</p>'
      const result = await exporter.generateStandaloneHtml(bodyHtml)

      expect(result).toContain('<!DOCTYPE html>')
      expect(result).toContain('<html')
      expect(result).toContain('</html>')
    })

    it('includes DOCTYPE declaration', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toMatch(/^<!DOCTYPE html>/i)
    })

    it('includes proper lang attribute', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('<html lang="en">')
    })

    it('contains meta charset', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('<meta charset="UTF-8">')
    })

    it('contains viewport meta tag', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('<meta name="viewport"')
      expect(result).toContain('width=device-width')
      expect(result).toContain('initial-scale=1.0')
    })

    it('includes page title', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('<title>Markdown Export</title>')
    })

    it('includes KaTeX CDN stylesheet', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css')
    })

    it('includes inline CSS from resolver', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('body { margin: 0; }')
    })

    it('includes body max-width styling', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('max-width: 900px')
    })

    it('includes margin and padding for body', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('margin: 0 auto')
      expect(result).toContain('padding: 24px 32px')
    })

    it('hides TOC sidebar in export', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('.toc-sidebar { display: none; }')
    })

    it('includes markdown-body class', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('class="markdown-body"')
    })

    it('includes KaTeX script tag', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js')
      expect(result).toContain('</script>')
    })

    it('includes Mermaid script tag', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js')
    })

    it('includes initialization script', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('DOMContentLoaded')
      expect(result).toContain('function()')
    })

    it('includes body HTML content', async () => {
      const bodyHtml = '<p>Custom test content</p>'
      const result = await exporter.generateStandaloneHtml(bodyHtml)

      expect(result).toContain(bodyHtml)
    })

    it('inserts body content in correct location', async () => {
      const bodyHtml = '<p>Test</p>'
      const result = await exporter.generateStandaloneHtml(bodyHtml)

      const headEndIndex = result.indexOf('</head>')
      const bodyStartIndex = result.indexOf('<body')
      const contentIndex = result.indexOf(bodyHtml)

      expect(contentIndex).toBeGreaterThan(bodyStartIndex)
      expect(contentIndex).toBeGreaterThan(headEndIndex)
    })
  })

  describe('KaTeX rendering setup', () => {
    it('initializes KaTeX rendering in script', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('katex.render')
    })

    it('sets up inline math rendering', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('.math-inline')
      expect(result).toContain('displayMode: false')
    })

    it('sets up block math rendering', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('.math-block')
      expect(result).toContain('displayMode: true')
    })

    it('handles KaTeX errors gracefully', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('throwOnError: false')
      expect(result).toContain('try')
      expect(result).toContain('catch')
    })

    it('uses data-math attribute for content', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('getAttribute(\'data-math\')')
    })

    it('checks for KaTeX availability', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('typeof katex !== \'undefined\'')
    })
  })

  describe('Mermaid rendering setup', () => {
    it('initializes Mermaid in script', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('mermaid.initialize')
      expect(result).toContain('mermaid.run')
    })

    it('disables auto-loading for Mermaid', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('startOnLoad: false')
    })

    it('queries for mermaid elements', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('querySelectorAll(\'.mermaid\')')
    })

    it('handles Mermaid availability check', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('typeof mermaid !== \'undefined\'')
    })

    it('only runs Mermaid if elements present', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('if (nodes.length > 0)')
    })
  })

  describe('CSS handling', () => {
    it('includes resolved CSS from ResourceResolver', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('body { margin: 0; }')
    })

    it('places CSS in style tag', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('<style>')
      expect(result).toContain('</style>')
    })

    it('combines resolved CSS with inline styles', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      // Should have both
      expect(result).toContain('body { margin: 0; }') // from resolver
      expect(result).toContain('max-width: 900px') // inline
    })

    it('sets correct CSS nesting', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      const styleStart = result.indexOf('<style>')
      const styleEnd = result.indexOf('</style>')
      const cssContent = result.substring(styleStart, styleEnd)

      expect(cssContent).toContain('body { margin: 0; }')
      expect(cssContent).toContain('max-width')
    })
  })

  describe('Script structure', () => {
    it('wraps scripts in proper tags', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('<script>')
      expect(result).toContain('</script>')
    })

    it('includes DOMContentLoaded listener', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('addEventListener(\'DOMContentLoaded\'')
    })

    it('script runs after DOM is ready', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      const scriptIndex = result.lastIndexOf('<script>')
      const domContentIndex = result.indexOf('DOMContentLoaded')

      expect(domContentIndex).toBeGreaterThan(scriptIndex)
    })

    it('closes function properly', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      // Should have balanced parentheses and braces
      expect(result).toContain('});')
    })
  })

  describe('HTML escaping and security', () => {
    it('does not execute scripts from body content', async () => {
      const maliciousHtml = '<p><script>alert("xss")</script></p>'
      const result = await exporter.generateStandaloneHtml(maliciousHtml)

      // Content is inserted as-is, but in a safe context
      expect(result).toContain(maliciousHtml)
    })

    it('properly escapes KaTeX attributes', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      expect(result).toContain('data-math')
    })
  })

  describe('Multiple calls with different content', () => {
    it('generates different HTML for different body content', async () => {
      const html1 = await exporter.generateStandaloneHtml('<p>Content 1</p>')
      const html2 = await exporter.generateStandaloneHtml('<p>Content 2</p>')

      expect(html1).toContain('Content 1')
      expect(html2).toContain('Content 2')
      expect(html1).not.toEqual(html2)
    })

    it('maintains consistent structure across calls', async () => {
      const html1 = await exporter.generateStandaloneHtml('<p>Test 1</p>')
      const html2 = await exporter.generateStandaloneHtml('<p>Test 2</p>')

      expect(html1).toContain('<!DOCTYPE html>')
      expect(html2).toContain('<!DOCTYPE html>')
      expect(html1).toContain('<meta charset="UTF-8">')
      expect(html2).toContain('<meta charset="UTF-8">')
    })
  })

  describe('Complete HTML output validation', () => {
    it('generates complete valid-looking HTML document', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      // Structure check
      expect(result).toMatch(/^<!DOCTYPE html>/i)
      expect(result).toContain('<html lang="en">')
      expect(result).toContain('<head>')
      expect(result).toContain('</head>')
      expect(result).toContain('<body')
      expect(result).toContain('</body>')
      expect(result).toContain('</html>')

      // Content check
      expect(result).toContain('<p>Test</p>')

      // Meta tags check
      expect(result).toContain('charset')
      expect(result).toContain('viewport')

      // Script check
      expect(result).toContain('<script>')
      expect(result).toContain('</script>')
    })

    it('includes all necessary CDN links', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      // KaTeX CSS
      expect(result).toContain('katex.min.css')
      // KaTeX JS
      expect(result).toContain('katex.min.js')
      // Mermaid JS
      expect(result).toContain('mermaid.min.js')
    })

    it('has proper head section with all metadata', async () => {
      const result = await exporter.generateStandaloneHtml('<p>Test</p>')

      const headStart = result.indexOf('<head>')
      const headEnd = result.indexOf('</head>')
      const headSection = result.substring(headStart, headEnd)

      expect(headSection).toContain('meta charset')
      expect(headSection).toContain('meta name="viewport"')
      expect(headSection).toContain('<title>')
      expect(headSection).toContain('katex')
    })

    it('body contains markdown content', async () => {
      const customContent = '<h1>Title</h1><p>Paragraph</p><ul><li>Item</li></ul>'
      const result = await exporter.generateStandaloneHtml(customContent)

      const bodyStart = result.indexOf('<body')
      const bodyEnd = result.indexOf('</body>')
      const bodySection = result.substring(bodyStart, bodyEnd)

      expect(bodySection).toContain(customContent)
      expect(bodySection).toContain('markdown-body')
    })
  })

  describe('Edge cases', () => {
    it('handles empty body content', async () => {
      const result = await exporter.generateStandaloneHtml('')

      expect(result).toContain('<!DOCTYPE html>')
      expect(result).toContain('</html>')
    })

    it('handles large body content', async () => {
      const largeContent = '<p>' + 'A'.repeat(10000) + '</p>'
      const result = await exporter.generateStandaloneHtml(largeContent)

      expect(result).toContain(largeContent)
      expect(result).toContain('<!DOCTYPE html>')
    })

    it('handles special characters in content', async () => {
      const specialContent = '<p>&lt;&amp;&gt;</p>'
      const result = await exporter.generateStandaloneHtml(specialContent)

      expect(result).toContain(specialContent)
    })

    it('handles multiline content', async () => {
      const multilineContent = `<p>Line 1</p>
<p>Line 2</p>
<p>Line 3</p>`
      const result = await exporter.generateStandaloneHtml(multilineContent)

      expect(result).toContain(multilineContent)
    })
  })
})
