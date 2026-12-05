import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'color-preview' ? [{
    name: 'color-preview-pages',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' });
    },
    transformIndexHtml(html) {
      if (html.includes('<meta name="robots"')) return html;
      return html.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
    },
  }] : [],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        impressum: fileURLToPath(new URL('./impressum.html', import.meta.url)),
        datenschutz: fileURLToPath(new URL('./datenschutz.html', import.meta.url)),
        ...(mode === 'color-preview' ? {
          colorPreview: fileURLToPath(new URL('./preview/background-compare.html', import.meta.url)),
        } : {}),
      },
    },
  },
}));
