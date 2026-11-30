import { defineConfig } from 'vite'

// Build 100% local: caminhos relativos (base './') para o dist funcionar
// servido de qualquer pasta pelo `vite preview` ou outro servidor estático.
// Nenhum recurso externo é referenciado (fontes via @fontsource).
export default defineConfig({
  base: './',
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0, // assets sempre como arquivo (fácil de auditar no dist)
    chunkSizeWarningLimit: 800,
    // Duas páginas: o palco (index.html) e a central privada de defesa
    // (controle.html), mesma origem para o BroadcastChannel.
    rolldownOptions: {
      input: { palco: 'index.html', controle: 'controle.html' },
    },
  },
})
