import { ChevronDown, Loader, TriangleAlert } from 'lucide-react'
import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
} from 'react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/components/utils'

type AccordionSelectProps = {
  label: string
  value?: ReactNode
  placeholder: string
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onFocus?: () => void
  children: ReactNode
  disabled?: boolean
  isLoading?: boolean
  error?: string | null
  loadingText?: string
  validationError?: string
  onClearValidationError?: () => void
}

export const AccordionSelect = ({
  label,
  value,
  placeholder,
  isOpen,
  onToggle,
  onClose,
  onFocus,
  children,
  disabled = false,
  isLoading = false,
  error = null,
  loadingText = 'Loading...',
  validationError,
  onClearValidationError,
}: AccordionSelectProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isFocused, setIsFocused] = useState(false)

  const canExpand = !isLoading && !error

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = ({ target }: MouseEvent) => {
      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // When accordion closes while focused, return focus to trigger button
  // This ensures proper blur/focus flow when clicking another field
  useEffect(() => {
    if (!isOpen && isFocused) {
      triggerRef.current?.focus()
    }
  }, [isOpen, isFocused])

  // Clear validation error when accordion is opened (user is actively selecting)
  useEffect(() => {
    if (isOpen && validationError) {
      onClearValidationError?.()
    }
  }, [isOpen, validationError, onClearValidationError])

  const handleTriggerClick = () => {
    if (disabled || !canExpand) return
    onToggle()
  }

  const handleTriggerKeyDown = ({ key, preventDefault }: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled || !canExpand) return
    if (key === 'Enter' || key === ' ') {
      preventDefault()
      onToggle()
    }
  }

  const handleFocus = () => {
    setIsFocused(true)
    onFocus?.()
  }

  const handleContainerBlur = (event: ReactFocusEvent) => {
    if (!document.hasFocus()) return
    // Keep focus if moving to another element within the accordion container
    if (event.relatedTarget instanceof Node && containerRef.current?.contains(event.relatedTarget))
      return
    setIsFocused(false)
  }

  const renderRightIcon = () => {
    if (isLoading) return <Loader className="w-4 h-4 text-blue-5 animate-spin" />
    if (error) return <TriangleAlert className="w-4 h-4 text-red-highlight-1" />
    return (
      <ChevronDown
        className={cn(
          'w-4 h-4 text-blue-1 transition-transform duration-200',
          isOpen && 'rotate-180',
        )}
      />
    )
  }

  const renderContent = () => {
    if (isLoading) return <span className="text-[16px] font-medium text-blue-5">{loadingText}</span>
    if (error) return <span className="text-[16px] font-medium text-red-highlight-1">{error}</span>
    if (value) return value
    return <span className="text-[16px] font-medium text-blue-1">{placeholder}</span>
  }

  const isExpanded = isOpen && canExpand
  // Show validation error only when collapsed (hide when expanded as user is selecting)
  const showValidationError = !!validationError && !isExpanded

  return (
    <div
      ref={containerRef}
      className={cn(
        'rounded-[12px] overflow-hidden',
        'bg-white/40 border border-blue-5-transparency-15',
        'transition-all duration-300',
        !disabled && !isExpanded && 'hover:bg-white',
        isFocused && 'shadow-[0_4px_20px_0_rgba(104,129,153,0.3),0_0_40px_0_rgba(104,129,153,0.3)]',
        disabled && 'opacity-50',
      )}
      onBlurCapture={handleContainerBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isExpanded}
        aria-haspopup="listbox"
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        onFocus={handleFocus}
        disabled={disabled}
        className={cn(
          'w-full flex flex-col',
          showValidationError ? 'h-[106px]' : 'h-[80px]',
          'pt-[20px] pb-[15px] px-[25px]',
          'focus:outline-none',
          'text-left',
          'transition-all duration-200',
          disabled || !canExpand ? 'cursor-not-allowed' : 'cursor-pointer',
        )}
      >
        <div className="flex items-start w-full">
          <div className="w-[175px] shrink-0 h-[40px] flex items-center">
            <span className="text-[20px] leading-[21px] font-semibold text-blue-1">{label}</span>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between h-[40px]">
              <div className="flex items-center h-full">{renderContent()}</div>
              <div className="flex items-center h-full">{renderRightIcon()}</div>
            </div>

            {showValidationError && (
              <div
                className="flex items-center mt-1.5 animate-in fade-in duration-150"
                style={{ animationDelay: '200ms', animationFillMode: 'backwards' }}
              >
                <span className="text-[12px] font-medium text-red-highlight-1">
                  {validationError}
                </span>
              </div>
            )}
          </div>
        </div>
      </button>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: Focus management, not user interaction */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          isExpanded ? 'max-h-[665px]' : 'max-h-0',
        )}
        // Prevent Tab focus on hidden content when collapsed
        inert={!isExpanded ? true : undefined}
        onMouseDown={(event) => {
          // preventDefault keeps focus on trigger button when clicking empty areas
          // Only prevent default for clicks on non-interactive elements (empty areas)
          // This keeps focus on the trigger button
          if (
            event.target === event.currentTarget ||
            !(event.target instanceof HTMLElement && event.target.closest('button, input'))
          ) {
            event.preventDefault()
          }
        }}
      >
        <div className="pl-[200px] pr-[25px]">{children}</div>
      </div>
    </div>
  )
}
