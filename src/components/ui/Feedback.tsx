import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

export type FeedbackVariant = 'success' | 'error' | 'warning' | 'info'

type FeedbackProps = {
  variant?: FeedbackVariant
  title?: string
  children: ReactNode
}

const feedbackIcons: Record<FeedbackVariant, LucideIcon> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

export function Feedback({
  variant = 'info',
  title,
  children,
}: FeedbackProps) {
  const role = variant === 'error' ? 'alert' : 'status'

  return (
    <div className={`feedback feedback--${variant}`} role={role}>
      <Icon icon={feedbackIcons[variant]} size={20} />
      <div className="feedback__body">
        {title && <strong className="feedback__title">{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  )
}
