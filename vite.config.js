import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createLibraryMiddleware } from './server/library.mjs'

function connectLibrary(server) {
  const middleware = createLibraryMiddleware()
  server.middlewares.use(middleware)
  server.httpServer?.once('close', middleware.close)
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'hibr-library',
      configureServer: connectLibrary,
      configurePreviewServer: connectLibrary,
    },
  ],
})
