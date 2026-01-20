import { Loader } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatUnits } from 'viem'
import type { Account, Asset, Vault } from '@/api'
import { cn } from '@/components/utils'
import { useAccounts, useBalances, usePrice, useVaults } from '@/hooks'
import { SCROLLBAR_ITEM_THRESHOLD } from '@/utils'
import { AccordionSelect } from './AccordionSelect'
import { FilterTabs } from './FilterTabs'

const ALL_VAULTS_FILTER = 'all' as const

export type FromSelection = {
  vault: Vault
  account: Account
  balance: string
}

type FromSelectorProps = {
  value: FromSelection | null
  onChange: (selection: FromSelection) => void
  selectedAsset: Asset | null
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onFocus?: () => void
  disabled?: boolean
  validationError?: string
  onClearValidationError?: () => void
}

export const FromSelector = ({
  value,
  onChange,
  selectedAsset,
  isOpen,
  onToggle,
  onClose,
  onFocus,
  disabled = false,
  validationError,
  onClearValidationError,
}: FromSelectorProps) => {
  const [activeVaultId, setActiveVaultId] = useState<string>(ALL_VAULTS_FILTER)

  const { data: vaults, isLoading: vaultsLoading, error: vaultsError } = useVaults()
  const { data: accounts, isLoading: accountsLoading, error: accountsError } = useAccounts()

  const vaultTabs = useMemo(() => {
    if (!vaults || !accounts) return [{ id: ALL_VAULTS_FILTER, label: 'All', count: 0 }]

    const allTab = { id: ALL_VAULTS_FILTER, label: 'All', count: accounts.length }
    const vaultTabsWithCounts = vaults.map((vault) => ({
      id: vault.id,
      label: vault.name,
      count: accounts.filter((account) => account.vaultId === vault.id).length,
    }))

    return [allTab, ...vaultTabsWithCounts]
  }, [vaults, accounts])

  const filteredAccounts = useMemo(() => {
    if (!accounts) return []
    if (activeVaultId === ALL_VAULTS_FILTER) return accounts
    return accounts.filter((account) => account.vaultId === activeVaultId)
  }, [accounts, activeVaultId])

  const handleSelect = (account: Account, vault: Vault, balance: string) => {
    onChange({ vault, account, balance })
    onClose()
  }

  const isLoading = vaultsLoading || accountsLoading
  const error = vaultsError || accountsError

  const hasScrollbar = filteredAccounts.length > SCROLLBAR_ITEM_THRESHOLD

  return (
    <AccordionSelect
      label="From"
      value={value ? <SelectedFromDisplay selection={value} /> : undefined}
      placeholder="Select source"
      isOpen={isOpen}
      onToggle={onToggle}
      onClose={onClose}
      onFocus={onFocus}
      disabled={disabled}
      isLoading={isLoading}
      error={error ? 'Error loading accounts' : null}
      loadingText="Loading accounts..."
      validationError={validationError}
      onClearValidationError={onClearValidationError}
    >
      <div className="pb-[15px]">
        <FilterTabs tabs={vaultTabs} activeTab={activeVaultId} onTabChange={setActiveVaultId} />
      </div>

      <div className="pb-[25px]">
        <div className="max-h-[550px] overflow-y-auto overflow-x-hidden accordion-scrollbar">
          <div className={cn('flex flex-col gap-[10px]', hasScrollbar && 'pr-[10px]')}>
            {filteredAccounts.length === 0 ? (
              <div className="py-3 text-center text-gray-1 text-[14px]">No accounts found</div>
            ) : (
              filteredAccounts.map((account) => (
                <AccountOption
                  key={`${account.vaultId}-${account.index}`}
                  account={account}
                  vaults={vaults ?? []}
                  selectedAsset={selectedAsset}
                  isSelected={
                    value?.account.vaultId === account.vaultId &&
                    value?.account.index === account.index
                  }
                  hasScrollbar={hasScrollbar}
                  onSelect={handleSelect}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </AccordionSelect>
  )
}

type SelectedFromDisplayProps = {
  selection: FromSelection
}

const SelectedFromDisplay = ({ selection }: SelectedFromDisplayProps) => (
  <div className="flex flex-col">
    <span className="text-[16px] font-medium text-blue-1">{selection.account.name}</span>
    <span className="text-[14px] font-medium leading-[120%] text-blue-5">
      {selection.vault.name}
    </span>
  </div>
)

type AccountOptionProps = {
  account: Account
  vaults: Vault[]
  selectedAsset: Asset | null
  isSelected: boolean
  hasScrollbar: boolean
  onSelect: (account: Account, vault: Vault, balance: string) => void
}

const AccountOption = ({
  account,
  vaults,
  selectedAsset,
  isSelected,
  hasScrollbar,
  onSelect,
}: AccountOptionProps) => {
  const accountVault = vaults.find((vault) => vault.id === account.vaultId)
  const { data: balances, isLoading: balanceLoading } = useBalances(
    selectedAsset?.id,
    account.vaultId,
  )
  const { data: price } = usePrice(selectedAsset?.coinGeckoId)

  const accountBalance = useMemo(() => {
    if (!balances) return '0'
    const balance = balances.find((balance) => balance.accountIndex === account.index)
    return balance?.balance ?? '0'
  }, [balances, account.index])

  const formattedBalance = selectedAsset
    ? formatUnits(BigInt(accountBalance), selectedAsset.decimals)
    : '0'

  // USD value is for display only — float precision is acceptable
  const usdValue = useMemo(() => {
    if (!price || !formattedBalance) return null
    return Number(formattedBalance) * price
  }, [price, formattedBalance])

  const handleClick = () => {
    if (accountVault) {
      onSelect(account, accountVault, accountBalance)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'h-[55px] flex items-center justify-between gap-[10px] p-[10px]',
        hasScrollbar ? 'w-[545px]' : 'w-[559px]',
        'rounded-[9px] text-left cursor-pointer',
        'border transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-highlight-dark-1',
        isSelected
          ? 'bg-white/40 border-blue-highlight-dark-1 hover:bg-white'
          : 'bg-white/40 border-transparent hover:bg-white hover:border-blue-5-transparency-15',
      )}
    >
      <div className="flex flex-col">
        <span className="text-[16px] font-semibold leading-[120%] text-blue-1">{account.name}</span>
        <span className="text-[14px] font-medium leading-[120%] text-blue-5">
          {accountVault?.name ?? 'Unknown Vault'}
        </span>
      </div>
      <div className="flex flex-col items-end">
        {balanceLoading ? (
          <span className="text-[14px] font-medium text-blue-5 inline-flex items-center gap-1">
            Loading...
            <Loader className="w-3 h-3 animate-spin" />
          </span>
        ) : (
          <>
            <span className="text-[16px] font-medium leading-[120%] text-blue-1">
              {Number(formattedBalance).toLocaleString()} {selectedAsset?.symbol ?? ''}
            </span>
            {usdValue !== null && (
              <span className="text-[14px] font-medium leading-[120%] text-blue-5">
                $
                {usdValue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            )}
          </>
        )}
      </div>
    </button>
  )
}
