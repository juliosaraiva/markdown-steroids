import { describe, it, expect } from 'vitest'
import { WebviewRenderer } from '../src/providers/WebviewRenderer'

describe('WebviewRenderer', () => {
  it('renders markdown to update message', () => {
    const renderer = new WebviewRenderer()
    const result = renderer.renderToMessage('# Hello\n\nWorld', '/test.md')
    expect(result.type).toBe('update')
    expect(result.html).toContain('Hello')
    expect(result.toc.length).toBe(1)
    expect(typeof result.sourceMap).toBe('object')
  })

  it('returns empty toc for markdown without headings', () => {
    const renderer = new WebviewRenderer()
    const result = renderer.renderToMessage('Just text', '/test.md')
    expect(result.toc).toEqual([])
  })
})
