import type { ReactNode } from 'react'
import { Typography } from '@/components/ui'

type FormFieldRowProps = {
  label: string
  children: ReactNode
  disabled?: boolean
  onFocus?: () => void
}

export const FormFieldRow = ({ label, children, disabled = false, onFocus }: FormFieldRowProps) => (
  // biome-ignore lint/a11y/noStaticElementInteractions: onFocus captures events bubbling from child inputs
  <div
    className={`flex items-start py-4 border-b border-gray-5 last:border-b-0 ${
      disabled ? 'opacity-50' : ''
    }`}
    onFocus={onFocus}
    // biome-ignore lint/a11y/noNoninteractiveTabindex: tabIndex added for focus handling
    tabIndex={0}
  >
    <div className="w-[175px] shrink-0">
      <Typography variant="h7" className="text-gray-1">
        {label}
      </Typography>
    </div>
    <div className="flex-1">{children}</div>
  </div>
)
