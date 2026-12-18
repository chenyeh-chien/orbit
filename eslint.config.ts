import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginVitest from '@vitest/eslint-plugin'
import pluginPlaywright from 'eslint-plugin-playwright'
import skipFormatting from 'eslint-config-prettier/flat'

// 整個 monorepo 共用一份 flat config，從根目錄執行 `pnpm lint` 一次檢查所有 package。
export default defineConfigWithVueTs(
  {
    name: 'orbit/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },

  globalIgnores([
    '**/dist/**',
    '**/coverage/**',
    '**/playwright-report/**',
    '**/test-results/**',
    '**/.wrangler/**',
    'apps/worker/worker-configuration.d.ts',
  ]),

  ...pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,

  {
    name: 'orbit/project-rules',
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'vue/no-v-html': 'error',
      // 介面要求但用不到的參數以 _ 開頭標示（與 tsc 的 noUnusedParameters 行為一致）
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
    },
  },

  {
    ...pluginVitest.configs.recommended,
    files: ['**/src/**/*.test.ts'],
  },

  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['apps/web/e2e/**/*.spec.ts'],
  },

  skipFormatting,
)
