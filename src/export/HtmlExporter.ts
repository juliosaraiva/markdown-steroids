import * as vscode from 'vscode'
import * as path from 'path'
import * as fs from 'fs'
import { MarkdownParser } from '../parser/MarkdownParser'
import { ResourceResolver } from './ResourceResolver'
import { logger } from '../utils/logger'

export class HtmlExporter {
  private parser: MarkdownParser
  private extensionPath: string

  constructor(extensionPath: string) {
    this.parser = new MarkdownParser()
    this.extensionPath = extensionPath
  }

  async export(editor: vscode.TextEditor): Promise<void> {
    const document = editor.document
    const content = document.getText()
    const parseResult = this.parser.parse(content, document.uri.fsPath)

    const html = await this.generateStandaloneHtml(parseResult.html)
    const outputPath = this.getOutputPath(document.uri.fsPath)

    await fs.promises.writeFile(outputPath, html, 'utf-8')
    vscode.window.showInformationMessage(`HTML exported: ${outputPath}`)
    logger.info('HTML exported', { outputPath })
  }

  async generateStandaloneHtml(bodyHtml: string): Promise<string> {
    const resolver = new ResourceResolver(this.extensionPath)
    const css = await resolver.resolveCSS()

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Markdown Export</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <style>
    ${css}
    body { max-width: 900px; margin: 0 auto; padding: 24px 32px; }
    .toc-sidebar { display: none; }
  </style>
</head>
<body class="markdown-body">
  ${bodyHtml}
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      // Render KaTeX math
      document.querySelectorAll('.math-inline').forEach(function(el) {
        var math = el.getAttribute('data-math');
        if (math && typeof katex !== 'undefined') {
          try { katex.render(math, el, { throwOnError: false, displayMode: false }); } catch(e) {}
        }
      });
      document.querySelectorAll('.math-block').forEach(function(el) {
        var math = el.getAttribute('data-math');
        if (math && typeof katex !== 'undefined') {
          try { katex.render(math, el, { throwOnError: false, displayMode: true }); } catch(e) {}
        }
      });
      // Render Mermaid diagrams
      if (typeof mermaid !== 'undefined') {
        mermaid.initialize({ startOnLoad: false });
        var nodes = document.querySelectorAll('.mermaid');
        if (nodes.length > 0) {
          mermaid.run({ nodes: Array.from(nodes) });
        }
      }
    });
  </script>
</body>
</html>`
  }

  private getOutputPath(inputPath: string): string {
    const { dir, name } = path.parse(inputPath)
    return path.join(dir, `${name}.html`)
  }
}
