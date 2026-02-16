import * as vscode from 'vscode'
import * as path from 'path'
import { MarkdownParser } from '../parser/MarkdownParser'
import { TableOfContents } from '../navigation/TableOfContents'
import { SourceMapper } from '../navigation/SourceMapper'
import { getConfig } from '../utils/config'
import { logger } from '../utils/logger'

export class PreviewProvider {
  private panel: vscode.WebviewPanel | undefined
  private parser: MarkdownParser
  private toc: TableOfContents
  private sourceMapper: SourceMapper
  private currentDocument: vscode.TextDocument | undefined

  constructor(private context: vscode.ExtensionContext) {
    this.parser = new MarkdownParser()
    this.toc = new TableOfContents()
    this.sourceMapper = new SourceMapper()
  }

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
    const parseResult = this.parser.parse(content, filePath)

    this.sourceMapper.buildFromParseResult(parseResult)
    const tocItems = this.toc.generate(parseResult.headings)

    const sourceMapObj: Record<string, { line: number; endLine: number }> = {}
    for (const [key, val] of parseResult.sourceMap) {
      sourceMapObj[key] = val
    }

    this.panel.webview.postMessage({
      type: 'update',
      html: parseResult.html,
      toc: tocItems,
      sourceMap: sourceMapObj,
    })
  }

  dispose(): void {
    this.panel?.dispose()
    this.parser.clearCache()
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

    this.panel.webview.html = this.getWebviewContent()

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
          this.sourceMapper.jumpToSource(editor, message.lineNumber)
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

  private getWebviewContent(): string {
    const webviewUri = (relativePath: string) => {
      const uri = vscode.Uri.joinPath(this.context.extensionUri, relativePath)
      return this.panel!.webview.asWebviewUri(uri)
    }

    const webviewJs = webviewUri('dist/webview.js')
    const baseCss = webviewUri('webview/styles/base.css')
    const componentsCss = webviewUri('webview/styles/components.css')
    const darkCss = webviewUri('webview/styles/dark.css')
    const config = getConfig()

    const nonce = getNonce()

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    script-src 'nonce-${nonce}' https://cdn.jsdelivr.net;
    style-src 'unsafe-inline' ${this.panel!.webview.cspSource} https://cdn.jsdelivr.net;
    font-src https://cdn.jsdelivr.net;
    img-src ${this.panel!.webview.cspSource} data: https:;
  ">
  <link rel="stylesheet" href="${baseCss}">
  <link rel="stylesheet" href="${componentsCss}">
  <link rel="stylesheet" href="${darkCss}" id="dark-theme" media="(prefers-color-scheme: dark)">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <style>
    :root { --font-size: ${config.fontSize}px; }
    .toc-sidebar { display: ${config.tocVisible ? 'block' : 'none'}; }
  </style>
</head>
<body>
  <div class="preview-container">
    <nav class="toc-sidebar" id="toc-sidebar">
      <div class="toc-header">Contents</div>
      <ul id="toc-list" class="toc-list"></ul>
    </nav>
    <article class="markdown-body" id="preview-content">
      <p class="loading">Loading preview...</p>
    </article>
  </div>
  <script nonce="${nonce}" src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script nonce="${nonce}" src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
  <script nonce="${nonce}" src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
  <script nonce="${nonce}" src="${webviewJs}"></script>
</body>
</html>`
  }
}

function getNonce(): string {
  let text = ''
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  for (let i = 0; i < 32; i++) {
    text += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return text
}
