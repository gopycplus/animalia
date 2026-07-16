export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  '3xl': '40px',
  '4xl': '48px',
} as const

export const motion = {
  easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  durShort: '150ms',
  durLong: '250ms',
  transition: (props: string[]) =>
    props.map((p) => `${p} 150ms cubic-bezier(0.16, 1, 0.3, 1)`).join(', '),
} as const

export const radius = {
  sm: '6px',
  md: '8px',
  lg: '12px',
  xl: '16px',
} as const
