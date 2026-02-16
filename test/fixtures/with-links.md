# Markdown with Various Link Types

This document demonstrates different types of links that can be used in markdown, including relative paths, HTTP links, anchors, and mailto links.

## Table of Contents

- [Local File Links](#local-file-links)
- [HTTP and HTTPS Links](#http-and-https-links)
- [Anchor Links](#anchor-links)
- [Email Links](#email-links)
- [Mixed Link Examples](#mixed-link-examples)

## Local File Links

Links to files in the same directory or relative directories:

### Same Directory Links

- [Basic fixture](./basic.md) - Reference to the basic.md file in the same fixtures directory
- [With Mermaid diagrams](./with-mermaid.md) - Contains various mermaid diagram examples
- [With Math notation](./with-math.md) - Mathematical expressions and LaTeX syntax
- [With Code blocks](./with-code.md) - Multiple programming language examples

### Parent Directory Links

- [Project README](../README.md) - Link to the main README in the parent directory
- [Package configuration](../package.json) - Link to package.json
- [Project root information](../README.md) - Main project documentation

### Nested Directory Links

- [Sibling directory file](../src/main.ts) - Link to a TypeScript source file
- [Configuration file](../config/settings.json) - Link to configuration
- [Utilities module](../src/utils/helper.ts) - Link to utility functions

### Edge Cases in Path Names

- [File with spaces](./test file.md) - Link to a file with spaces in name
- [File with dashes](./test-fixture.md) - Link to a file with dashes
- [File with underscores](./test_fixture.md) - Link to a file with underscores
- [Deep nesting](../../grandparent/file.md) - Going up multiple directory levels

## HTTP and HTTPS Links

External links to websites and web resources:

### Search Engines

- [Google](https://www.google.com)
- [DuckDuckGo](https://duckduckgo.com)
- [Bing](https://www.bing.com)

### Developer Resources

- [MDN Web Docs](https://developer.mozilla.org)
- [Stack Overflow](https://stackoverflow.com)
- [GitHub](https://github.com)
- [npm Registry](https://www.npmjs.com)

### Documentation Sites

- [Node.js Documentation](https://nodejs.org/en/docs/)
- [Python Documentation](https://docs.python.org/3/)
- [Rust Book](https://doc.rust-lang.org/book/)
- [React Documentation](https://react.dev)

### Technical Blogs

- [Dev.to](https://dev.to)
- [Medium](https://medium.com)
- [Hacker News](https://news.ycombinator.com)

### Links with Query Parameters

- [Google Search Result](https://www.google.com/search?q=markdown+syntax)
- [GitHub Search](https://github.com/search?q=markdown+parser)
- [NPM Package Search](https://www.npmjs.com/search?q=markdown)

### Links with Fragments

- [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [Python Dictionary Methods](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)

## Anchor Links

Links to different sections within this document:

### Internal Navigation

- [Jump to Table of Contents](#table-of-contents)
- [Jump to HTTP Links section](#http-and-https-links)
- [Jump to Email Links section](#email-links)
- [Jump to Mixed Examples](#mixed-link-examples)

### Anchors to Subsections

- [Go to Developer Resources](#developer-resources)
- [Go to Search Engines](#search-engines)
- [Go to Technical Blogs](#technical-blogs)

## Email Links

Links for email communication:

- [Send email to support](mailto:support@example.com)
- [Report a bug](mailto:bugs@project.com)
- [General inquiries](mailto:info@example.com)
- [Sales contact](mailto:sales@company.com?subject=Inquiry)

### Email with Subject and Body

- [Contact with predefined subject](mailto:contact@example.com?subject=Website%20Inquiry)
- [Feedback email](mailto:feedback@example.com?subject=Feature%20Request&body=I%20would%20like%20to%20suggest...)

## Mixed Link Examples

### Paragraph with Multiple Links

This paragraph demonstrates how multiple link types can coexist. You can reference [local files](./basic.md) alongside [external websites](https://example.com), and even include [anchor links](#table-of-contents) and [email contact](mailto:contact@example.com) in the same text.

### Real-World Example

If you're building a markdown parser, you'll want to test:
1. Links to the [project repository](https://github.com/example/markdown-parser)
2. Documentation at [./docs/guide.md](./docs/guide.md)
3. Related projects in [../other-project/README.md](../other-project/README.md)
4. Email for questions at [help@example.com](mailto:help@example.com)
5. Specific documentation sections like [Parser Methods](#parser-methods) within this file

### Complex Real-World Scenario

When developing markdown steroids, you might encounter:

- Configuration files at [../config/markdown.json](../config/markdown.json)
- Test cases in [./test/cases.md](./test/cases.md)
- External specification at [CommonMark Spec](https://spec.commonmark.org/)
- Related local content at [#table-of-contents](#table-of-contents)
- Support contact [support@markdown-steroids.com](mailto:support@markdown-steroids.com)

## Links with Link Text Containing Special Characters

- [Link with **bold text**](https://example.com)
- [Link with *italic text*](./basic.md)
- [Link with `code` in it](../src/index.ts)
- [Link (with parentheses)](https://example.com/page)

## Additional Link Resources

For more information about markdown link syntax:
- [Markdown Guide - Links](https://www.markdownguide.org/basic-syntax/#links)
- Local guide at [./syntax-guide.md](./syntax-guide.md)
- CommonMark specification [here](https://spec.commonmark.org/0.30/#links-and-images)

## Conclusion

Understanding different link types is crucial for creating well-structured markdown documentation. Whether linking to [local files](./basic.md), [external resources](https://example.com), [document sections](#table-of-contents), or using [email links](mailto:info@example.com), proper link handling ensures your documentation is navigable and user-friendly.
