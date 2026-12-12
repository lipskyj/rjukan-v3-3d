// my own bundle for the look fixes (item list L1-L4): same as vite.config.js, no public/ copy, own folder.
// vite, three and gsap come from C:\Dev\rjukan-light\node_modules (this repo has no node_modules); Spark (splat code) is not needed: the panorama is the default.
const NM = 'C:/Dev/rjukan-light/node_modules/';
export default { base: './', publicDir: false,
  resolve: { alias: [ { find: /^three\/addons\//, replacement: NM + 'three/examples/jsm/' }, { find: /^three$/, replacement: NM + 'three/build/three.module.js' }, { find: /^gsap$/, replacement: NM + 'gsap/index.js' } ] },
  build: { target: 'es2022', assetsInlineLimit: 4096, chunkSizeWarningLimit: 1500, modulePreload: false, outDir: 'raw/look-dist', emptyOutDir: true, rollupOptions: { external: ['@sparkjsdev/spark'] } } };
