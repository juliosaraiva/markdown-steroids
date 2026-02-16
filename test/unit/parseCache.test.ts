import { describe, it, expect, beforeEach } from 'vitest'
import { ParseCache } from '../../src/parser/ParseCache'
import type { ParseResult } from '../../src/parser/MarkdownParser'

describe('ParseCache', () => {
  let cache: ParseCache

  const createMockParseResult = (htmlContent = '<p>test</p>'): ParseResult => ({
    html: htmlContent,
    headings: [],
    sourceMap: new Map(),
  })

  beforeEach(() => {
    cache = new ParseCache()
  })

  describe('Cache misses and hits', () => {
    it('returns null for cache miss', () => {
      const result = cache.get('unknown.md', 'some content')
      expect(result).toBeNull()
    })

    it('returns cached result for matching content', () => {
      const filePath = 'test.md'
      const content = 'Test content'
      const parseResult = createMockParseResult()

      cache.set(filePath, content, parseResult)
      const retrieved = cache.get(filePath, content)

      expect(retrieved).toBe(parseResult)
    })

    it('returns cached result when called multiple times with same content', () => {
      const filePath = 'test.md'
      const content = 'Test content'
      const parseResult = createMockParseResult()

      cache.set(filePath, content, parseResult)
      const result1 = cache.get(filePath, content)
      const result2 = cache.get(filePath, content)
      const result3 = cache.get(filePath, content)

      expect(result1).toBe(parseResult)
      expect(result2).toBe(parseResult)
      expect(result3).toBe(parseResult)
    })
  })

  describe('Content change detection', () => {
    it('invalidates cache on content change (different hash)', () => {
      const filePath = 'test.md'
      const content1 = 'Original content'
      const content2 = 'Modified content'
      const parseResult = createMockParseResult()

      cache.set(filePath, content1, parseResult)
      const cached = cache.get(filePath, content1)
      expect(cached).toBe(parseResult)

      const invalidated = cache.get(filePath, content2)
      expect(invalidated).toBeNull()
    })

    it('detects even small content changes', () => {
      const filePath = 'test.md'
      const content1 = 'Test'
      const content2 = 'Test '
      const parseResult = createMockParseResult()

      cache.set(filePath, content1, parseResult)
      expect(cache.get(filePath, content1)).toBe(parseResult)
      expect(cache.get(filePath, content2)).toBeNull()
    })

    it('detects whitespace changes', () => {
      const filePath = 'test.md'
      const content1 = 'Line1\nLine2'
      const content2 = 'Line1\n\nLine2'
      const parseResult = createMockParseResult()

      cache.set(filePath, content1, parseResult)
      expect(cache.get(filePath, content1)).toBe(parseResult)
      expect(cache.get(filePath, content2)).toBeNull()
    })
  })

  describe('Size limits and LRU eviction', () => {
    it('enforces max size limit (default 10)', () => {
      const defaultCache = new ParseCache()
      expect(defaultCache.size).toBe(0)

      // Add 10 items
      for (let i = 0; i < 10; i++) {
        defaultCache.set(`file${i}.md`, `content${i}`, createMockParseResult())
      }
      expect(defaultCache.size).toBe(10)

      // Add 11th item - should trigger eviction
      defaultCache.set('file10.md', 'content10', createMockParseResult())
      expect(defaultCache.size).toBe(10)
    })

    it('allows custom max size in constructor', () => {
      const smallCache = new ParseCache(3)
      expect(smallCache.size).toBe(0)

      // Add 3 items
      smallCache.set('file1.md', 'content1', createMockParseResult())
      smallCache.set('file2.md', 'content2', createMockParseResult())
      smallCache.set('file3.md', 'content3', createMockParseResult())
      expect(smallCache.size).toBe(3)

      // Add 4th - should evict first
      smallCache.set('file4.md', 'content4', createMockParseResult())
      expect(smallCache.size).toBe(3)

      // First item should be evicted
      expect(smallCache.get('file1.md', 'content1')).toBeNull()
      // Fourth item should be present
      expect(smallCache.get('file4.md', 'content4')).not.toBeNull()
    })

    it('does not evict on update of existing entry', () => {
      const cache2 = new ParseCache(2)

      cache2.set('file1.md', 'content1', createMockParseResult('<p>v1</p>'))
      cache2.set('file2.md', 'content2', createMockParseResult('<p>v2</p>'))
      expect(cache2.size).toBe(2)

      // Update file1 - should stay in cache
      cache2.set('file1.md', 'content1-updated', createMockParseResult('<p>v1-updated</p>'))
      expect(cache2.size).toBe(2)

      // file2 should still be there
      expect(cache2.get('file2.md', 'content2')).not.toBeNull()
    })
  })

  describe('LRU eviction order', () => {
    it('evicts least recently used items', () => {
      const cache3 = new ParseCache(2)
      const result1 = createMockParseResult('<p>1</p>')
      const result2 = createMockParseResult('<p>2</p>')
      const result3 = createMockParseResult('<p>3</p>')

      cache3.set('file1.md', 'content1', result1)
      cache3.set('file2.md', 'content2', result2)
      expect(cache3.size).toBe(2)

      // Add file3 - should evict file1 (first inserted, FIFO order)
      cache3.set('file3.md', 'content3', result3)

      expect(cache3.get('file1.md', 'content1')).toBeNull()
      expect(cache3.get('file2.md', 'content2')).not.toBeNull()
      expect(cache3.get('file3.md', 'content3')).not.toBeNull()
    })
  })

  describe('Clear functionality', () => {
    it('clear() empties the cache', () => {
      cache.set('file1.md', 'content1', createMockParseResult())
      cache.set('file2.md', 'content2', createMockParseResult())
      cache.set('file3.md', 'content3', createMockParseResult())

      expect(cache.size).toBe(3)

      cache.clear()

      expect(cache.size).toBe(0)
      expect(cache.get('file1.md', 'content1')).toBeNull()
      expect(cache.get('file2.md', 'content2')).toBeNull()
      expect(cache.get('file3.md', 'content3')).toBeNull()
    })

    it('allows new entries after clear', () => {
      const result1 = createMockParseResult('<p>1</p>')

      cache.set('file1.md', 'content1', result1)
      cache.clear()
      cache.set('file1.md', 'content1', result1)

      expect(cache.size).toBe(1)
      expect(cache.get('file1.md', 'content1')).toBe(result1)
    })
  })

  describe('Hash consistency', () => {
    it('uses consistent hashing for same content', () => {
      const filePath = 'test.md'
      const content = 'Test content'
      const result1 = createMockParseResult()
      const result2 = createMockParseResult()

      cache.set(filePath, content, result1)
      const retrieved1 = cache.get(filePath, content)

      cache.clear()

      cache.set(filePath, content, result2)
      const retrieved2 = cache.get(filePath, content)

      // Both should retrieve their respective results
      expect(retrieved1).toBe(result1)
      expect(retrieved2).toBe(result2)
    })

    it('handles empty content', () => {
      const filePath = 'empty.md'
      const result = createMockParseResult()

      cache.set(filePath, '', result)
      expect(cache.get(filePath, '')).toBe(result)
      expect(cache.get(filePath, 'nonempty')).toBeNull()
    })

    it('handles large content', () => {
      const filePath = 'large.md'
      const largeContent = 'x'.repeat(10000)
      const result = createMockParseResult()

      cache.set(filePath, largeContent, result)
      expect(cache.get(filePath, largeContent)).toBe(result)
    })
  })

  describe('Multiple files', () => {
    it('maintains separate cache entries for different files with same content', () => {
      const content = 'Same content'
      const result1 = createMockParseResult('<p>file1</p>')
      const result2 = createMockParseResult('<p>file2</p>')

      cache.set('file1.md', content, result1)
      cache.set('file2.md', content, result2)

      const retrieved1 = cache.get('file1.md', content)
      const retrieved2 = cache.get('file2.md', content)

      expect(retrieved1).toBe(result1)
      expect(retrieved2).toBe(result2)
      expect(retrieved1).not.toBe(retrieved2)
    })

    it('distinguishes between different files and contents', () => {
      const result1 = createMockParseResult('<p>1</p>')
      const result2 = createMockParseResult('<p>2</p>')

      cache.set('file1.md', 'content1', result1)
      cache.set('file2.md', 'content2', result2)

      expect(cache.get('file1.md', 'content1')).toBe(result1)
      expect(cache.get('file2.md', 'content2')).toBe(result2)
    })
  })

  describe('Size property', () => {
    it('reports correct cache size', () => {
      expect(cache.size).toBe(0)

      cache.set('file1.md', 'content1', createMockParseResult())
      expect(cache.size).toBe(1)

      cache.set('file2.md', 'content2', createMockParseResult())
      expect(cache.size).toBe(2)

      cache.clear()
      expect(cache.size).toBe(0)
    })

    it('does not increase size on cache misses', () => {
      expect(cache.size).toBe(0)

      cache.get('unknown.md', 'content')
      cache.get('unknown.md', 'content')

      expect(cache.size).toBe(0)
    })
  })
})
