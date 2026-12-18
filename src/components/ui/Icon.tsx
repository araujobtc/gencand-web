import type { ComponentProps, CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'

type IconProps = {
  icon: LucideIcon
  size?: number
  color?: string
  strokeWidth?: number
  decorative?: boolean
} & Omit<ComponentProps<'svg'>, 'color'>

export function Icon({
  icon: IconComponent,
  size = 20,
  color = 'currentColor',
  strokeWidth = 2,
  decorative = true,
  style: customStyle,
  ...props
}: IconProps) {
  const style: CSSProperties = { flexShrink: 0, ...customStyle }

  return (
    <IconComponent
      {...props}
      aria-hidden={decorative ? true : undefined}
      color={color}
      size={size}
      strokeWidth={strokeWidth}
      style={style}
    />
  )
}
