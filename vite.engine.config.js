// the complete engine bundle of the final src/ for staging (R6, round 3): same as vite.look.config.js but WITH Spark (the `?atlas=splat` mode), publicDir false, output raw/engine-dist.
// vite, three and gsap come from C:\Dev\rjukan-light\node_modules (this repo has no node_modules). @sparkjsdev/spark is not installed anywhere as a package on this PC; the only copy is the
// prebuilt module C:\Dev\rjukan-playground\work\spark.js (spark.module.min.js, 2.85 MB, 18 Nov 2026, imports three), used here as the package.
const NM = 'C:/Dev/rjukan-light/node_modules/';
export default { base: './', publicDir: false,
  resolve: { alias: [ { find: /^three\/addons\//, replacement: NM + 'three/examples/jsm/' }, { find: /^three$/, replacement: NM + 'three/build/three.module.js' }, { find: /^gsap$/, replacement: NM + 'gsap/index.js' }, { find: /^@sparkjsdev\/spark$/, replacement: 'C:/Dev/rjukan-playground/work/spark.js' } ] },
  build: { target: 'es2022', assetsInlineLimit: 4096, chunkSizeWarningLimit: 3000, modulePreload: false, outDir: 'raw/engine-dist', emptyOutDir: true } };
