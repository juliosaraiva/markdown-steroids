interface TocItem {
  level: number
  text: string
  id: string
  children: TocItem[]
}

function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

function buildTocHtml(items: TocItem[]): string {
  if (items.length === 0) return ''

  return items
    .map(
      (item) => `
    <li class="toc-item level-${item.level}">
      <a href="#${item.id}" data-heading-id="${item.id}">
        ${escapeHtml(item.text)}
      </a>
      ${item.children.length > 0 ? `<ul>${buildTocHtml(item.children)}</ul>` : ''}
    </li>`,
    )
    .join('')
}

export function renderToc(toc: TocItem[]): void {
  const tocList = document.getElementById('toc-list')
  if (!tocList) return

  tocList.innerHTML = buildTocHtml(toc)

  // Handle TOC click navigation
  tocList.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (target.tagName === 'A') {
      e.preventDefault()
      const headingId = target.getAttribute('data-heading-id')
      if (headingId) {
        const element = document.getElementById(headingId)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      }
    }
  })
}
