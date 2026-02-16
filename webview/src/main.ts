import { handleDoubleClick } from './doubleClickNav'
import { renderToc } from './tocRenderer'

declare function acquireVsCodeApi(): {
  postMessage(message: unknown): void
  getState(): unknown
  setState(state: unknown): void
}

declare const renderMathInElement: (
  element: HTMLElement,
  options: { delimiters: { left: string; right: string; display: boolean }[] },
) => void

declare const mermaid: {
  initialize(config: Record<string, unknown>): void
  run(config?: { nodes?: HTMLElement[] }): Promise<void>
}

interface TocItem {
  level: number
  text: string
  id: string
  children: TocItem[]
}

interface UpdateMessage {
  type: 'update'
  html: string
  toc: TocItem[]
  sourceMap: Record<string, { line: number; endLine: number }>
}

interface HighlightMessage {
  type: 'highlight'
  lineNumber: number
}

interface ConfigMessage {
  type: 'config'
  config: { tocVisible?: boolean; fontSize?: number }
}

type ExtensionMessage = UpdateMessage | HighlightMessage | ConfigMessage

const vscode = acquireVsCodeApi()
let currentSourceMap: Record<string, { line: number; endLine: number }> = {}

function initializeMermaid(): void {
  if (typeof mermaid !== 'undefined') {
    mermaid.initialize({
      startOnLoad: false,
      theme: document.body.classList.contains('vscode-dark') ? 'dark' : 'default',
    })
  }
}

async function renderDiagrams(): Promise<void> {
  if (typeof mermaid === 'undefined') return

  const nodes = document.querySelectorAll<HTMLElement>('.mermaid')
  if (nodes.length === 0) return

  // Reset mermaid nodes so they can be re-rendered
  nodes.forEach((node) => {
    node.removeAttribute('data-processed')
  })

  await mermaid.run({ nodes: Array.from(nodes) })
}

function renderMath(): void {
  if (typeof renderMathInElement === 'undefined') return

  const container = document.getElementById('preview-content')
  if (!container) return

  // Render data-math elements using KaTeX
  const mathInline = container.querySelectorAll<HTMLElement>('.math-inline')
  mathInline.forEach((el) => {
    const math = el.getAttribute('data-math')
    if (math && typeof katex !== 'undefined') {
      try {
        katex.render(math, el, { throwOnError: false, displayMode: false })
      } catch {
        // Leave original text on error
      }
    }
  })

  const mathBlock = container.querySelectorAll<HTMLElement>('.math-block')
  mathBlock.forEach((el) => {
    const math = el.getAttribute('data-math')
    if (math && typeof katex !== 'undefined') {
      try {
        katex.render(math, el, { throwOnError: false, displayMode: true })
      } catch {
        // Leave original text on error
      }
    }
  })
}

declare const katex: {
  render(
    expression: string,
    element: HTMLElement,
    options: { throwOnError: boolean; displayMode: boolean },
  ): void
}

function handleMessage(message: ExtensionMessage): void {
  switch (message.type) {
    case 'update': {
      const container = document.getElementById('preview-content')
      if (container) {
        container.innerHTML = message.html
        renderMath()
        renderDiagrams()
      }
      currentSourceMap = message.sourceMap
      renderToc(message.toc)
      break
    }
    case 'highlight': {
      const elements = document.querySelectorAll(`[data-line="${message.lineNumber}"]`)
      // Clear previous highlights
      document.querySelectorAll('.line-highlight').forEach((el) => {
        el.classList.remove('line-highlight')
      })
      elements.forEach((el) => el.classList.add('line-highlight'))
      break
    }
    case 'config': {
      if (message.config.tocVisible !== undefined) {
        const toc = document.getElementById('toc-sidebar')
        if (toc) toc.style.display = message.config.tocVisible ? 'block' : 'none'
      }
      if (message.config.fontSize !== undefined) {
        document.documentElement.style.setProperty(
          '--font-size',
          `${message.config.fontSize}px`,
        )
      }
      break
    }
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initializeMermaid()

  // Listen for messages from extension
  window.addEventListener('message', (event) => {
    handleMessage(event.data as ExtensionMessage)
  })

  // Double-click navigation
  const previewContent = document.getElementById('preview-content')
  if (previewContent) {
    previewContent.addEventListener('dblclick', (e) => {
      handleDoubleClick(e, currentSourceMap, vscode)
    })
  }

  // Link click handling
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    const link = target.closest('a[data-file-link]') as HTMLElement | null
    if (link) {
      e.preventDefault()
      const filePath = link.getAttribute('data-file-path')
      if (filePath) {
        vscode.postMessage({ type: 'openLink', path: filePath })
      }
    }
  })

  // Notify extension we're ready
  vscode.postMessage({ type: 'ready' })
})
