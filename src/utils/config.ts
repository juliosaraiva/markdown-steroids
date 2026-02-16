import * as vscode from 'vscode'

export interface ExtensionConfig {
  tocVisible: boolean
  fontSize: number
  theme: 'auto' | 'light' | 'dark'
}

export function getConfig(): ExtensionConfig {
  const config = vscode.workspace.getConfiguration('markdownSteroids.preview')
  return {
    tocVisible: config.get<boolean>('tocVisible', true),
    fontSize: config.get<number>('fontSize', 14),
    theme: config.get<'auto' | 'light' | 'dark'>('theme', 'auto'),
  }
}
