import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The local material library: texture sets on this computer, converted by tools/texlib/local.py into local/materials
// (which .gitignore keeps out of the repository). They may not be redistributable (Megascans), so the dev server serves
// them (at <base>materials/local/), and nothing else does: they're outside public/, so never in the build.
function localLibrary()
{
    const root = fileURLToPath(new URL('./local/materials/', import.meta.url))
    const types = { '.json': 'application/json', '.mtlx': 'application/xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
                    '.png': 'image/png' }
    return {
        name: 'openpbr-local-library',
        apply: 'serve',
        configureServer(server)
        {
            server.middlewares.use(server.config.base + 'materials/local', (req, res) =>
            {
                const notFound = () => { res.statusCode = 404; res.end() }
                let file
                try { file = path.join(root, decodeURIComponent(req.url.split('?')[0])) }
                catch { return notFound() }
                const type = types[path.extname(file).toLowerCase()]
                if (!file.startsWith(root) || !type) return notFound() // (only files of the library's kinds, in it)
                fs.stat(file, (err, st) =>
                {
                    if (err || !st.isFile()) return notFound() // (no library: the viewer goes without it)
                    res.setHeader('Content-Type', type)
                    res.setHeader('Content-Length', st.size)
                    res.setHeader('Cache-Control', 'no-cache')
                    fs.createReadStream(file).pipe(res)
                })
            })
        },
    }
}

// https://vitejs.dev/config/
export default defineConfig({
    base: '/OpenPBR-viewer/',
    plugins: [localLibrary()],
    server: { watch: { ignored: ['**/local/**'] } },
    // (three-mesh-bvh is not pre-bundled, so that its BVH-building web worker resolves)
    optimizeDeps: { exclude: ['three-mesh-bvh'] },
    worker: { format: 'es' },
    build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
})
