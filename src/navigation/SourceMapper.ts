import * as vscode from 'vscode'
import type { ParseResult, SourceLocation } from '../parser/MarkdownParser'

export class SourceMapper {
  private mappings = new Map<string, SourceLocation>()

  buildFromParseResult(parseResult: ParseResult): void {
    this.mappings.clear()
    for (const [elementId, location] of parseResult.sourceMap) {
      this.mappings.set(elementId, location)
    }
  }

  getSourceLocation(elementId: string): SourceLocation | null {
    return this.mappings.get(elementId) || null
  }

  getLineFromDataLine(dataLine: number): number {
    return dataLine
  }

  jumpToSource(editor: vscode.TextEditor, line: number): void {
    const position = new vscode.Position(line, 0)
    editor.selection = new vscode.Selection(position, position)
    editor.revealRange(
      new vscode.Range(position, position),
      vscode.TextEditorRevealType.InCenter,
    )
  }
}
