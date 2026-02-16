import * as vscode from 'vscode'
import * as path from 'path'
import { WebviewRenderer } from './WebviewRenderer'

export class CustomMarkdownEditorProvider implements vscode.CustomTextEditorProvider {
  public static readonly viewType = 'markdownSteroids.markdownPreview'

  constructor(
    private context: vscode.ExtensionContext,
    private renderer: WebviewRenderer,
  ) {}

  async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken,
  ): Promise<void> {
    webviewPanel.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this.context.extensionUri, 'dist'),
        vscode.Uri.joinPath(this.context.extensionUri, 'webview'),
      ],
    }

    const asWebviewUri = (relativePath: string) => {
      const uri = vscode.Uri.joinPath(this.context.extensionUri, relativePath)
      return webviewPanel.webview.asWebviewUri(uri).toString()
    }

    webviewPanel.webview.html = this.renderer.getWebviewHtml(
      asWebviewUri,
      webviewPanel.webview.cspSource,
    )

    const updatePreview = () => {
      const content = document.getText()
      const msg = this.renderer.renderToMessage(content, document.uri.fsPath)
      webviewPanel.webview.postMessage(msg)
    }

    const disposables: vscode.Disposable[] = []

    webviewPanel.webview.onDidReceiveMessage(
      (message: { type: string; lineNumber?: number; path?: string }) => {
        switch (message.type) {
          case 'jumpToLine': {
            if (message.lineNumber !== undefined) {
              const sourceMapper = this.renderer.getSourceMapper()
              vscode.window.showTextDocument(document.uri, {
                viewColumn: vscode.ViewColumn.Beside,
                preserveFocus: false,
              }).then((editor) => {
                sourceMapper.jumpToSource(editor, message.lineNumber!)
              })
            }
            break
          }
          case 'openLink': {
            if (message.path) {
              const dir = path.dirname(document.uri.fsPath)
              const targetPath = path.resolve(dir, message.path)
              vscode.window.showTextDocument(vscode.Uri.file(targetPath))
            }
            break
          }
          case 'ready': {
            updatePreview()
            break
          }
        }
      },
      undefined,
      disposables,
    )

    disposables.push(
      vscode.workspace.onDidChangeTextDocument((e) => {
        if (e.document.uri.toString() === document.uri.toString()) {
          updatePreview()
        }
      }),
    )

    webviewPanel.onDidDispose(() => {
      disposables.forEach((d) => d.dispose())
    })

    updatePreview()
  }
}
