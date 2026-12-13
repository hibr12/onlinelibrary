import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import { openPostgres } from '../backend/postgres.mjs'
import react from '@vitejs/plugin-react'
import { createLibraryMiddleware } from '../backend/library.mjs'

const frontendRoot = fileURLToPath(new URL('.', import.meta.url))
const projectRoot = fileURLToPath(new URL('..', import.meta.url))

function connectLibrary(server) {
  const { DATABASE_URL } = loadEnv(server.config.mode, server.config.envDir, 'DATABASE_URL')
  const middleware = createLibraryMiddleware(DATABASE_URL ? openPostgres(DATABASE_URL) : undefined)
  server.middlewares.use(middleware)
  server.httpServer?.once('close', middleware.close)
}

export default defineConfig({
  root: frontendRoot,
  envDir: projectRoot,
  server: { fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.library-data/**", "**/*.sqlite*"] } },
  plugins: [
    react(),
    {
      name: 'hibr-library',
      configureServer: connectLibrary,
      configurePreviewServer: connectLibrary,
    },
  ],
})
