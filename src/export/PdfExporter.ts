import * as vscode from 'vscode'
import * as path from 'path'
import { MarkdownParser } from '../parser/MarkdownParser'
import { HtmlExporter } from './HtmlExporter'
import { logger } from '../utils/logger'

export class PdfExporter {
  private parser: MarkdownParser
  private htmlExporter: HtmlExporter

  constructor(extensionPath: string) {
    this.parser = new MarkdownParser()
    this.htmlExporter = new HtmlExporter(extensionPath)
  }

  async export(editor: vscode.TextEditor): Promise<void> {
    let puppeteer: typeof import('puppeteer')
    try {
      puppeteer = require('puppeteer')
    } catch {
      vscode.window.showErrorMessage(
        'Puppeteer is required for PDF export. Install it with: npm install puppeteer',
      )
      return
    }

    const document = editor.document
    const content = document.getText()
    const parseResult = this.parser.parse(content, document.uri.fsPath)
    const html = await this.htmlExporter.generateStandaloneHtml(parseResult.html)
    const outputPath = this.getOutputPath(document.uri.fsPath)

    let browser
    try {
      browser = await puppeteer.launch({ headless: true })
      const page = await browser.newPage()
      await page.setContent(html, { waitUntil: 'networkidle0' })
      await page.pdf({
        path: outputPath,
        format: 'A4',
        margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
        printBackground: true,
      })

      vscode.window.showInformationMessage(`PDF exported: ${outputPath}`)
      logger.info('PDF exported', { outputPath })
    } catch (error) {
      logger.error('PDF export failed', error)
      vscode.window.showErrorMessage(
        `PDF export failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    } finally {
      if (browser) await browser.close()
    }
  }

  private getOutputPath(inputPath: string): string {
    const { dir, name } = path.parse(inputPath)
    return path.join(dir, `${name}.pdf`)
  }
}
