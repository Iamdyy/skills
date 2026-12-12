/**
 * Repositories to clone into `sources/` (git-ignored, see `scripts/cli.ts`) and generate skills from
 */
export const sources = {
  vue: 'https://github.com/vuejs/docs',
  vite: 'https://github.com/vitejs/vite',
  unocss: 'https://github.com/unocss/unocss',
  pnpm: 'https://github.com/pnpm/pnpm.io',
  pinia: 'https://github.com/vuejs/pinia',
  vitest: 'https://github.com/vitest-dev/vitest',
}

/**
 * Skills adapted from the upstream collection and maintained by DYY
 */
export const manual = [
  'dyy-workflow',
  'dyy-create-pr',
  'dyy-dispatcher',
  'dyy-query',
  'dyy-review',
  'dyy-simplify',
  'dyy-upgrade-deps',
]
