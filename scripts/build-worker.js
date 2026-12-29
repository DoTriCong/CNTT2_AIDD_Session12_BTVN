import {cp, mkdir, readFile, readdir} from 'node:fs/promises';
import {build} from 'vite';

// The Worker can also serve the small Vite bundle without an asset binding.
const assets = {};
for (const path of ['index.html', ...(await readdir('dist/client/assets')).map(name => 'assets/' + name)]) {
  assets['/' + path] = await readFile('dist/client/' + path, 'utf8');
}
await build({
  configFile: false,
  define: {__CLIENT_ASSETS__: JSON.stringify(assets)},
  build: {
    target: 'es2022',
    outDir: 'dist/server',
    ssr: 'server/worker.js',
    rollupOptions: {output: {entryFileNames: 'index.js'}},
  },
});
await mkdir('dist/.openai', {recursive: true});
await cp('.openai/hosting.json', 'dist/.openai/hosting.json');
await cp('drizzle', 'dist/.openai/drizzle', {recursive: true});
