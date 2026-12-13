import { defineConfig, loadEnv } from 'vite'
import { openPostgres } from './server/postgres.mjs'
import react from '@vitejs/plugin-react'
import { createLibraryMiddleware } from './server/library.mjs'

function connectLibrary(server) {
  const { DATABASE_URL } = loadEnv(server.config.mode, server.config.envDir, 'DATABASE_URL')
  const middleware = createLibraryMiddleware(DATABASE_URL ? openPostgres(DATABASE_URL) : undefined)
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
