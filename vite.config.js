import { defineConfig } from 'vite'

export default defineConfig({
  // Base path: '/' na Vercel e dev local, '/Ficha-dos-personagens/' no GitHub Pages
  base: process.env.GITHUB_PAGES ? '/Ficha-dos-personagens/' : '/',

  esbuild: {
    loader: 'jsx',
    jsx: 'automatic',
    include: /\.js$/,
    exclude: [],
  },

  optimizeDeps: {
    esbuildOptions: {
      jsx: 'automatic',
      loader: {
        '.js': 'jsx',
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: false, // Sem source maps em produção — impede leitura do código original
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,     // Remove console.log em produção
        drop_debugger: true,
        passes: 3,              // Mais passagens = mais compressão/ofuscação
        pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.warn'],
      },
      mangle: {
        toplevel: true,         // Ofusca nomes de funções/variáveis no nível global
        safari10: true,
      },
      format: {
        comments: false,        // Remove todos os comentários do bundle
      },
    },
    rollupOptions: {
      input: 'index.html',
      output: {
        // Nomes de arquivo com hash para cache busting e ofuscação de estrutura
        entryFileNames: 'assets/[hash].js',
        chunkFileNames: 'assets/[hash].js',
        assetFileNames: 'assets/[hash][extname]',
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-three': ['three'],
          'vendor-chart': ['chart.js'],
          'vendor-firebase': ['firebase/compat/app', 'firebase/compat/auth', 'firebase/compat/firestore', 'firebase/compat/storage'],
        },
      },
    },
  },

  // Permite que o Vite resolva import.meta.env nos arquivos JS
  envPrefix: 'VITE_',

  // No dev mode, serve na porta padrão
  server: {
    port: 5173,
  },
})
