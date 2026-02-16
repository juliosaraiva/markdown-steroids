import { describe, it, expect, beforeEach } from 'vitest'
import { TableOfContents } from '../../src/navigation/TableOfContents'
import type { Heading } from '../../src/parser/MarkdownParser'

describe('TableOfContents', () => {
  let toc: TableOfContents

  beforeEach(() => {
    toc = new TableOfContents()
  })

  describe('Flat TOC generation', () => {
    it('generates flat TOC from same-level headings', () => {
      const headings: Heading[] = [
        { level: 1, text: 'First', line: 0 },
        { level: 1, text: 'Second', line: 5 },
        { level: 1, text: 'Third', line: 10 },
      ]

      const result = toc.generate(headings)

      expect(result).toHaveLength(3)
      expect(result[0].text).toBe('First')
      expect(result[1].text).toBe('Second')
      expect(result[2].text).toBe('Third')
      expect(result[0].children).toHaveLength(0)
      expect(result[1].children).toHaveLength(0)
      expect(result[2].children).toHaveLength(0)
    })

    it('assigns correct levels to items', () => {
      const headings: Heading[] = [
        { level: 1, text: 'H1', line: 0 },
        { level: 1, text: 'Another H1', line: 5 },
      ]

      const result = toc.generate(headings)

      expect(result[0].level).toBe(1)
      expect(result[1].level).toBe(1)
    })
  })

  describe('Nested TOC generation', () => {
    it('generates nested TOC (h1 > h2 > h3)', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Main', line: 0 },
        { level: 2, text: 'Sub1', line: 5 },
        { level: 3, text: 'Deep1', line: 8 },
        { level: 2, text: 'Sub2', line: 15 },
        { level: 3, text: 'Deep2', line: 18 },
      ]

      const result = toc.generate(headings)

      expect(result).toHaveLength(1)
      expect(result[0].text).toBe('Main')
      expect(result[0].children).toHaveLength(2)
      expect(result[0].children[0].text).toBe('Sub1')
      expect(result[0].children[0].children).toHaveLength(1)
      expect(result[0].children[0].children[0].text).toBe('Deep1')
      expect(result[0].children[1].text).toBe('Sub2')
      expect(result[0].children[1].children).toHaveLength(1)
      expect(result[0].children[1].children[0].text).toBe('Deep2')
    })

    it('properly nests multiple levels', () => {
      const headings: Heading[] = [
        { level: 1, text: 'H1', line: 0 },
        { level: 2, text: 'H2-1', line: 5 },
        { level: 3, text: 'H3-1', line: 8 },
        { level: 4, text: 'H4-1', line: 11 },
        { level: 3, text: 'H3-2', line: 15 },
      ]

      const result = toc.generate(headings)

      expect(result[0].text).toBe('H1')
      expect(result[0].children[0].text).toBe('H2-1')
      expect(result[0].children[0].children[0].text).toBe('H3-1')
      expect(result[0].children[0].children[0].children[0].text).toBe('H4-1')
      expect(result[0].children[0].children[1].text).toBe('H3-2')
    })

    it('handles level skips (h1 → h3)', () => {
      const headings: Heading[] = [
        { level: 1, text: 'H1', line: 0 },
        { level: 3, text: 'H3 (skipped H2)', line: 5 },
        { level: 2, text: 'H2 (after H3)', line: 10 },
      ]

      const result = toc.generate(headings)

      expect(result).toHaveLength(1)
      expect(result[0].text).toBe('H1')
      // H3 should be nested under H1 even though H2 is skipped
      expect(result[0].children).toHaveLength(2)
      expect(result[0].children[0].text).toBe('H3 (skipped H2)')
      expect(result[0].children[1].text).toBe('H2 (after H3)')
    })

    it('handles complex nesting patterns', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Ch1', line: 0 },
        { level: 2, text: 'Sec1.1', line: 5 },
        { level: 2, text: 'Sec1.2', line: 10 },
        { level: 3, text: 'Sub1.2.1', line: 12 },
        { level: 1, text: 'Ch2', line: 20 },
        { level: 2, text: 'Sec2.1', line: 22 },
      ]

      const result = toc.generate(headings)

      expect(result).toHaveLength(2)
      expect(result[0].text).toBe('Ch1')
      expect(result[0].children).toHaveLength(2)
      expect(result[0].children[1].children).toHaveLength(1)
      expect(result[1].text).toBe('Ch2')
      expect(result[1].children).toHaveLength(1)
    })
  })

  describe('Duplicate heading handling', () => {
    it('handles duplicate heading text (appends -1, -2 suffix)', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Duplicate', line: 0 },
        { level: 1, text: 'Duplicate', line: 5 },
        { level: 1, text: 'Duplicate', line: 10 },
      ]

      const result = toc.generate(headings)

      expect(result).toHaveLength(3)
      expect(result[0].id).toBe('duplicate')
      expect(result[1].id).toBe('duplicate-1')
      expect(result[2].id).toBe('duplicate-2')
    })

    it('handles duplicates across nesting levels', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Title', line: 0 },
        { level: 2, text: 'Title', line: 5 },
        { level: 3, text: 'Title', line: 10 },
      ]

      const result = toc.generate(headings)

      expect(result[0].id).toBe('title')
      expect(result[0].children[0].id).toBe('title-1')
      expect(result[0].children[0].children[0].id).toBe('title-2')
    })

    it('maintains separate duplicate counts across instances', () => {
      const headings1: Heading[] = [
        { level: 1, text: 'Same', line: 0 },
        { level: 1, text: 'Same', line: 5 },
      ]

      const result1 = toc.generate(headings1)
      expect(result1[0].id).toBe('same')
      expect(result1[1].id).toBe('same-1')

      // New instance should reset counts
      const toc2 = new TableOfContents()
      const result2 = toc2.generate(headings1)
      expect(result2[0].id).toBe('same')
      expect(result2[1].id).toBe('same-1')
    })
  })

  describe('Empty headings array', () => {
    it('handles empty headings array', () => {
      const result = toc.generate([])
      expect(result).toEqual([])
    })
  })

  describe('Slug ID generation', () => {
    it('generates valid slug IDs (lowercase, hyphens, no special chars)', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Normal Title', line: 0 },
        { level: 1, text: 'Title-With-Dashes', line: 5 },
        { level: 1, text: 'Title With Multiple   Spaces', line: 10 },
        { level: 1, text: 'UPPERCASE', line: 15 },
      ]

      const result = toc.generate(headings)

      expect(result[0].id).toBe('normal-title')
      expect(result[1].id).toBe('title-with-dashes')
      expect(result[2].id).toBe('title-with-multiple-spaces')
      expect(result[3].id).toBe('uppercase')
    })

    it('removes special characters from IDs', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Title!@#$%^&*()', line: 0 },
        { level: 1, text: 'Code: x = 42', line: 5 },
        { level: 1, text: 'Question?', line: 10 },
        { level: 1, text: 'Email test@example.com', line: 15 },
      ]

      const result = toc.generate(headings)

      expect(result[0].id).toBe('title')
      expect(result[1].id).toBe('code-x--42')
      expect(result[2].id).toBe('question')
      expect(result[3].id).toBe('email-testexamplecom')
    })

    it('handles IDs with numbers', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Section 1', line: 0 },
        { level: 1, text: 'Section 2', line: 5 },
        { level: 1, text: 'Item 123', line: 10 },
      ]

      const result = toc.generate(headings)

      expect(result[0].id).toBe('section-1')
      expect(result[1].id).toBe('section-2')
      expect(result[2].id).toBe('item-123')
    })

    it('handles unicode and accented characters', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Résumé', line: 0 },
        { level: 1, text: '日本語', line: 5 },
        { level: 1, text: 'Español', line: 10 },
      ]

      const result = toc.generate(headings)

      // Special chars should be removed
      expect(result[0].id).toBeDefined()
      expect(result[1].id).toBeDefined()
      expect(result[2].id).toBeDefined()
    })

    it('handles titles that become empty after slug generation', () => {
      const headings: Heading[] = [
        { level: 1, text: '!@#$%', line: 0 },
        { level: 1, text: 'Valid', line: 5 },
        { level: 1, text: '!@#$%', line: 10 },
      ]

      const result = toc.generate(headings)

      expect(result[0].id).toBe('')
      expect(result[1].id).toBe('valid')
      expect(result[2].id).toBe('-1')
    })
  })

  describe('All properties are set correctly', () => {
    it('sets all TocItem properties', () => {
      const headings: Heading[] = [
        { level: 2, text: 'Section', line: 5 },
      ]

      const result = toc.generate(headings)

      expect(result).toHaveLength(1)
      expect(result[0]).toHaveProperty('level')
      expect(result[0]).toHaveProperty('text')
      expect(result[0]).toHaveProperty('id')
      expect(result[0]).toHaveProperty('children')

      expect(result[0].level).toBe(2)
      expect(result[0].text).toBe('Section')
      expect(result[0].id).toBe('section')
      expect(Array.isArray(result[0].children)).toBe(true)
    })

    it('children arrays are always initialized', () => {
      const headings: Heading[] = [
        { level: 1, text: 'H1', line: 0 },
        { level: 2, text: 'H2', line: 5 },
      ]

      const result = toc.generate(headings)

      expect(result[0].children).toHaveLength(1)
      expect(Array.isArray(result[0].children)).toBe(true)
      expect(result[0].children[0].children).toHaveLength(0)
      expect(Array.isArray(result[0].children[0].children)).toBe(true)
    })
  })

  describe('Edge cases', () => {
    it('handles heading with empty text', () => {
      const headings: Heading[] = [
        { level: 1, text: '', line: 0 },
        { level: 1, text: 'Valid', line: 5 },
      ]

      const result = toc.generate(headings)

      expect(result).toHaveLength(2)
      expect(result[0].text).toBe('')
      expect(result[0].id).toBe('')
    })

    it('handles very deep nesting', () => {
      const headings: Heading[] = [
        { level: 1, text: 'L1', line: 0 },
        { level: 2, text: 'L2', line: 1 },
        { level: 3, text: 'L3', line: 2 },
        { level: 4, text: 'L4', line: 3 },
        { level: 5, text: 'L5', line: 4 },
        { level: 6, text: 'L6', line: 5 },
      ]

      const result = toc.generate(headings)

      let current = result[0]
      for (let i = 1; i < 6; i++) {
        expect(current.level).toBe(i)
        expect(current.children).toHaveLength(1)
        current = current.children[0]
      }
      expect(current.level).toBe(6)
      expect(current.text).toBe('L6')
    })

    it('handles single heading', () => {
      const headings: Heading[] = [{ level: 1, text: 'Only', line: 0 }]

      const result = toc.generate(headings)

      expect(result).toHaveLength(1)
      expect(result[0].text).toBe('Only')
      expect(result[0].children).toHaveLength(0)
    })
  })

  describe('ID consistency', () => {
    it('generates consistent IDs for same text', () => {
      const headings1: Heading[] = [
        { level: 1, text: 'Consistent', line: 0 },
      ]

      const toc1 = new TableOfContents()
      const result1 = toc1.generate(headings1)

      const toc2 = new TableOfContents()
      const result2 = toc2.generate(headings1)

      expect(result1[0].id).toBe(result2[0].id)
    })

    it('resets duplicate counters on new generate call', () => {
      const headings: Heading[] = [
        { level: 1, text: 'Same', line: 0 },
        { level: 1, text: 'Same', line: 5 },
      ]

      const result1 = toc.generate(headings)
      expect(result1[0].id).toBe('same')
      expect(result1[1].id).toBe('same-1')

      // Second call should reset counters
      const result2 = toc.generate(headings)
      expect(result2[0].id).toBe('same')
      expect(result2[1].id).toBe('same-1')
    })
  })
})
