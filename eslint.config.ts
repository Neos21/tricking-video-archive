import javascriptConfig from '@eslint/js';
import eslintReactPlugin from '@eslint-react/eslint-plugin';
import neosEslintPlugin from '@neos21/neos-eslint-plugin';
import { defineConfig } from 'eslint/config';
import importXPlugin from 'eslint-plugin-import-x';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import tailwindcssPlugin from 'eslint-plugin-tailwindcss';
import globals from 'globals';
import typescriptEslint from 'typescript-eslint';  // NOTE : 本プラグインが TypeScript v7 系に対応していないため TypeScript v7 系へのアップデートをしない

import type { Linter } from 'eslint';

/** ESLint 設定 */
export default defineConfig([
  // 検証しない除外ディレクトリ・ファイル
  {
    ignores: [
      'dist/**',
      'node_modules/**'
    ]
  },
  // ベースルール
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    plugins: {
      js: javascriptConfig,
      'import-x': importXPlugin
    },
    extends: ['js/recommended'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        project: true,
        tsconfigRootDir: import.meta.dirname
      }
    },
    rules: {
      'eqeqeq': [
        'error',
        'always',
        { null: 'ignore' }
      ],
      'import-x/order': [
        'error',
        {
          groups: [
            ['builtin', 'external'],
            ['internal'],
            ['parent', 'sibling', 'index'],
            ['type']
          ],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true }
        }
      ]
    }
  },
  // TypeScript 向けルール
  typescriptEslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/explicit-function-return-type': ['error', { allowIIFEs: true }]
    }
  },
  // プロジェクト固有ルール
  neosEslintPlugin.configs.recommended,
  // React 向けルール
  eslintReactPlugin.configs.recommended,
  // React Hooks 向けルール
  reactHooksPlugin.configs.flat.recommended,
  {
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/immutability': 'error'
    }
  },
  // Tailwind CSS 向けルール : プラグインの型定義と ESLint v10 の型の差異を吸収する
  tailwindcssPlugin.configs.recommended as unknown as Linter.Config,
  {
    settings: {
      tailwindcss: {
        cssConfigPath: './src/styles.css'
      }
    },
    rules: {
      'tailwindcss/classnames-order': 'warn',
      'tailwindcss/no-arbitrary-value': 'off',  // 幅などに数値を含めたクラス名を使いたいので切る
      'tailwindcss/no-custom-classname': [
        'warn',
        { whitelist: [
          'modal-open',  // daisyUI のクラスを許可する
          'table-videos', 'table-form', 'label-text'  // 独自クラスを許可する
        ] }
      ],
      'tailwindcss/no-contradicting-classname': 'warn'
    }
  }
]);
