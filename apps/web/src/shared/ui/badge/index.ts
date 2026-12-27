import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

export const badgeVariants = cva(
  'h-5 gap-1 rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive dark:bg-destructive/20',
        // 以下三個是專案自己加的，用 shadcn-vue CLI 更新 Badge 時要保留。
        // 狀態一律用 danger，不要用 destructive（shadcn 內建）：
        // destructive 在亮色主題的文字對比只有 3.97:1，不到 WCAG AA 的 4.5:1
        success: 'bg-emerald-800/10 text-emerald-800 dark:bg-emerald-300/20 dark:text-emerald-300',
        warning: 'bg-amber-800/10 text-amber-800 dark:bg-amber-300/20 dark:text-amber-300',
        danger: 'bg-red-700/10 text-red-700 dark:bg-red-300/20 dark:text-red-300',
        outline: 'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost: 'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)
export type BadgeVariants = VariantProps<typeof badgeVariants>
/** 給狀態對照表用；排除 null 和 undefined，對照表填到空值時才會編譯失敗 */
export type BadgeVariant = NonNullable<BadgeVariants['variant']>
