import * as vscode from 'vscode'
import { PreviewProvider } from './providers/PreviewProvider'
import { DocumentChangeListener } from './providers/DocumentChangeListener'
import { PdfExporter } from './export/PdfExporter'
import { HtmlExporter } from './export/HtmlExporter'
import { logger } from './utils/logger'

export function activate(context: vscode.ExtensionContext): void {
  logger.info('Markdown Steroids activated')

  const previewProvider = new PreviewProvider(context)
  const changeListener = new DocumentChangeListener(previewProvider)
  const pdfExporter = new PdfExporter(context.extensionUri.fsPath)
  const htmlExporter = new HtmlExporter(context.extensionUri.fsPath)

  context.subscriptions.push(
    vscode.commands.registerCommand('markdownSteroids.togglePreview', () => {
      previewProvider.toggle()
    }),

    vscode.commands.registerCommand('markdownSteroids.exportPdf', () => {
      const editor = vscode.window.activeTextEditor
      if (editor && editor.document.languageId === 'markdown') {
        pdfExporter.export(editor)
      } else {
        vscode.window.showInformationMessage('Open a markdown file to export')
      }
    }),

    vscode.commands.registerCommand('markdownSteroids.exportHtml', () => {
      const editor = vscode.window.activeTextEditor
      if (editor && editor.document.languageId === 'markdown') {
        htmlExporter.export(editor)
      } else {
        vscode.window.showInformationMessage('Open a markdown file to export')
      }
    }),

    vscode.workspace.onDidChangeTextDocument((e) => {
      changeListener.onDocumentChange(e)
    }),

    vscode.window.onDidChangeActiveTextEditor((e) => {
      changeListener.onEditorChange(e)
    }),
  )
}

export function deactivate(): void {
  logger.info('Markdown Steroids deactivated')
}
