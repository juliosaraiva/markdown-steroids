export function handleDoubleClick(
  event: MouseEvent,
  sourceMap: Record<string, { line: number; endLine: number }>,
  vscode: { postMessage(message: unknown): void },
): void {
  let target = event.target as HTMLElement | null

  // Walk up the DOM to find the closest element with a data-line attribute
  while (target && target.id !== 'preview-content') {
    const dataLine = target.getAttribute('data-line')
    if (dataLine !== null) {
      const lineNumber = parseInt(dataLine, 10)
      if (!isNaN(lineNumber)) {
        vscode.postMessage({ type: 'jumpToLine', lineNumber })
        return
      }
    }

    // Also check by element ID in the source map
    if (target.id && sourceMap[target.id]) {
      vscode.postMessage({
        type: 'jumpToLine',
        lineNumber: sourceMap[target.id].line,
      })
      return
    }

    target = target.parentElement
  }
}
