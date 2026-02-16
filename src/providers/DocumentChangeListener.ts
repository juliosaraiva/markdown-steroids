import * as vscode from 'vscode'
import type { PreviewProvider } from './PreviewProvider'

export class DocumentChangeListener {
  private debounceTimer: ReturnType<typeof setTimeout> | undefined
  private debounceDelay = 200

  constructor(private previewProvider: PreviewProvider) {}

  onDocumentChange(event: vscode.TextDocumentChangeEvent): void {
    if (!this.isMarkdownFile(event.document)) return

    clearTimeout(this.debounceTimer)
    this.debounceTimer = setTimeout(() => {
      this.previewProvider.updatePreview(event.document)
    }, this.debounceDelay)
  }

  onEditorChange(editor: vscode.TextEditor | undefined): void {
    if (!editor || !this.isMarkdownFile(editor.document)) return
    this.previewProvider.updatePreview(editor.document)
  }

  dispose(): void {
    clearTimeout(this.debounceTimer)
  }

  private isMarkdownFile(doc: vscode.TextDocument): boolean {
    return doc.languageId === 'markdown'
  }
}
