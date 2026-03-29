import dotenv from 'dotenv'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa' // 1. Importe o plugin
import airtableHandler from './api/airtable.js'

dotenv.config({ path: '.env.local' })
dotenv.config()

function airtableDevApiPlugin() {
  return {
    name: 'airtable-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/airtable', async (req, res, next) => {
        try {
          const url = new URL(req.url || '/', 'http://localhost')
          req.query = Object.fromEntries(url.searchParams.entries())

          res.status = function (code) {
            res.statusCode = code
            return res
          }

          res.json = function (payload) {
            if (!res.headersSent) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
            }
            res.end(JSON.stringify(payload))
            return res
          }

          if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
            const chunks = []
            for await (const chunk of req) chunks.push(chunk)
            const raw = Buffer.concat(chunks).toString('utf8')
            req.body = raw ? JSON.parse(raw) : {}
          } else {
            req.body = {}
          }

          await airtableHandler(req, res)
        } catch (error) {
          next(error)
        }
      })
    }
  }
}

export default defineConfig({
  logLevel: 'error',
  plugins: [
    react(),
    airtableDevApiPlugin(),
    VitePWA({ // 2. Configure o PWA
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'Anadeise Personalizados',
        short_name: 'Anadeise',
        description: 'Anadeise Personalizados',
        theme_color: '#ffffff',
        icons: [
          {
            src: 'pwa-192x192.png', // Certifique-se de ter esses ícones na pasta /public
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
