import { defineConfig } from 'vite';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

const fontDirectory = new URL('./src/assets/fonts/', import.meta.url);
const fontLicenses = {
  name: 'font-licenses',
  generateBundle() {
    for (const name of readdirSync(fontDirectory).filter(file => file.endsWith('-OFL.txt'))) {
      this.emitFile({
        type: 'asset',
        fileName: `font-licenses/${name}`,
        source: readFileSync(new URL(name, fontDirectory)),
      });
    }
  },
};

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [fontLicenses, ...(mode === 'color-preview' ? [{
    name: 'color-preview-pages',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' });
    },
    transformIndexHtml(html) {
      if (html.includes('<meta name="robots"')) return html;
      return html.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
    },
  }] : [])],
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
