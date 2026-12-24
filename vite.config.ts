import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, minifySync, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

/* public/ is copied as is, so the hand-written engines are minified on their way into dist. */
function minifyEngines(): Plugin {
  let out = ''
  return {
    name: 'minify-engines',
    apply: 'build',
    configResolved(c) { out = path.resolve(c.root, c.build.outDir, 'engines') },
    closeBundle() {
      for (const f of ['intro-stage.js', 'legacy.js', 'drive.js']) {
        const file = path.join(out, f)
        if (!fs.existsSync(file)) continue
        const { code, errors } = minifySync(f, fs.readFileSync(file, 'utf8'), { module: false })
        if (errors.length || !code) throw new Error(`could not minify ${f}: ${errors[0]?.message}`)
        fs.writeFileSync(file, code)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), minifyEngines()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
})
