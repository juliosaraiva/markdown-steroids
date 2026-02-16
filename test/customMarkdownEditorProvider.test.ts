import { describe, it, expect } from 'vitest'
import { CustomMarkdownEditorProvider } from '../src/providers/CustomMarkdownEditorProvider'

describe('CustomMarkdownEditorProvider', () => {
  it('exports a class with resolveCustomTextEditor method', () => {
    expect(CustomMarkdownEditorProvider).toBeDefined()
    expect(typeof CustomMarkdownEditorProvider.prototype.resolveCustomTextEditor).toBe('function')
  })
})
