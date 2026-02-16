export const window = {
  createOutputChannel: () => ({
    appendLine: () => {},
    show: () => {},
    dispose: () => {},
  }),
  showInformationMessage: () => Promise.resolve(),
  showErrorMessage: () => Promise.resolve(),
  activeTextEditor: undefined,
  onDidChangeActiveTextEditor: () => ({ dispose: () => {} }),
}

export const workspace = {
  onDidChangeTextDocument: () => ({ dispose: () => {} }),
  getConfiguration: () => ({
    get: (key: string, defaultValue: unknown) => defaultValue,
  }),
}

export const commands = {
  registerCommand: () => ({ dispose: () => {} }),
}

export const Uri = {
  file: (path: string) => ({ fsPath: path, scheme: 'file', path }),
  joinPath: (base: { path: string }, ...segments: string[]) => ({
    fsPath: [base.path, ...segments].join('/'),
    path: [base.path, ...segments].join('/'),
    scheme: 'file',
  }),
}

export enum ViewColumn {
  Beside = -2,
}

export class Position {
  constructor(public line: number, public character: number) {}
}

export class Range {
  constructor(public start: Position, public end: Position) {}
}

export class Selection extends Range {
  constructor(public anchor: Position, public active: Position) {
    super(anchor, active)
  }
}

export enum TextEditorRevealType {
  InCenter = 2,
}
