import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({ plugins: [react(), VitePWA({ registerType: 'autoUpdate', manifest: { name: 'Wayfarer Trip Planner', short_name: 'Wayfarer', description: 'Plan your trips and itineraries, even offline.', theme_color: '#527b64', background_color: '#f6f8f6', display: 'standalone', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }] }, workbox: { globPatterns: ['**/*.{js,css,html,svg,json}'], navigateFallback: '/index.html' } })] })
