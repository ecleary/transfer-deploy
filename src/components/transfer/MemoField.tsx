import type { ChangeEvent } from 'react'
import { useRef, useState } from 'react'
import { cn } from '@/components/utils'

const MAX_MEMO_LENGTH = 256

type MemoFieldProps = {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  onFocus?: () => void
  error?: string
}

export const MemoField = ({
  value,
  onChange,
  disabled = false,
  onFocus,
  error,
}: MemoFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isFocused, setIsFocused] = useState(false)

  const isOverLimit = value.length > MAX_MEMO_LENGTH
  // Length error takes priority over external error
  const hasError = isOverLimit || !!error

  const handleChange = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => onChange(value)

  const handleFocus = () => {
    setIsFocused(true)
    onFocus?.()
  }

  const handleBlur = () => {
    if (!document.hasFocus()) return
    setIsFocused(false)
  }

  const handleContainerClick = () => {
    if (!disabled) {
      inputRef.current?.focus()
    }
  }

  const handleContainerMouseDown = (event: React.MouseEvent) => {
    // Prevent blur when clicking non-input areas within the field
    if (event.target instanceof HTMLElement && !event.target.closest('input')) {
      event.preventDefault()
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Click focuses input, mouseDown prevents blur
    // biome-ignore lint/a11y/useKeyWithClickEvents: Keyboard users Tab to input directly
    <div
      className={cn(
        'flex flex-col pt-[20px] pb-[15px] px-[25px] rounded-[12px]',
        hasError ? 'h-[106px]' : 'h-[80px]',
        'bg-white/40 border border-blue-5-transparency-15',
        'transition-all duration-200',
        !disabled && 'hover:bg-white cursor-pointer',
        isFocused && 'shadow-[0_4px_20px_0_rgba(104,129,153,0.3),0_0_40px_0_rgba(104,129,153,0.3)]',
        disabled && 'opacity-50 cursor-not-allowed',
      )}
      onClick={handleContainerClick}
      onMouseDown={handleContainerMouseDown}
    >
      <div className="flex items-start">
        <div className="w-[175px] shrink-0 h-[40px] flex items-center">
          <span className="text-[20px] leading-[21px] font-semibold text-blue-1">Memo</span>
        </div>

        <div className="flex-1">
          <div
            className={cn(
              'flex items-center h-[40px] px-3',
              'border rounded-[9px] bg-transparent',
              isFocused ? 'border-gray-1' : 'border-blue-5-transparency-30',
              hasError && 'border-red-highlight-1',
            )}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Enter a memo"
              value={value}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              disabled={disabled}
              className={cn(
                'flex-1 bg-transparent outline-none',
                'text-[16px] font-medium text-blue-1',
                'placeholder:text-gray-1',
              )}
            />
          </div>

          {hasError && (
            <div
              className="flex items-center justify-between mt-1.5 animate-in fade-in duration-150"
              style={{ animationDelay: '200ms', animationFillMode: 'backwards' }}
            >
              <span className="text-[12px] font-medium text-red-highlight-1">
                {isOverLimit ? 'Memo exceeds maximum length' : error}
              </span>
              {isOverLimit && (
                <span className="text-[12px] font-medium text-red-highlight-1">
                  {value.length}/{MAX_MEMO_LENGTH}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
