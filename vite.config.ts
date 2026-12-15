/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const THEME_COLOR = '#0f766e'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Bản mới được cài ngầm rồi kích hoạt ngay; thời điểm tải lại trang do src/app/useAppUpdate.ts quyết định.
      registerType: 'autoUpdate',
      // Logo ngân hàng được lưu sẵn cùng app để màn chọn ngân hàng và thẻ người nhận vẫn hiện logo khi offline.
      includeAssets: ['icons/apple-touch-icon.png', 'bank-logos/*.webp'],
      manifest: {
        name: 'WalletScanner – Sổ chi tiêu',
        short_name: 'WalletScanner',
        description: 'Quét VietQR, ghi chi tiêu và chuyển sang app ngân hàng.',
        lang: 'vi',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: THEME_COLOR,
        background_color: '#f8fafc',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
