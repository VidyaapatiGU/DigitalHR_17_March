import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    // vue3-easy-data-table 1.5.47 ships one missing CSS custom-property prefix.
    // Correct it before Vite's production CSS parser validates the stylesheet.
    {
      name: 'fix-easy-data-table-css-variable',
      enforce: 'pre',
      transform(source, id) {
        if (!id.includes('vue3-easy-data-table/dist/style.css')) return null
        return source.replaceAll('var(easy-table-body-row-font-color)', 'var(--easy-table-body-row-font-color)')
      },
    },
    vue(),
  ],
})
