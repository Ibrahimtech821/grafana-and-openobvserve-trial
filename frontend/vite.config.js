import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.OTEL_PROXY_TARGET || 'http://localhost:4318'
  const rawAuth = env.OTEL_PROXY_AUTH?.trim()
  const authHeader = rawAuth
    ? /^Basic\s+/i.test(rawAuth) ? rawAuth : `Basic ${rawAuth}`
    : undefined

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/v1': {
          target,
          changeOrigin: true,
          ...(authHeader
            ? { headers: { Authorization: authHeader } }
            : {}),
        },
      },
    },
  }
})