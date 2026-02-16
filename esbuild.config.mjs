import * as esbuild from 'esbuild'

const isDev = process.env.NODE_ENV === 'development'

// Extension bundle (Node.js)
await esbuild.build({
  entryPoints: ['src/extension.ts'],
  outfile: 'dist/extension.js',
  bundle: true,
  platform: 'node',
  target: 'es2020',
  format: 'cjs',
  minify: !isDev,
  sourcemap: isDev,
  external: ['vscode', 'puppeteer'],
})

// Webview bundle (Browser)
await esbuild.build({
  entryPoints: ['webview/src/main.ts'],
  outfile: 'dist/webview.js',
  bundle: true,
  platform: 'browser',
  target: 'es2020',
  format: 'iife',
  minify: !isDev,
  sourcemap: isDev,
})

console.log('Build complete')
