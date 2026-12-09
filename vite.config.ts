import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { devApi } from './dev/api.ts';

/** Vite 設定 */
export default defineConfig({
  // `index.html` を `src/` 配下に置くために `root` と `publicDir` を調整する
  root: 'src',
  publicDir: '../public',
  // GitHub Pages の URL パスに合わせてベースを指定する
  base: '/tricking-video-archive/',
  // ビルド資材を `dist/` 直下に固定ファイル名で配置するよう調整する
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsDir: '',
    cssCodeSplit: false,
    rolldownOptions: {
      output: {
        entryFileNames: 'scripts.js',
        chunkFileNames: '[name]-[hash].js',
        assetFileNames: asset => asset.names.some(name => name.endsWith('.css')) ? 'styles.css' : '[name]-[hash][extname]'
      }
    }
  },
  plugins: [
    react(),
    tailwindcss(),
    // 開発サーバ起動時のみ有効になる API サーバ
    devApi()
  ]
});
