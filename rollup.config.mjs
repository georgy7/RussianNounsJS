import terser from '@rollup/plugin-terser';
import babel from '@rollup/plugin-babel';
import resolve from '@rollup/plugin-node-resolve';
import fs from 'fs';

const production = !process.env.ROLLUP_WATCH;

const packageVersion = JSON.parse(fs.readFileSync('package.json', 'utf8')).version;

const licenseComment = "" +
    "/*!\n" +
    `  RussianNounsJS v${packageVersion}\n` +
    "  Copyright (c) 2011-2026 Georgy Ustinov\n" +
    "  Released under the MIT license\n" +
    "*/";

const getPlugins = (babelConfig, legacy) => [
  resolve(),
  babel({
    babelHelpers: 'bundled',
    extensions: ['.js'],
    ...babelConfig
  }),
  production && terser({
    format: {
      max_line_len: 120,
      preamble: licenseComment
    },
    ecma: (legacy ? 5 : 2015),
    ie8: !!legacy
  })
];

const configs = [
  {
    input: 'src/index.js',
    output: {
      file: 'dist/RussianNouns.mjs',
      format: 'esm',
      sourcemap: true
    },
    plugins: getPlugins({
      presets: [
        ['@babel/preset-env', {
          targets: {
            node: '14', browsers: 'last 1 version, not dead'
          },
          modules: false // important for tree-shaking
        }]
      ]
    })
  },
  {
    input: 'src/index.js',
    output: {
      file: 'dist/RussianNouns.cjs',
      format: 'cjs',
      sourcemap: true
    },
    plugins: getPlugins({
      presets: [
        ['@babel/preset-env', {
          targets: { node: '12' },
          modules: false
        }]
      ]
    })
  },

  // Self-contained script for browsers
  {
    input: 'src/index.js',
    output: {
      file: 'dist/RussianNouns.umd.js',
      format: 'umd',
      name: 'RussianNouns',
      sourcemap: true
    },
    plugins: getPlugins({
      presets: [
        ['@babel/preset-env', {
          targets: {
            browsers: 'last 2 versions, > 1%'
          },
          modules: false
        }]
      ]
    })
  },

  // For Duktape, MuJS and other ECMAScript 5 engines.
  // Use together with the core-js polyfill library.
  // This build also fits Espruino (require from Storage) with minimal polyfills.
  {
    input: 'src/index.js',
    output: {
      file: 'dist/RussianNouns.es5.js',
      format: 'iife',
      name: 'RussianNouns',
      sourcemap: true
    },
    plugins: getPlugins({
      assumptions: {
        setClassMethods: true,          // prototype.method = ... instead of defineProperty
        setPublicClassFields: true,     // this.field = ... instead of defineProperty
        setComputedProperties: true,    // assignment of computed properties instead of defineProperty
        noClassCalls: true,             // removes the code checking the use of the new operator
        iterableIsArray: true           // transforms for...of into old-fashioned loops
      },
      presets: [
        ['@babel/preset-env', {
          modules: false,
          // Do not include corejs and polyfills
          useBuiltIns: false,
          corejs: false,

          // Exclude the standard class transforms from the common preset
          exclude: [
            '@babel/plugin-transform-classes',
            '@babel/plugin-transform-class-properties'
          ]
        }]
      ],
      // Plug the classes transforms in separately in a local loose mode,
      // since the global loose mode would cancel the targeted assumptions,
      // leading, for example, to iterator usage, which would require an
      // extra polyfill and complicate loading the script on microcontrollers.
      plugins: [
        ['@babel/plugin-transform-class-properties', { loose: true }],
        ['@babel/plugin-transform-classes', { loose: true }]
      ]
    }, true)
  }
];

export default function() {
    const target = process.env.TARGET;

    if ('espruino' === target) {
        const ext = '.es5.js';
        const newExt = '.espruino.js';

        let config = configs.find(x => x['output']['file'].endsWith(ext));

        let fn = config['output']['file'];
        config['output']['file'] = fn.substring(0, fn.length - ext.length) + newExt;

        return [config];
    }

    return configs;
}
