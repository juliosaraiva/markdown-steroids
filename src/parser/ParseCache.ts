import { createHash } from 'crypto'
import type { ParseResult } from './MarkdownParser'

interface CacheEntry {
  hash: string
  result: ParseResult
}

export class ParseCache {
  private cache = new Map<string, CacheEntry>()
  private maxSize: number

  constructor(maxSize = 10) {
    this.maxSize = maxSize
  }

  get(filePath: string, content: string): ParseResult | null {
    const entry = this.cache.get(filePath)
    if (!entry) return null

    const hash = this.hashContent(content)
    if (entry.hash === hash) return entry.result

    this.cache.delete(filePath)
    return null
  }

  set(filePath: string, content: string, result: ParseResult): void {
    // LRU eviction: remove oldest entry if at capacity
    if (this.cache.size >= this.maxSize && !this.cache.has(filePath)) {
      const firstKey = this.cache.keys().next().value!
      this.cache.delete(firstKey)
    }

    this.cache.set(filePath, {
      hash: this.hashContent(content),
      result,
    })
  }

  get size(): number {
    return this.cache.size
  }

  clear(): void {
    this.cache.clear()
  }

  private hashContent(content: string): string {
    return createHash('sha256').update(content).digest('hex')
  }
}
