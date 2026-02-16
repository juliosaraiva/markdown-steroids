import type { Heading } from '../parser/MarkdownParser'

export interface TocItem {
  level: number
  text: string
  id: string
  children: TocItem[]
}

export class TableOfContents {
  private idCounts = new Map<string, number>()

  generate(headings: Heading[]): TocItem[] {
    this.idCounts.clear()
    const root: TocItem[] = []
    const stack: { level: number; children: TocItem[] }[] = [
      { level: 0, children: root },
    ]

    for (const heading of headings) {
      const item: TocItem = {
        level: heading.level,
        text: heading.text,
        id: this.generateId(heading.text),
        children: [],
      }

      // Pop stack until we find a parent with lower level
      while (stack.length > 1 && stack[stack.length - 1].level >= heading.level) {
        stack.pop()
      }

      stack[stack.length - 1].children.push(item)
      stack.push({ level: heading.level, children: item.children })
    }

    return root
  }

  private generateId(text: string): string {
    const base = text
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '')

    const count = this.idCounts.get(base) || 0
    this.idCounts.set(base, count + 1)

    return count === 0 ? base : `${base}-${count}`
  }
}
