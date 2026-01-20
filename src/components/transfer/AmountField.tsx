import { Circle, DollarSign, Loader } from 'lucide-react'
import type { ChangeEvent, RefObject } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { formatUnits } from 'viem'
import { type Asset, getNativeTokenForNetwork } from '@/api'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui'
import { cn } from '@/components/utils'
import { useFee, usePrice } from '@/hooks'
import { formatWithSeparators, isValidDecimalInput, removeFormatting, usdToToken } from '@/utils'
import type { FromSelection } from './FromSelector'

const DEFAULT_TOKEN_DECIMALS = 18
const USD_DECIMAL_PLACES = 2
const MAX_ERROR_DISPLAY_DECIMALS = 6

type InputMode = 'token' | 'usd'

type AmountFieldProps = {
  tokenAmount: string
  onTokenAmountChange: (value: string) => void
  selectedAsset: Asset | null
  selectedFrom: FromSelection | null
  disabled?: boolean
  onFocus?: () => void
  error?: string
  onValidationChange?: (hasError: boolean) => void
}

export const AmountField = ({
  tokenAmount,
  onTokenAmountChange,
  selectedAsset,
  selectedFrom,
  disabled = false,
  onFocus,
  error,
  onValidationChange,
}: AmountFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [hasImageError, setHasImageError] = useState(false)
  const [inputMode, setInputMode] = useState<InputMode>('token')
  const [displayValue, setDisplayValue] = useState('')
  // Track the actual token value locally to avoid stale closure issues when toggling modes
  const [localTokenValue, setLocalTokenValue] = useState(0)

  const { data: fee, isLoading: feeLoading, error: feeError } = useFee(selectedAsset?.id)
  const { data: price } = usePrice(selectedAsset?.coinGeckoId)

  const nativeToken = useMemo(
    () => (selectedAsset ? getNativeTokenForNetwork(selectedAsset.networkId) : undefined),
    [selectedAsset],
  )

  const balance = selectedFrom?.balance ?? '0'
  const decimals = selectedAsset?.decimals ?? DEFAULT_TOKEN_DECIMALS
  const nativeDecimals = nativeToken?.decimals ?? DEFAULT_TOKEN_DECIMALS

  const balanceFormatted = formatUnits(BigInt(balance), decimals)
  const balanceNumber = Number(balanceFormatted)

  const feeFormatted = fee ? formatUnits(BigInt(fee), nativeDecimals) : '0'

  // Check if selected asset is the native token (fee deducted from same balance)
  const isNativeToken = selectedAsset?.id.endsWith('/native') ?? false

  // Available amount: only subtract fee if transferring the native token
  // For non-native tokens, fee is paid in native token, so full balance is available
  // Use BigInt arithmetic for precision, then convert to Number for display
  const availableRaw = isNativeToken ? BigInt(balance) - BigInt(fee ?? '0') : BigInt(balance)
  const availableAmount = Number(formatUnits(availableRaw > 0n ? availableRaw : 0n, decimals))

  // USD values are for display only — float precision is acceptable (rounded for display)
  const availableUsd = price ? availableAmount * price : 0

  const tokenAmountNumber = Number(tokenAmount) || 0

  // Sync display value when token value changes externally or mode switches
  // Note: isFocused is intentionally NOT in deps - we don't want this to run when
  // focus changes, only when the actual data changes. The isFocused check inside
  // prevents overwriting user input while they're typing.
  // biome-ignore lint/correctness/useExhaustiveDependencies: isFocused intentionally omitted to prevent effect running on blur
  useEffect(() => {
    if (isFocused) return // Don't update while user is typing

    // Sync local token value with prop (for form resets, etc.)
    setLocalTokenValue(tokenAmountNumber)

    if (inputMode === 'token') {
      setDisplayValue(tokenAmountNumber ? formatWithSeparators(tokenAmountNumber, decimals) : '')
    } else if (price) {
      const usdEquivalent = tokenAmountNumber * price
      setDisplayValue(
        usdEquivalent
          ? formatWithSeparators(usdEquivalent, USD_DECIMAL_PLACES, USD_DECIMAL_PLACES)
          : '',
      )
    }
  }, [tokenAmountNumber, inputMode, price, decimals])

  const handleModeToggle = useCallback(() => {
    if (!price) return // Can't toggle without price data

    if (inputMode === 'token') {
      // Switching to USD mode: convert current token value to USD for display
      // Read from input to get the latest user-entered value
      const currentDisplayValue = inputRef.current?.value ?? ''
      const cleanValue = removeFormatting(currentDisplayValue)
      const tokenValue = Number(cleanValue) || 0
      // Store the current token value before switching
      setLocalTokenValue(tokenValue)
      const usdEquivalent = tokenValue * price
      setInputMode('usd')
      // Don't add thousand separators while focused - formatting happens on blur
      if (isFocused) {
        setDisplayValue(usdEquivalent ? usdEquivalent.toFixed(USD_DECIMAL_PLACES) : '')
      } else {
        setDisplayValue(
          usdEquivalent
            ? formatWithSeparators(usdEquivalent, USD_DECIMAL_PLACES, USD_DECIMAL_PLACES)
            : '',
        )
      }
    } else {
      // Switching back to token mode: use localTokenValue (stored before switching to USD)
      // This avoids precision loss from USD → token conversion
      setInputMode('token')
      // Don't add thousand separators while focused - formatting happens on blur
      if (isFocused) {
        setDisplayValue(localTokenValue ? String(localTokenValue) : '')
      } else {
        setDisplayValue(localTokenValue ? formatWithSeparators(localTokenValue, decimals) : '')
      }
    }
  }, [inputMode, price, decimals, localTokenValue, isFocused])

  const handleMaxClick = useCallback(() => {
    if (disabled || !fee) return
    const maxAmount = BigInt(balance) - BigInt(fee)
    if (maxAmount <= 0n) {
      onTokenAmountChange('0')
      setDisplayValue('0')
      setLocalTokenValue(0)
    } else {
      const maxTokenValue = formatUnits(maxAmount, decimals)
      const maxTokenNum = Number(maxTokenValue)
      onTokenAmountChange(maxTokenValue)
      setLocalTokenValue(maxTokenNum)

      if (inputMode === 'usd' && price) {
        const maxUsd = maxTokenNum * price
        setDisplayValue(formatWithSeparators(maxUsd, USD_DECIMAL_PLACES, USD_DECIMAL_PLACES))
      } else {
        setDisplayValue(formatWithSeparators(maxTokenNum, decimals))
      }
    }
  }, [disabled, fee, balance, decimals, onTokenAmountChange, inputMode, price])

  const handleInputChange = useCallback(
    ({ target: { value: inputValue } }: ChangeEvent<HTMLInputElement>) => {
      const cleanValue = removeFormatting(inputValue)

      if (cleanValue === '') {
        onTokenAmountChange('')
        setDisplayValue('')
        setLocalTokenValue(0)
        return
      }

      const maxDecimals = inputMode === 'usd' ? USD_DECIMAL_PLACES : decimals

      if (!isValidDecimalInput(cleanValue, maxDecimals)) {
        return // Invalid input, don't update
      }

      setDisplayValue(cleanValue)

      // Update token value (source of truth)
      if (inputMode === 'usd' && price) {
        const usdNum = Number(cleanValue) || 0
        const tokenValue = usdToToken(usdNum, price, decimals)
        const tokenNum = Number(tokenValue) || 0
        onTokenAmountChange(tokenValue)
        setLocalTokenValue(tokenNum)
      } else {
        onTokenAmountChange(cleanValue)
        setLocalTokenValue(Number(cleanValue) || 0)
      }
    },
    [inputMode, decimals, price, onTokenAmountChange],
  )

  const handleFocus = useCallback(() => {
    setIsFocused(true)
    onFocus?.()
    setDisplayValue((prev) => removeFormatting(prev))
  }, [onFocus])

  const handleBlur = useCallback(() => {
    if (!document.hasFocus()) return

    setIsFocused(false)

    // Read directly from input to avoid stale closure state
    const currentValue = inputRef.current?.value ?? ''
    const cleanValue = removeFormatting(currentValue)
    const numValue = Number(cleanValue) || 0

    if (numValue === 0) {
      setDisplayValue('')
      return
    }

    const maxDecimals = inputMode === 'usd' ? USD_DECIMAL_PLACES : decimals
    const minDecimals = inputMode === 'usd' ? USD_DECIMAL_PLACES : 0
    setDisplayValue(formatWithSeparators(numValue, maxDecimals, minDecimals))
  }, [inputMode, decimals])

  // Use localTokenValue for validation to avoid precision loss from USD → token conversion
  // localTokenValue is the source of truth for the actual token amount
  const currentTokenAmount = localTokenValue

  // Validation - use local currentTokenAmount for immediate response
  const isOverBalance = currentTokenAmount > balanceNumber
  const isOverAvailable = currentTokenAmount > availableAmount
  // Error state for input border - includes validation errors, fee loading errors, and external errors
  const hasInputError =
    (displayValue !== '' && (isOverBalance || isOverAvailable)) || !!feeError || !!error

  // Report validation state changes to parent
  useEffect(() => {
    onValidationChange?.(hasInputError)
  }, [hasInputError, onValidationChange])

  // Can toggle between token and USD modes only if price data is available
  const canToggleMode = !!price

  const handleContainerClick = () => {
    if (!disabled) {
      inputRef.current?.focus()
    }
  }

  const handleContainerMouseDown = (event: React.MouseEvent) => {
    // Prevent blur when clicking non-interactive areas within the field
    if (event.target instanceof HTMLElement && !event.target.closest('input, button')) {
      event.preventDefault()
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Click focuses input, mouseDown prevents blur
    // biome-ignore lint/a11y/useKeyWithClickEvents: Keyboard users Tab to input directly
    <div
      className={cn(
        'flex flex-col h-[136px] py-[15px] px-[25px] rounded-[12px] overflow-visible',
        'bg-white/40 border border-blue-5-transparency-15',
        'transition-all duration-200',
        !disabled && 'hover:bg-white cursor-pointer',
        isFocused && 'shadow-[0_4px_20px_0_rgba(104,129,153,0.3),0_0_40px_0_rgba(104,129,153,0.3)]',
        disabled && 'opacity-50 cursor-not-allowed',
      )}
      onClick={handleContainerClick}
      onMouseDown={handleContainerMouseDown}
    >
      <AmountInputRow
        inputRef={inputRef}
        displayValue={displayValue}
        selectedAsset={selectedAsset}
        disabled={disabled}
        isFocused={isFocused}
        hasInputError={hasInputError}
        hasImageError={hasImageError}
        feeLoading={feeLoading}
        fee={fee}
        inputMode={inputMode}
        onInputChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onMaxClick={handleMaxClick}
        onImageError={() => setHasImageError(true)}
      />

      <AvailableBalanceRow
        price={price}
        availableUsd={availableUsd}
        availableAmount={availableAmount}
        symbol={selectedAsset?.symbol}
        inputMode={inputMode}
        canToggle={canToggleMode}
        onToggle={handleModeToggle}
        disabled={disabled}
        isLoading={feeLoading}
        hasError={!!feeError}
        isOverBalance={isOverBalance}
        isOverAvailable={isOverAvailable}
        hasSource={!!selectedFrom}
        missingAmount={tokenAmountNumber - availableAmount}
        decimals={decimals}
        externalError={error}
      />

      <div className="border-t border-gray-4 pt-[8px] mt-[10px]">
        <FeeDisplayRow
          feeLoading={feeLoading}
          feeError={!!feeError}
          fee={fee}
          feeFormatted={feeFormatted}
          symbol={nativeToken?.symbol}
        />
      </div>
    </div>
  )
}

type AssetBadgeProps = {
  asset: Asset
  hasImageError: boolean
  onImageError: () => void
}

const AssetBadge = ({ asset, hasImageError, onImageError }: AssetBadgeProps) => (
  <div className="flex items-center gap-[5px] pr-[10px]">
    {hasImageError ? (
      <Circle className="w-[18px] h-[18px] text-gray-1" fill="currentColor" />
    ) : (
      <img
        src={asset.logoUri}
        alt={asset.name}
        className="w-[18px] h-[18px] rounded-full"
        onError={onImageError}
      />
    )}
    <span className="text-[16px] font-semibold leading-[120%] text-blue-1">{asset.symbol}</span>
  </div>
)

const UsdBadge = () => (
  <div className="flex items-center gap-[5px] pr-[10px]">
    <DollarSign className="w-[18px] h-[18px] text-blue-1" />
    <span className="text-[16px] font-semibold leading-[120%] text-blue-1">USD</span>
  </div>
)

type AmountInputRowProps = {
  inputRef: RefObject<HTMLInputElement | null>
  displayValue: string
  selectedAsset: Asset | null
  disabled: boolean
  isFocused: boolean
  hasInputError: boolean
  hasImageError: boolean
  feeLoading: boolean
  fee: string | undefined
  inputMode: InputMode
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void
  onFocus: () => void
  onBlur: () => void
  onMaxClick: () => void
  onImageError: () => void
}

const AmountInputRow = ({
  inputRef,
  displayValue,
  selectedAsset,
  disabled,
  isFocused,
  hasInputError,
  hasImageError,
  feeLoading,
  fee,
  inputMode,
  onInputChange,
  onFocus,
  onBlur,
  onMaxClick,
  onImageError,
}: AmountInputRowProps) => (
  <div className="flex items-start">
    <div className="w-[175px] shrink-0 pt-2">
      <span className="text-[20px] leading-[21px] font-semibold text-blue-1">Amount</span>
    </div>

    <div className="flex-1 flex items-center gap-[12px]">
      <div
        className={cn(
          'flex-1 flex items-center gap-2 h-[40px] px-3',
          'border rounded-[9px] bg-transparent',
          isFocused ? 'border-gray-1' : 'border-blue-5-transparency-30',
          hasInputError && 'border-red-highlight-1',
        )}
      >
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          value={displayValue}
          onChange={onInputChange}
          onFocus={onFocus}
          onBlur={onBlur}
          disabled={disabled}
          className={cn(
            'flex-1 bg-transparent outline-none',
            'text-[16px] font-medium text-blue-1',
            'placeholder:text-gray-1',
          )}
        />

        {inputMode === 'usd' ? (
          <UsdBadge />
        ) : (
          selectedAsset && (
            <AssetBadge
              asset={selectedAsset}
              hasImageError={hasImageError}
              onImageError={onImageError}
            />
          )
        )}
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={onMaxClick}
            onMouseDown={(event) => event.preventDefault()}
            disabled={disabled || feeLoading || !fee}
            className={cn(
              'w-[76px] h-[40px] py-[12px] px-[20px] rounded-[9px]',
              'bg-blue-5-transparency-30 text-blue-2',
              'text-[16px] font-semibold leading-[120%]',
              'hover:bg-blue-5-transparency-15 hover:text-blue-4',
              'active:scale-[0.98]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-all cursor-pointer',
            )}
          >
            MAX
          </button>
        </TooltipTrigger>
        {(feeLoading || !fee) && (
          <TooltipContent>{feeLoading ? 'Calculating fee...' : 'Fee unavailable'}</TooltipContent>
        )}
      </Tooltip>
    </div>
  </div>
)

type AvailableBalanceRowProps = {
  price: number | undefined
  availableUsd: number
  availableAmount: number
  symbol: string | undefined
  inputMode: InputMode
  canToggle: boolean
  onToggle: () => void
  disabled: boolean
  isLoading: boolean
  hasError: boolean
  isOverBalance: boolean
  isOverAvailable: boolean
  hasSource: boolean
  missingAmount: number
  decimals: number
  externalError?: string
}

const AvailableBalanceRow = ({
  price,
  availableUsd,
  availableAmount,
  symbol,
  inputMode,
  canToggle,
  onToggle,
  disabled,
  isLoading,
  hasError,
  isOverBalance,
  isOverAvailable,
  hasSource,
  missingAmount,
  decimals,
  externalError,
}: AvailableBalanceRowProps) => {
  // Determine which state to show (external error takes priority over other states except loading)
  const showExternalError = !isLoading && !!externalError
  const showLoading = isLoading
  const showError = !isLoading && !externalError && hasError
  const showInsufficientBalance = !isLoading && !externalError && !hasError && isOverBalance
  const showInsufficientForFee =
    !isLoading && !externalError && !hasError && !isOverBalance && isOverAvailable
  const showUnknown = !isLoading && !externalError && !hasError && !hasSource
  // Normal state is the fallback when none of the above conditions are true

  const renderContent = () => {
    if (showLoading) {
      return (
        <div className="flex items-center gap-[15px]">
          <span className="text-gray-1">Available</span>
          <Loader className="w-3 h-3 text-blue-5 animate-spin" />
        </div>
      )
    }

    if (showExternalError) {
      return <span className="text-red-highlight-1">{externalError}</span>
    }

    if (showError) {
      return <span className="text-red-highlight-1">Unable to load usable balance</span>
    }

    if (showInsufficientBalance) {
      return <span className="text-red-highlight-1">Insufficient balance</span>
    }

    if (showInsufficientForFee) {
      return (
        <span className="text-red-highlight-1">
          Insufficient balance for fee. Missing{' '}
          {missingAmount.toFixed(Math.min(decimals, MAX_ERROR_DISPLAY_DECIMALS))} {symbol ?? ''}
        </span>
      )
    }

    if (showUnknown) {
      return (
        <div className="flex items-center gap-[15px]">
          <span className="text-gray-1">Available</span>
          <span className="text-gray-1">--</span>
        </div>
      )
    }

    // Normal state
    return (
      <div className="flex items-center gap-[15px]">
        <span className="text-gray-1">Available</span>
        <span className="text-gray-1">
          {price
            ? `$${availableUsd.toLocaleString('en-US', { minimumFractionDigits: USD_DECIMAL_PLACES, maximumFractionDigits: USD_DECIMAL_PLACES })}`
            : '--'}{' '}
          ≈ {availableAmount.toLocaleString('en-US')} {symbol ?? ''}
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center mt-[10px]">
      <div className="w-[175px] shrink-0" />
      <div className="flex-1 flex items-center justify-between text-[12px] font-medium leading-[100%] tracking-[0.03em]">
        {renderContent()}
        <button
          type="button"
          onClick={onToggle}
          onMouseDown={(event) => event.preventDefault()}
          disabled={disabled || !canToggle}
          className={cn(
            'text-[12px] font-medium leading-[100%] tracking-[0.03em]',
            'text-blue-highlight-dark-1 underline',
            'hover:text-blue-highlight-2',
            'cursor-pointer',
            (disabled || !canToggle) && 'opacity-50 cursor-not-allowed',
          )}
        >
          {inputMode === 'usd' ? `Amt. in ${symbol ?? 'Token'}` : 'Amt. in USD'}
        </button>
      </div>
    </div>
  )
}

type FeeDisplayRowProps = {
  feeLoading: boolean
  feeError: boolean
  fee: string | undefined
  feeFormatted: string
  symbol: string | undefined
}

const FeeDisplayRow = ({ feeLoading, feeError, fee, feeFormatted, symbol }: FeeDisplayRowProps) => (
  <div className="flex items-center">
    <div className="w-[175px] shrink-0">
      <span className="text-[16px] leading-[120%] font-semibold text-blue-1">Fee</span>
    </div>
    <div className="flex-1">
      {feeLoading ? (
        <span className="flex items-center gap-1 text-[16px] font-medium leading-[120%] text-blue-5">
          <Loader className="w-4 h-4 animate-spin" />
        </span>
      ) : feeError ? (
        <span className="text-[16px] font-medium leading-[120%] text-red-highlight-1">
          Unable to load fee
        </span>
      ) : fee ? (
        <span className="text-[16px] font-medium leading-[120%] text-blue-5">
          {Number(feeFormatted).toLocaleString('en-US')} {symbol ?? ''}
        </span>
      ) : (
        <span className="text-[16px] font-medium leading-[120%] text-gray-1">--</span>
      )}
    </div>
  </div>
)
