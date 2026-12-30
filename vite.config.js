import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Yeni bir paket kurulduğunda Vite bağımlılık önbelleğini yeniler. Sunucu
  // o sırada açıksa React'in iki ayrı kopyası yüklenebiliyor ve site
  // "Invalid hook call" hatasıyla bembeyaz açılıyor — atlas değil, bütün
  // sayfalar. Bu satır React'in her zaman tek kopya çözülmesini garanti eder.
  //
  // Yine de olursa: sunucuyu durdurup `npm run dev:temiz` ile başlatmak
  // önbelleği sıfırdan kurar.
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  plugins: [
    react(),
    VitePWA({
      // 'injectManifest' → kendi src/sw.js dosyamızı kullanırız (push event'leri
      // işlemek için gerekli). Varsayılan 'generateSW' stratejisi bunu desteklemez.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      // Kaydı src/main.jsx yönetir: böylece kurulu uygulama öne geldiğinde
      // ve bağlantı geri döndüğünde de sürüm kontrolü yapılabilir.
      injectRegister: false,
      injectManifest: {
        // Yeni service worker kurulumu, listelenen HER dosya tamamlanana kadar
        // etkinleşmez. Tüm atlasları, soru bankalarını ve pazarlama görsellerini
        // burada tutmak mobilde 50+ MB'lık atomik güncelleme oluşturuyordu.
        // Yalnız çevrimdışı açılış için gereken uygulama kabuğu önceden
        // saklanır; rota parçaları ihtiyaç anında normal ağ önbelleğine girer.
        maximumFileSizeToCacheInBytes: 7 * 1024 * 1024,
        globPatterns: [
          'index.html',
          'assets/index-*.{js,css}',
          'images/deniz/ucak.webp',
          'images/interface/social/sheet-*.webp',
          'images/interface/{dr-koc,point-coins,subject-*,badge-*,check,filter,photo}.webp',
        ],
      },
      registerType: 'autoUpdate',
      includeAssets: ['logo.png'],
      manifest: {
        name: 'Dr. Koç | Öğrenci Koçluk Platformu',
        short_name: 'Dr. Koç',
        description: 'Özel ders ve öğrenci koçluk platformu',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F3F7FC',
        theme_color: '#1460F5',
        lang: 'tr',
        // Uçak, Android’in maskeli simge için ayırdığı güvenli alana sığar.
        icons: [
          { src: '/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icon-512x512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      devOptions: {
        enabled: false, // dev sunucusunda PWA'yı devre dışı bırakır; sadece build'de aktif olur
        type: 'module',
      },
    }),
  ],
})
