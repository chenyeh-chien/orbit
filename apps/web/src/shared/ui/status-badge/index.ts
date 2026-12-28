import { cva, type VariantProps } from 'class-variance-authority'

export { default as StatusBadge } from './StatusBadge.vue'

// class 要完整寫出，Tailwind 只掃描原始碼文字，拼接的名稱不會產生樣式
export const statusBadgeVariants = cva('flex shrink-0 items-center gap-1.5 whitespace-nowrap', {
  variants: {
    variant: {
      success: 'text-success',
      warning: 'text-warning',
      danger: 'text-danger',
    },
  },
})

export type StatusBadgeVariant = NonNullable<VariantProps<typeof statusBadgeVariants>['variant']>
