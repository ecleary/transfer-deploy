import { useForm } from '@tanstack/react-form'
import type { FocusEvent, Ref } from 'react'
import { forwardRef, useImperativeHandle, useState } from 'react'
import { parseUnits } from 'viem'
import type { Address, Asset } from '@/api'
import { submitTransfer } from '@/api'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui'
import { transferFormDefaultValues } from '@/schemas'
import { AmountField } from './AmountField'
import { AssetSelector } from './AssetSelector'
import { ErrorBanner } from './ErrorBanner'
import type { FromSelection } from './FromSelector'
import { FromSelector } from './FromSelector'
import { MemoField } from './MemoField'
import { Stepper } from './Stepper'
import { ToSelector } from './ToSelector'

type OpenField = 'asset' | 'from' | 'to' | null

type TransferFormProps = {
  onSubmitSuccess: () => void
  isSubmitting: boolean
  onSubmittingChange: (isSubmitting: boolean) => void
  onStartOverClick: () => void
}

export type TransferFormHandle = {
  submit: () => void
  reset: () => void
}

export const TransferForm = forwardRef(
  (
    { onSubmitSuccess, isSubmitting, onSubmittingChange, onStartOverClick }: TransferFormProps,
    ref: Ref<TransferFormHandle>,
  ) => {
    const [activeStep, setActiveStep] = useState<number>(-1)
    const [hoveredStep, setHoveredStep] = useState<number>(-1)
    const [openField, setOpenField] = useState<OpenField>(null)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [assetError, setAssetError] = useState<string | null>(null)
    const [fromError, setFromError] = useState<string | null>(null)
    const [toError, setToError] = useState<string | null>(null)
    const [amountError, setAmountError] = useState<string | null>(null)
    const [memoError, setMemoError] = useState<string | null>(null)
    // Track validation state from AmountField (single source of truth)
    const [hasAmountValidationError, setHasAmountValidationError] = useState(false)

    const clearSubmitError = () => setSubmitError(null)
    const clearAssetError = () => setAssetError(null)
    const clearFromError = () => setFromError(null)
    const clearToError = () => setToError(null)
    const clearAmountError = () => setAmountError(null)
    const clearMemoError = () => setMemoError(null)

    const form = useForm({
      defaultValues: transferFormDefaultValues,
      onSubmit: async ({ value: { asset, from, to, amount, memo } }) => {
        clearSubmitError()
        clearAssetError()
        clearFromError()
        clearToError()
        clearAmountError()
        clearMemoError()

        // Track if there are validation errors
        let hasValidationErrors = false

        // Check each field and set appropriate error
        if (!asset) {
          setAssetError('Asset required')
          hasValidationErrors = true
        }

        if (!from) {
          setFromError('Source required')
          hasValidationErrors = true
        }

        if (!to) {
          setToError('Destination required')
          hasValidationErrors = true
        }

        // Check amount required
        const isAmountMissing = !amount || Number(amount) === 0
        if (isAmountMissing) {
          setAmountError('Amount required')
          hasValidationErrors = true
        }

        // Check if AmountField has validation errors (insufficient balance, fee errors, etc.)
        // AmountField is the single source of truth for these validations
        if (hasAmountValidationError) {
          hasValidationErrors = true
        }

        // Check memo validation
        const isMemoOverLimit = memo.length > 256
        const isMemoMissing = !memo.trim()

        if (isMemoOverLimit) {
          // Error is already shown inline in MemoField, just prevent submission
          hasValidationErrors = true
        } else if (isMemoMissing) {
          setMemoError('Memo required')
          hasValidationErrors = true
        }

        if (hasValidationErrors) {
          // Don't show generic error banner for validation errors
          return
        }

        // At this point, we've validated all required fields are present
        // TypeScript doesn't narrow after checking hasValidationErrors, so we guard again
        if (!asset || !from || !to || !amount) {
          return
        }

        try {
          onSubmittingChange(true)
          const rawAmount = parseUnits(amount, asset.decimals).toString()
          await submitTransfer({
            vaultId: from.vault.id,
            accountIndex: from.account.index,
            assetId: asset.id,
            amount: rawAmount,
            to: to.address,
            memo: memo.trim(),
          })
          onSubmitSuccess()
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : 'An unexpected error occurred.'
          setSubmitError(errorMessage)
        } finally {
          onSubmittingChange(false)
        }
      },
    })

    const selectedAsset = form.state.values.asset
    const selectedFrom = form.state.values.from
    const selectedTo = form.state.values.to
    const amount = form.state.values.amount

    useImperativeHandle(ref, () => ({
      submit: () => form.handleSubmit(),
      reset: () => {
        form.reset()
        setActiveStep(-1)
        setOpenField(null)
        clearSubmitError()
        clearAssetError()
        clearFromError()
        clearToError()
        clearAmountError()
        clearMemoError()
      },
    }))

    const handleFormBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (!document.hasFocus()) return

      const isFocusLeavingForm = !event.currentTarget.contains(event.relatedTarget)
      if (isFocusLeavingForm) {
        setActiveStep(-1)
      }
    }

    const handleAssetChange = (asset: Asset) => {
      form.setFieldValue('asset', asset)
      // Clear dependent selections when asset changes
      form.setFieldValue('from', null)
      form.setFieldValue('to', null)
      form.setFieldValue('amount', '')
      clearSubmitError()
      clearAssetError()
    }

    const handleFromChange = (from: FromSelection) => {
      form.setFieldValue('from', from)
      // Clear dependent selection when from changes
      form.setFieldValue('to', null)
      clearSubmitError()
      clearFromError()
    }

    const handleToChange = (to: Address) => {
      form.setFieldValue('to', to)
      clearSubmitError()
      clearToError()
    }

    const handleAmountChange = (value: string) => {
      form.setFieldValue('amount', value)
      clearSubmitError()
      clearAmountError()
    }

    const handleFieldToggle = (field: OpenField, step: number) => {
      if (openField === field) {
        setOpenField(null)
      } else {
        setOpenField(field)
        setActiveStep(step)
      }
    }

    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: onBlur captures events bubbling from child inputs
      <div className="flex flex-col" onBlur={handleFormBlur}>
        <div className="w-[1190px] h-[36px]">
          <h2 className="text-[30px] leading-[120%] font-semibold text-blue-1">Transfer</h2>
        </div>

        <div className="flex">
          <div className="w-[202px] shrink-0 pt-[20px]">
            <Stepper activeStep={activeStep} hoveredStep={hoveredStep} />
          </div>

          <div className="w-[786px] shrink-0 pt-[20px] flex flex-col gap-[15px]">
            {/* biome-ignore lint/a11y/noStaticElementInteractions: Visual feedback for stepper */}
            <div onMouseEnter={() => setHoveredStep(0)} onMouseLeave={() => setHoveredStep(-1)}>
              <AssetSelector
                value={selectedAsset}
                onChange={handleAssetChange}
                isOpen={openField === 'asset'}
                onToggle={() => handleFieldToggle('asset', 0)}
                onClose={() => setOpenField(null)}
                onFocus={() => setActiveStep(0)}
                disabled={isSubmitting}
                validationError={assetError ?? undefined}
                onClearValidationError={clearAssetError}
              />
            </div>

            {/* biome-ignore lint/a11y/noStaticElementInteractions: Visual feedback for stepper */}
            <div onMouseEnter={() => setHoveredStep(1)} onMouseLeave={() => setHoveredStep(-1)}>
              <FromSelector
                value={selectedFrom}
                onChange={handleFromChange}
                selectedAsset={selectedAsset}
                isOpen={openField === 'from'}
                onToggle={() => handleFieldToggle('from', 1)}
                onClose={() => setOpenField(null)}
                onFocus={() => setActiveStep(1)}
                disabled={!selectedAsset || isSubmitting}
                validationError={fromError ?? undefined}
                onClearValidationError={clearFromError}
              />
            </div>

            {/* biome-ignore lint/a11y/noStaticElementInteractions: Visual feedback for stepper */}
            <div onMouseEnter={() => setHoveredStep(2)} onMouseLeave={() => setHoveredStep(-1)}>
              <ToSelector
                value={selectedTo}
                onChange={handleToChange}
                selectedAsset={selectedAsset}
                selectedFrom={selectedFrom}
                isOpen={openField === 'to'}
                onToggle={() => handleFieldToggle('to', 2)}
                onClose={() => setOpenField(null)}
                onFocus={() => setActiveStep(2)}
                disabled={!selectedAsset || !selectedFrom || isSubmitting}
                validationError={toError ?? undefined}
                onClearValidationError={clearToError}
              />
            </div>

            {/* biome-ignore lint/a11y/noStaticElementInteractions: Visual feedback for stepper */}
            <div onMouseEnter={() => setHoveredStep(3)} onMouseLeave={() => setHoveredStep(-1)}>
              <AmountField
                tokenAmount={amount}
                onTokenAmountChange={handleAmountChange}
                selectedAsset={selectedAsset}
                selectedFrom={selectedFrom}
                disabled={!selectedFrom || isSubmitting}
                onFocus={() => setActiveStep(3)}
                error={amountError ?? undefined}
                onValidationChange={setHasAmountValidationError}
              />
            </div>

            {/* biome-ignore lint/a11y/noStaticElementInteractions: Visual feedback for stepper */}
            <div onMouseEnter={() => setHoveredStep(4)} onMouseLeave={() => setHoveredStep(-1)}>
              <form.Field name="memo">
                {(field) => (
                  <MemoField
                    value={field.state.value}
                    onChange={(value) => {
                      field.handleChange(value)
                      clearSubmitError()
                      clearMemoError()
                    }}
                    disabled={isSubmitting}
                    onFocus={() => setActiveStep(4)}
                    error={memoError ?? undefined}
                  />
                )}
              </form.Field>
            </div>

            {submitError && (
              <ErrorBanner message={submitError} onDismiss={clearSubmitError} className="mt-4" />
            )}

            <div className="flex justify-end gap-3 mt-[5px]">
              <Button
                variant="secondary"
                onClick={onStartOverClick}
                onFocus={() => setActiveStep(-1)}
                disabled={isSubmitting}
                className="w-[114px] h-[40px]"
              >
                Start Over
              </Button>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="primary"
                    onClick={() => form.handleSubmit()}
                    onFocus={() => setActiveStep(-1)}
                    disabled={isSubmitting}
                    className="w-[156px] h-[40px]"
                  >
                    Submit Transfer
                  </Button>
                </TooltipTrigger>
                {isSubmitting && <TooltipContent>Submitting transfer...</TooltipContent>}
              </Tooltip>
            </div>
          </div>

          <div className="w-[202px] shrink-0" />
        </div>
      </div>
    )
  },
)

TransferForm.displayName = 'TransferForm'
