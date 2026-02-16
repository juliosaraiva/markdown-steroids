import { describe, it, expect, beforeEach } from 'vitest'
import { SourceMapper } from '../../src/navigation/SourceMapper'
import type { ParseResult } from '../../src/parser/MarkdownParser'
import * as vscode from 'vscode'

describe('SourceMapper', () => {
  let mapper: SourceMapper

  beforeEach(() => {
    mapper = new SourceMapper()
  })

  describe('Building mappings from ParseResult', () => {
    it('builds mappings from ParseResult sourceMap', () => {
      const parseResult: ParseResult = {
        html: '<div id="el-0" data-line="0" data-line-end="1"></div>',
        headings: [],
        sourceMap: new Map([
          ['el-0', { line: 0, endLine: 1 }],
          ['el-1', { line: 2, endLine: 3 }],
        ]),
      }

      mapper.buildFromParseResult(parseResult)

      expect(mapper.getSourceLocation('el-0')).toEqual({ line: 0, endLine: 1 })
      expect(mapper.getSourceLocation('el-1')).toEqual({ line: 2, endLine: 3 })
    })

    it('copies all mappings from sourceMap', () => {
      const sourceMap = new Map([
        ['el-0', { line: 0, endLine: 5 }],
        ['el-1', { line: 5, endLine: 10 }],
        ['el-2', { line: 10, endLine: 15 }],
        ['el-3', { line: 15, endLine: 20 }],
      ])

      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap,
      }

      mapper.buildFromParseResult(parseResult)

      for (const [key, location] of sourceMap) {
        expect(mapper.getSourceLocation(key)).toEqual(location)
      }
    })

    it('clears previous mappings when building new ones', () => {
      const parseResult1: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['el-old', { line: 0, endLine: 1 }]]),
      }

      mapper.buildFromParseResult(parseResult1)
      expect(mapper.getSourceLocation('el-old')).not.toBeNull()

      const parseResult2: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['el-new', { line: 5, endLine: 6 }]]),
      }

      mapper.buildFromParseResult(parseResult2)

      expect(mapper.getSourceLocation('el-old')).toBeNull()
      expect(mapper.getSourceLocation('el-new')).not.toBeNull()
    })

    it('handles empty sourceMap', () => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map(),
      }

      mapper.buildFromParseResult(parseResult)

      expect(mapper.getSourceLocation('any-id')).toBeNull()
    })

    it('preserves location data exactly', () => {
      const sourceMap = new Map([
        ['el-100', { line: 42, endLine: 99 }],
        ['el-200', { line: 0, endLine: 0 }],
        ['el-300', { line: 1000, endLine: 2000 }],
      ])

      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap,
      }

      mapper.buildFromParseResult(parseResult)

      expect(mapper.getSourceLocation('el-100')).toEqual({ line: 42, endLine: 99 })
      expect(mapper.getSourceLocation('el-200')).toEqual({ line: 0, endLine: 0 })
      expect(mapper.getSourceLocation('el-300')).toEqual({ line: 1000, endLine: 2000 })
    })
  })

  describe('Retrieving source locations', () => {
    beforeEach(() => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([
          ['el-0', { line: 0, endLine: 5 }],
          ['el-1', { line: 5, endLine: 10 }],
          ['el-2', { line: 10, endLine: 15 }],
        ]),
      }
      mapper.buildFromParseResult(parseResult)
    })

    it('returns correct source location for known element ID', () => {
      const location = mapper.getSourceLocation('el-0')
      expect(location).not.toBeNull()
      expect(location?.line).toBe(0)
      expect(location?.endLine).toBe(5)
    })

    it('returns correct location for multiple IDs', () => {
      expect(mapper.getSourceLocation('el-0')).toEqual({ line: 0, endLine: 5 })
      expect(mapper.getSourceLocation('el-1')).toEqual({ line: 5, endLine: 10 })
      expect(mapper.getSourceLocation('el-2')).toEqual({ line: 10, endLine: 15 })
    })

    it('returns null for unknown element ID', () => {
      const location = mapper.getSourceLocation('el-999')
      expect(location).toBeNull()
    })

    it('returns null for empty string ID', () => {
      const location = mapper.getSourceLocation('')
      expect(location).toBeNull()
    })

    it('is case sensitive for element IDs', () => {
      const location = mapper.getSourceLocation('EL-0')
      expect(location).toBeNull()
    })

    it('handles ID patterns consistently', () => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([
          ['element-1', { line: 0, endLine: 1 }],
          ['ELEMENT-2', { line: 1, endLine: 2 }],
          ['Element-3', { line: 2, endLine: 3 }],
        ]),
      }

      mapper.buildFromParseResult(parseResult)

      expect(mapper.getSourceLocation('element-1')).not.toBeNull()
      expect(mapper.getSourceLocation('ELEMENT-2')).not.toBeNull()
      expect(mapper.getSourceLocation('Element-3')).not.toBeNull()
    })
  })

  describe('getLineFromDataLine', () => {
    it('returns the line number directly', () => {
      expect(mapper.getLineFromDataLine(0)).toBe(0)
      expect(mapper.getLineFromDataLine(5)).toBe(5)
      expect(mapper.getLineFromDataLine(100)).toBe(100)
    })

    it('handles large line numbers', () => {
      expect(mapper.getLineFromDataLine(10000)).toBe(10000)
    })

    it('handles negative numbers (edge case)', () => {
      expect(mapper.getLineFromDataLine(-1)).toBe(-1)
    })

    it('is identity function for data-line values', () => {
      const testLines = [0, 1, 10, 42, 99, 1000]
      for (const line of testLines) {
        expect(mapper.getLineFromDataLine(line)).toBe(line)
      }
    })
  })

  describe('jumpToSource', () => {
    it('creates Position with correct line and column', () => {
      const mockEditor = {
        selection: undefined as any,
        revealRange: () => {},
      } as vscode.TextEditor

      mapper.jumpToSource(mockEditor, 42)

      expect(mockEditor.selection.anchor.line).toBe(42)
      expect(mockEditor.selection.anchor.character).toBe(0)
    })

    it('sets both anchor and active to same position', () => {
      const mockEditor = {
        selection: undefined as any,
        revealRange: () => {},
      } as vscode.TextEditor

      mapper.jumpToSource(mockEditor, 10)

      expect(mockEditor.selection.anchor.line).toBe(10)
      expect(mockEditor.selection.anchor.character).toBe(0)
      expect(mockEditor.selection.active.line).toBe(10)
      expect(mockEditor.selection.active.character).toBe(0)
    })

    it('reveals range in editor', () => {
      let revealCalled = false
      let revealedRange: vscode.Range | null = null
      let revealType: vscode.TextEditorRevealType | null = null

      const mockEditor = {
        selection: undefined as any,
        revealRange: (range: vscode.Range, type: vscode.TextEditorRevealType) => {
          revealCalled = true
          revealedRange = range
          revealType = type
        },
      } as vscode.TextEditor

      mapper.jumpToSource(mockEditor, 5)

      expect(revealCalled).toBe(true)
      expect(revealedRange?.start.line).toBe(5)
      expect(revealType).toBe(vscode.TextEditorRevealType.InCenter)
    })

    it('handles line 0', () => {
      const mockEditor = {
        selection: undefined as any,
        revealRange: () => {},
      } as vscode.TextEditor

      mapper.jumpToSource(mockEditor, 0)

      expect(mockEditor.selection.anchor.line).toBe(0)
    })

    it('handles large line numbers', () => {
      const mockEditor = {
        selection: undefined as any,
        revealRange: () => {},
      } as vscode.TextEditor

      mapper.jumpToSource(mockEditor, 10000)

      expect(mockEditor.selection.anchor.line).toBe(10000)
    })
  })

  describe('Integration scenarios', () => {
    it('maps from element ID to source location', () => {
      const parseResult: ParseResult = {
        html: '<div id="el-5"></div>',
        headings: [],
        sourceMap: new Map([['el-5', { line: 25, endLine: 30 }]]),
      }

      mapper.buildFromParseResult(parseResult)
      const location = mapper.getSourceLocation('el-5')

      expect(location?.line).toBe(25)
    })

    it('handles multiple parse results over time', () => {
      const result1: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['el-1', { line: 0, endLine: 10 }]]),
      }

      mapper.buildFromParseResult(result1)
      expect(mapper.getSourceLocation('el-1')).not.toBeNull()

      const result2: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['el-2', { line: 20, endLine: 30 }]]),
      }

      mapper.buildFromParseResult(result2)
      expect(mapper.getSourceLocation('el-1')).toBeNull()
      expect(mapper.getSourceLocation('el-2')).not.toBeNull()
    })

    it('supports workflow: build -> retrieve -> jump', () => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['heading-1', { line: 5, endLine: 6 }]]),
      }

      mapper.buildFromParseResult(parseResult)

      const location = mapper.getSourceLocation('heading-1')
      expect(location).not.toBeNull()

      const lineNumber = mapper.getLineFromDataLine(location!.line)
      expect(lineNumber).toBe(5)

      const mockEditor = {
        selection: undefined as any,
        revealRange: () => {},
      } as vscode.TextEditor

      mapper.jumpToSource(mockEditor, lineNumber)
      expect(mockEditor.selection.anchor.line).toBe(5)
    })
  })

  describe('Edge cases and robustness', () => {
    it('handles very large sourceMap', () => {
      const sourceMap = new Map()
      for (let i = 0; i < 1000; i++) {
        sourceMap.set(`el-${i}`, { line: i * 10, endLine: i * 10 + 5 })
      }

      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap,
      }

      mapper.buildFromParseResult(parseResult)

      expect(mapper.getSourceLocation('el-0')).not.toBeNull()
      expect(mapper.getSourceLocation('el-500')).not.toBeNull()
      expect(mapper.getSourceLocation('el-999')).not.toBeNull()
    })

    it('maintains state across method calls', () => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['el-test', { line: 42, endLine: 50 }]]),
      }

      mapper.buildFromParseResult(parseResult)

      const loc1 = mapper.getSourceLocation('el-test')
      const loc2 = mapper.getSourceLocation('el-test')
      const loc3 = mapper.getSourceLocation('el-test')

      expect(loc1).toEqual(loc2)
      expect(loc2).toEqual(loc3)
    })

    it('handles sourceMap with non-sequential line numbers', () => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([
          ['el-a', { line: 100, endLine: 105 }],
          ['el-b', { line: 10, endLine: 15 }],
          ['el-c', { line: 50, endLine: 55 }],
        ]),
      }

      mapper.buildFromParseResult(parseResult)

      expect(mapper.getSourceLocation('el-a')).toEqual({ line: 100, endLine: 105 })
      expect(mapper.getSourceLocation('el-b')).toEqual({ line: 10, endLine: 15 })
      expect(mapper.getSourceLocation('el-c')).toEqual({ line: 50, endLine: 55 })
    })

    it('handles null/undefined gracefully in location', () => {
      mapper.buildFromParseResult({
        html: '',
        headings: [],
        sourceMap: new Map(),
      })

      const result = mapper.getSourceLocation('nonexistent')
      expect(result).toBeNull()
    })
  })

  describe('SourceLocation data structure', () => {
    it('preserves line and endLine properties', () => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['el-0', { line: 5, endLine: 10 }]]),
      }

      mapper.buildFromParseResult(parseResult)
      const location = mapper.getSourceLocation('el-0')

      expect(location).toHaveProperty('line')
      expect(location).toHaveProperty('endLine')
      expect(location?.line).toBe(5)
      expect(location?.endLine).toBe(10)
    })

    it('maintains numeric type for line numbers', () => {
      const parseResult: ParseResult = {
        html: '',
        headings: [],
        sourceMap: new Map([['el-0', { line: 42, endLine: 50 }]]),
      }

      mapper.buildFromParseResult(parseResult)
      const location = mapper.getSourceLocation('el-0')

      expect(typeof location?.line).toBe('number')
      expect(typeof location?.endLine).toBe('number')
    })
  })
})
