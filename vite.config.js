import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    uni(),
  ],
  define: {
    // 开发模式用本地地址，生产构建用线上地址
    __API_BASE__: JSON.stringify(
      process.env.NODE_ENV === 'production'
        ? 'https://tire.shengjupay.com'
                : 'https://tire.shengjupay.com'
        // : 'http://localhost:8080'
    ),
  },
})
