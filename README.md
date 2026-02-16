# Markdown Steroids

A full-featured VSCode extension that enhances the markdown preview with diagrams, math expressions, syntax highlighting, navigation, and export capabilities.

## Features

- **Live Preview** — Real-time side-by-side preview that updates as you type (200ms debounce)
- **Mermaid Diagrams** — Render flowcharts, sequence diagrams, and other Mermaid visualizations
- **Math Expressions** — KaTeX-powered rendering for inline (`$...$`) and block (`$$...$$`) LaTeX math
- **SVG Rendering** — Inline SVG support in the preview
- **Code Syntax Highlighting** — highlight.js-powered syntax highlighting for 190+ languages
- **Table of Contents** — Navigable sidebar TOC generated from headings
- **Double-Click Navigation** — Double-click any element in the preview to jump to its source line
- **File Link Navigation** — Click local file links to open them in the editor
- **Export to PDF** — Export markdown to PDF via Puppeteer
- **Export to HTML** — Export to standalone, self-contained HTML files
- **Dark/Light Theme** — Automatically matches your VSCode theme

## Usage

### Preview

Open any markdown file and use:
- **Command Palette**: `Markdown Steroids: Toggle Markdown Preview`
- **Keyboard Shortcut**: `Cmd+Shift+V` (macOS) / `Ctrl+Shift+V` (Windows/Linux)
- **Editor Title Button**: Click the eye icon in the editor title bar

### Export

- **Command Palette**: `Markdown Steroids: Export as PDF`
- **Command Palette**: `Markdown Steroids: Export as HTML`

### Diagrams

Use fenced code blocks with the `mermaid` language identifier:

````markdown
```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action]
    B -->|No| D[End]
```
````

### Math

Use `$` for inline math and `$$` for block math:

```markdown
Inline: $E = mc^2$

Block:
$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$
```

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `markdownSteroids.preview.tocVisible` | `true` | Show table of contents sidebar |
| `markdownSteroids.preview.fontSize` | `14` | Preview font size in pixels |
| `markdownSteroids.preview.theme` | `auto` | Preview theme (`auto`, `light`, `dark`) |

## PDF Export

PDF export requires [Puppeteer](https://pptr.dev/). Install it as an optional dependency:

```bash
npm install puppeteer
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Watch mode
npm run watch
```

## License

MIT
