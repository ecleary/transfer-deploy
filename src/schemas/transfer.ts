import { z } from 'zod'
import type { Address, Asset } from '@/api'
import type { FromSelection } from '@/components/transfer/FromSelector'

/**
 * Schema for the amount field
 * Validates that the input is a valid positive number
 */
export const amountSchema = z
  .string()
  .min(1, 'Amount is required')
  .refine((val) => !Number.isNaN(Number(val)), 'Must be a valid number')
  .refine((val) => Number(val) > 0, 'Amount must be greater than 0')

/**
 * Schema for the memo field
 * Required string with min 1 character (after trimming) and max 256 characters
 */
export const memoSchema = z
  .string()
  .min(1, 'Memo is required')
  .max(256, 'Memo must be 256 characters or less')
  .refine((val) => val.trim().length > 0, 'Memo cannot be empty')

/**
 * Full transfer form schema
 * Uses custom types for Asset, FromSelection, and Address to ensure type compatibility
 */
export const transferFormSchema = z.object({
  asset: z.custom<Asset>().nullable(),
  from: z.custom<FromSelection>().nullable(),
  to: z.custom<Address>().nullable(),
  amount: z.string(),
  memo: z.string(),
})

export type TransferFormValues = z.infer<typeof transferFormSchema>

/**
 * Default values for the transfer form
 */
export const transferFormDefaultValues: TransferFormValues = {
  asset: null,
  from: null,
  to: null,
  amount: '',
  memo: '',
}
