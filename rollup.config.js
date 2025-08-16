import { nodeResolve } from '@rollup/plugin-node-resolve';
import copy from 'rollup-plugin-copy';

export default [
  // UMD build
  {
    input: 'src/index.js',
    output: {
      file: 'dist/tc-tree-view.js',
      format: 'umd',
      name: 'TCTreeView',
      exports: 'named'
    },
    plugins: [
      nodeResolve(),
      copy({
        targets: [
          { src: 'src/types.d.ts', dest: 'dist', rename: 'index.d.ts' },
          { src: 'example.html', dest: 'dist' }
        ]
      })
    ]
  },
  // ES Module build
  {
    input: 'src/index.js',
    output: {
      file: 'dist/tc-tree-view.esm.js',
      format: 'es'
    },
    plugins: [
      nodeResolve()
    ]
  }
];
