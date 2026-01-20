import { TriangleAlert, X } from 'lucide-react'
import { cn } from '@/components/utils'

type ErrorBannerProps = {
  message: string
  onDismiss?: () => void
  className?: string
}

export const ErrorBanner = ({ message, onDismiss, className }: ErrorBannerProps) => (
  <div
    className={cn(
      'flex items-center gap-3 px-4 py-3',
      'bg-red-highlight-4 border border-red-highlight-2 rounded-lg',
      className,
    )}
  >
    <TriangleAlert className="w-5 h-5 text-red-highlight-1 shrink-0" aria-hidden="true" />
    <span className="flex-1 text-[14px] font-medium text-red-highlight-dark">{message}</span>
    {onDismiss && (
      <button
        type="button"
        onClick={onDismiss}
        className="p-1 text-red-highlight-1 hover:text-red-highlight-dark transition-colors cursor-pointer"
        aria-label="Dismiss error"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    )}
  </div>
)
