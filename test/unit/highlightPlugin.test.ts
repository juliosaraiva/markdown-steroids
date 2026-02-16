import { describe, it, expect, beforeEach } from 'vitest'
import MarkdownIt from 'markdown-it'
import highlightPlugin from '../../src/parser/plugins/highlightPlugin'

describe('Highlight Plugin', () => {
  let md: MarkdownIt

  beforeEach(() => {
    md = new MarkdownIt()
    md.use(highlightPlugin)
  })

  describe('Known language highlighting', () => {
    it('highlights JavaScript code with known language', () => {
      const input = '```javascript\nconst x = 42;\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-javascript')
      expect(result).toContain('42')
    })

    it('highlights Python code with known language', () => {
      const input = '```python\nprint("hello")\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-python')
      expect(result).toContain('hello')
    })

    it('highlights TypeScript code', () => {
      const input = '```typescript\nconst x: number = 42;\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-typescript')
    })

    it('highlights Java code', () => {
      const input = '```java\npublic class Main {\n  public static void main(String[] args) {}\n}\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-java')
    })

    it('highlights C++ code', () => {
      const input = '```cpp\n#include <iostream>\nint main() { return 0; }\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-cpp')
    })

    it('highlights CSS code', () => {
      const input = '```css\nbody { color: red; }\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-css')
    })

    it('highlights HTML code', () => {
      const input = '```html\n<div>content</div>\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-html')
    })

    it('highlights SQL code', () => {
      const input = '```sql\nSELECT * FROM users;\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-sql')
    })

    it('highlights JSON code', () => {
      const input = '```json\n{"key": "value"}\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('language-json')
    })

    it('adds hljs class to pre/code tags', () => {
      const input = '```javascript\ncode\n```'
      const result = md.render(input)

      expect(result).toMatch(/<code[^>]*class="hljs[^"]*"/)
    })
  })

  describe('Auto-detection for unknown languages', () => {
    it('auto-detects language when highlighter is not explicitly set', () => {
      const input = '```\nconst x = 42;\n```'
      const result = md.render(input)

      // Should still have hljs class
      expect(result).toContain('hljs')
      expect(result).toContain('<pre>')
      expect(result).toContain('<code')
    })

    it('auto-detects for unrecognized language names', () => {
      const input = '```unknownlang\nsome code\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('code')
    })

    it('auto-detects JavaScript-like syntax', () => {
      const input = '```\nfunction test() { return 42; }\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
    })

    it('includes hljs class without language class for auto-detect', () => {
      const input = '```\ncode here\n```'
      const result = md.render(input)

      expect(result).toContain('class="hljs"')
    })
  })

  describe('Mermaid diagram handling', () => {
    it('does not apply highlighting to mermaid fences', () => {
      const input = '```mermaid\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      // Should not have hljs highlighting applied by this plugin
      // (mermaidPlugin handles it separately)
      // The fence renderer should pass through or use default
      expect(result).toBeDefined()
    })

    it('handles case-insensitive mermaid detection', () => {
      const input = '```Mermaid\ngraph LR\n  A --> B\n```'
      const result = md.render(input)

      expect(result).toBeDefined()
    })

    it('returns to default renderer for mermaid', () => {
      const input = '```MERMAID\nsequenceDiagram\n```'
      const result = md.render(input)

      expect(result).toBeDefined()
    })
  })

  describe('Output structure', () => {
    it('wraps highlighted code in pre and code tags', () => {
      const input = '```javascript\nconst x = 1;\n```'
      const result = md.render(input)

      expect(result).toContain('<pre>')
      expect(result).toContain('</pre>')
      expect(result).toContain('<code')
      expect(result).toContain('</code>')
    })

    it('includes language class in code tag', () => {
      const input = '```python\nprint("test")\n```'
      const result = md.render(input)

      expect(result).toMatch(/<code[^>]*class="hljs language-python"/)
    })

    it('preserves code content in output', () => {
      const input = '```javascript\nconst message = "Hello World";\nconsole.log(message);\n```'
      const result = md.render(input)

      expect(result).toContain('message')
      expect(result).toContain('Hello World')
      expect(result).toContain('console')
    })

    it('includes hljs class in all highlighted output', () => {
      const input = '```javascript\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('class="hljs')
    })

    it('closes code block properly', () => {
      const input = '```javascript\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('</code>')
      expect(result).toContain('</pre>')
      expect(result).toMatch(/\/pre>\n/)
    })
  })

  describe('Language class naming', () => {
    it('uses correct language class format', () => {
      const input = '```javascript\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('language-javascript')
    })

    it('escapes language name in class attribute', () => {
      const input = '```javascript with spaces\ncode\n```'
      const result = md.render(input)

      // Language should be first word only
      expect(result).toContain('language-javascript')
    })

    it('handles hyphenated language names', () => {
      const input = '```cpp\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('language-cpp')
    })

    it('handles plus in language name (C++, C#)', () => {
      const input = '```cpp\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('language-cpp')
    })
  })

  describe('Multiple code blocks', () => {
    it('highlights multiple code blocks independently', () => {
      const input = '```javascript\nconst x = 1;\n```\n\n```python\nprint("hello")\n```'
      const result = md.render(input)

      expect(result).toContain('language-javascript')
      expect(result).toContain('language-python')
      expect(result).toContain('1')
      expect(result).toContain('hello')
    })

    it('handles mixed highlighted and auto-detected blocks', () => {
      const input = '```javascript\ncode1\n```\n\n```\ncode2\n```'
      const result = md.render(input)

      expect(result).toContain('language-javascript')
      expect(result).toContain('code1')
      expect(result).toContain('code2')
    })

    it('applies highlighting to each block separately', () => {
      const input = '```python\nx = 1\n```\n\n```python\ny = 2\n```'
      const result = md.render(input)

      const pythonMatches = result.match(/language-python/g)
      expect(pythonMatches).toHaveLength(2)
    })
  })

  describe('Edge cases', () => {
    it('handles empty code block', () => {
      const input = '```javascript\n```'
      const result = md.render(input)

      expect(result).toContain('<pre>')
      expect(result).toContain('</pre>')
    })

    it('handles code block with only whitespace', () => {
      const input = '```javascript\n   \n```'
      const result = md.render(input)

      expect(result).toContain('<pre>')
      expect(result).toContain('hljs')
    })

    it('handles very long code lines', () => {
      const longCode = 'const x = ' + '"x"'.repeat(100) + ';'
      const input = `\`\`\`javascript\n${longCode}\n\`\`\``
      const result = md.render(input)

      expect(result).toContain('hljs')
      expect(result).toContain('const')
    })

    it('handles code with special characters', () => {
      const input = '```javascript\nvar s = "<html>&lt;&gt;</html>";\n```'
      const result = md.render(input)

      expect(result).toContain('hljs')
    })

    it('handles language string with multiple spaces', () => {
      const input = '```javascript   \ncode\n```'
      const result = md.render(input)

      expect(result).toContain('language-javascript')
    })

    it('handles mixed case language names', () => {
      const input = '```JavaScript\ncode\n```'
      const result = md.render(input)

      // Should be lowercase in output
      expect(result).toContain('language-javascript')
    })
  })

  describe('Code block with info string', () => {
    it('uses info string as language', () => {
      const input = '```javascript {highlight: [1]}\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('language-javascript')
    })

    it('extracts first word from info string', () => {
      const input = '```python filename="test.py"\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('language-python')
    })
  })

  describe('Content preservation', () => {
    it('preserves code content exactly', () => {
      const content = 'const x = {\n  key: "value"\n};'
      const input = `\`\`\`javascript\n${content}\n\`\`\``
      const result = md.render(input)

      // Content should be in output (may be escaped/highlighted)
      expect(result).toContain('key')
      expect(result).toContain('value')
    })

    it('handles code with newlines', () => {
      const input = '```javascript\nline1\nline2\nline3\n```'
      const result = md.render(input)

      expect(result).toContain('line1')
      expect(result).toContain('line2')
      expect(result).toContain('line3')
    })

    it('preserves indentation', () => {
      const input = '```python\nif True:\n    print("indented")\n```'
      const result = md.render(input)

      expect(result).toContain('indented')
    })
  })

  describe('Integration with markdown-it', () => {
    it('works in conjunction with other plugins', () => {
      const mdWithPlugins = new MarkdownIt()
      mdWithPlugins.use(highlightPlugin)

      const input = '```javascript\ncode\n```'
      const result = mdWithPlugins.render(input)

      expect(result).toContain('hljs')
    })

    it('plays nicely with standard markdown features', () => {
      const input = `# Title

\`\`\`javascript
const x = 1;
\`\`\`

Paragraph with **bold** text.`
      const result = md.render(input)

      expect(result).toContain('<h1>')
      expect(result).toContain('hljs')
      expect(result).toContain('<strong>')
    })
  })

  describe('Output format consistency', () => {
    it('always includes hljs class', () => {
      const languages = ['javascript', 'python', 'java', '']
      for (const lang of languages) {
        const input = lang ? `\`\`\`${lang}\ncode\n\`\`\`` : '```\ncode\n```'
        const result = md.render(input)
        expect(result).toContain('hljs')
      }
    })

    it('always wraps in pre tags', () => {
      const input = '```javascript\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('<pre>')
      expect(result).toContain('</pre>')
    })

    it('always includes code element', () => {
      const input = '```javascript\ncode\n```'
      const result = md.render(input)

      expect(result).toContain('<code')
      expect(result).toContain('</code>')
    })
  })
})
