import * as fs from 'fs'
import * as path from 'path'

export class ResourceResolver {
  private extensionPath: string

  constructor(extensionPath: string) {
    this.extensionPath = extensionPath
  }

  async resolveCSS(): Promise<string> {
    const files = ['webview/styles/base.css', 'webview/styles/components.css']
    const parts: string[] = []

    for (const file of files) {
      const filePath = path.join(this.extensionPath, file)
      try {
        const content = await fs.promises.readFile(filePath, 'utf-8')
        parts.push(content)
      } catch {
        // Skip missing files
      }
    }

    return parts.join('\n')
  }
}
