import * as vscode from 'vscode'
import * as path from 'path'
import { WebviewRenderer } from './WebviewRenderer'

export class PreviewProvider {
  private panel: vscode.WebviewPanel | undefined
  private currentDocument: vscode.TextDocument | undefined

  constructor(
    private context: vscode.ExtensionContext,
    private renderer: WebviewRenderer,
  ) {}

  toggle(): void {
    const editor = vscode.window.activeTextEditor
    if (!editor || editor.document.languageId !== 'markdown') {
      vscode.window.showInformationMessage('Open a markdown file to preview')
      return
    }

    if (this.panel) {
      this.panel.reveal(vscode.ViewColumn.Beside)
    } else {
      this.createPanel()
    }

    this.updatePreview(editor.document)
  }

  async updatePreview(document: vscode.TextDocument): Promise<void> {
    if (!this.panel) return
    this.currentDocument = document

    const content = document.getText()
    const filePath = document.uri.fsPath
    const msg = this.renderer.renderToMessage(content, filePath)

    this.panel.webview.postMessage(msg)
  }

  dispose(): void {
    this.panel?.dispose()
    this.renderer.clearCache()
  }

  private createPanel(): void {
    this.panel = vscode.window.createWebviewPanel(
      'markdownSteroidsPreview',
      'Markdown Preview',
      vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        enableFindWidget: true,
        localResourceRoots: [
          vscode.Uri.joinPath(this.context.extensionUri, 'dist'),
          vscode.Uri.joinPath(this.context.extensionUri, 'webview'),
        ],
      },
    )

    const asWebviewUri = (relativePath: string) => {
      const uri = vscode.Uri.joinPath(this.context.extensionUri, relativePath)
      return this.panel!.webview.asWebviewUri(uri).toString()
    }

    this.panel.webview.html = this.renderer.getWebviewHtml(
      asWebviewUri,
      this.panel.webview.cspSource,
    )

    this.panel.webview.onDidReceiveMessage(
      (message) => this.handleWebviewMessage(message),
      undefined,
      this.context.subscriptions,
    )

    this.panel.onDidDispose(() => {
      this.panel = undefined
    })
  }

  private handleWebviewMessage(message: { type: string; lineNumber?: number; path?: string }): void {
    switch (message.type) {
      case 'jumpToLine': {
        const editor = vscode.window.activeTextEditor
        if (editor && message.lineNumber !== undefined) {
          this.renderer.getSourceMapper().jumpToSource(editor, message.lineNumber)
        }
        break
      }
      case 'openLink': {
        if (message.path && this.currentDocument) {
          const dir = path.dirname(this.currentDocument.uri.fsPath)
          const targetPath = path.resolve(dir, message.path)
          const uri = vscode.Uri.file(targetPath)
          vscode.window.showTextDocument(uri)
        }
        break
      }
      case 'ready': {
        if (this.currentDocument) {
          this.updatePreview(this.currentDocument)
        }
        break
      }
    }
  }
}
