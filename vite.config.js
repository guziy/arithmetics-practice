import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import {BootstrapVueNextResolver} from 'bootstrap-vue-next'

import { fileURLToPath, URL } from 'node:url'
//const path = require('path')


// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/arithmetics-practice/' : '/',
  plugins: [
    vue(),
    Components({
      resolvers: [BootstrapVueNextResolver()],
    }),
  ],
  //...
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
}))