import { MarkdownParser } from '../parser/MarkdownParser'
import { TableOfContents, type TocItem } from '../navigation/TableOfContents'
import { SourceMapper } from '../navigation/SourceMapper'
import { getConfig } from '../utils/config'

export interface UpdateMessage {
  type: 'update'
  html: string
  toc: TocItem[]
  sourceMap: Record<string, { line: number; endLine: number }>
}

export class WebviewRenderer {
  private parser: MarkdownParser
  private toc: TableOfContents
  private sourceMapper: SourceMapper

  constructor() {
    this.parser = new MarkdownParser()
    this.toc = new TableOfContents()
    this.sourceMapper = new SourceMapper()
  }

  renderToMessage(content: string, filePath: string): UpdateMessage {
    const parseResult = this.parser.parse(content, filePath)
    this.sourceMapper.buildFromParseResult(parseResult)
    const tocItems = this.toc.generate(parseResult.headings)

    const sourceMapObj: Record<string, { line: number; endLine: number }> = {}
    for (const [key, val] of parseResult.sourceMap) {
      sourceMapObj[key] = val
    }

    return {
      type: 'update',
      html: parseResult.html,
      toc: tocItems,
      sourceMap: sourceMapObj,
    }
  }

  getSourceMapper(): SourceMapper {
    return this.sourceMapper
  }

  clearCache(): void {
    this.parser.clearCache()
  }

  /**
   * Generate webview HTML template. Accepts a URI resolver function
   * so it works with both WebviewPanel.webview and CustomTextEditor webview.
   */
  getWebviewHtml(
    asWebviewUri: (relativePath: string) => string,
    cspSource: string,
  ): string {
    const webviewJs = asWebviewUri('dist/webview.js')
    const baseCss = asWebviewUri('webview/styles/base.css')
    const componentsCss = asWebviewUri('webview/styles/components.css')
    const darkCss = asWebviewUri('webview/styles/dark.css')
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
    style-src 'unsafe-inline' ${cspSource} https://cdn.jsdelivr.net;
    font-src https://cdn.jsdelivr.net;
    img-src ${cspSource} data: https:;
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
