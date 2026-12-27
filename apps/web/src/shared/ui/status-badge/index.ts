import { cva, type VariantProps } from 'class-variance-authority'

export { default as StatusBadge } from './StatusBadge.vue'

export const statusBadgeVariants = cva('共用的排版 class', {
  variants: {
    variant: {
      success: '綠色的 class',
      warning: '黃色的 class',
      danger: '紅色的 class',
    },
  },
})

export type StatusBadgeVariant = NonNullable<
  VariantProps<typeof statusBadgeVariants>['variant']
>