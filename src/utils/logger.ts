import * as vscode from 'vscode'

enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private channel: vscode.OutputChannel

  constructor(name: string) {
    this.channel = vscode.window.createOutputChannel(name)
  }

  debug(message: string, data?: unknown): void {
    this.log(LogLevel.DEBUG, message, data)
  }

  info(message: string, data?: unknown): void {
    this.log(LogLevel.INFO, message, data)
  }

  warn(message: string, data?: unknown): void {
    this.log(LogLevel.WARN, message, data)
  }

  error(message: string, error?: unknown): void {
    const detail =
      error instanceof Error ? error.stack || error.message : error
    this.log(LogLevel.ERROR, message, detail)
  }

  private log(level: LogLevel, message: string, data?: unknown): void {
    const timestamp = new Date().toISOString()
    const prefix = LogLevel[level]
    const msg = data ? `${message} ${JSON.stringify(data)}` : message
    this.channel.appendLine(`[${timestamp}] ${prefix}: ${msg}`)
  }

  dispose(): void {
    this.channel.dispose()
  }
}

export const logger = new Logger('Markdown Steroids')
