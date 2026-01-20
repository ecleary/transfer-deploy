import { Circle } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Asset, Network } from '@/api'
import { cn } from '@/components/utils'
import { useAssets, useNetworks } from '@/hooks'
import { SCROLLBAR_ITEM_THRESHOLD } from '@/utils'
import { AccordionSelect } from './AccordionSelect'
import { SearchInput } from './SearchInput'

type AssetSelectorProps = {
  value: Asset | null
  onChange: (asset: Asset) => void
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onFocus?: () => void
  disabled?: boolean
  validationError?: string
  onClearValidationError?: () => void
}

export const AssetSelector = ({
  value,
  onChange,
  isOpen,
  onToggle,
  onClose,
  onFocus,
  disabled = false,
  validationError,
  onClearValidationError,
}: AssetSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const { data: assets, isLoading, error } = useAssets()
  const { data: networks } = useNetworks()

  const networkMap = useMemo(() => {
    if (!networks) return new Map<string, Network>()
    return new Map(networks.map((network) => [network.id, network]))
  }, [networks])

  const filteredAssets = useMemo(() => {
    if (!assets) return []
    if (!searchQuery) return assets

    const query = searchQuery.toLowerCase()
    return assets.filter((asset) => {
      const networkName = networkMap.get(asset.networkId)?.name ?? ''
      return (
        asset.name.toLowerCase().includes(query) ||
        asset.symbol.toLowerCase().includes(query) ||
        networkName.toLowerCase().includes(query)
      )
    })
  }, [assets, searchQuery, networkMap])

  const handleSelect = (asset: Asset) => {
    onChange(asset)
    onClose()
    setSearchQuery('')
  }

  const getNetworkName = (networkId: string) => networkMap.get(networkId)?.name ?? 'Unknown Network'

  const hasScrollbar = filteredAssets.length > SCROLLBAR_ITEM_THRESHOLD

  return (
    <AccordionSelect
      label="Asset"
      value={
        value ? (
          <SelectedAssetDisplay asset={value} networkName={getNetworkName(value.networkId)} />
        ) : undefined
      }
      placeholder="Select asset"
      isOpen={isOpen}
      onToggle={onToggle}
      onClose={onClose}
      onFocus={onFocus}
      disabled={disabled}
      isLoading={isLoading}
      error={error ? 'Error loading assets' : null}
      loadingText="Loading assets..."
      validationError={validationError}
      onClearValidationError={onClearValidationError}
    >
      <div className="pb-[15px]">
        <SearchInput value={searchQuery} onChange={setSearchQuery} />
      </div>

      <div className="pb-[25px]">
        <div className="max-h-[550px] overflow-y-auto overflow-x-hidden accordion-scrollbar">
          <div className={cn('flex flex-col gap-[10px]', hasScrollbar && 'pr-[10px]')}>
            {filteredAssets.length === 0 ? (
              <div className="py-3 text-center text-gray-1 text-[14px]">No assets found</div>
            ) : (
              filteredAssets.map((asset) => (
                <AssetOption
                  key={asset.id}
                  asset={asset}
                  networkName={getNetworkName(asset.networkId)}
                  isSelected={value?.id === asset.id}
                  hasScrollbar={hasScrollbar}
                  onClick={() => handleSelect(asset)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </AccordionSelect>
  )
}

type AssetIconProps = {
  logoUri: string
  name: string
  size?: 'sm' | 'md'
}

const AssetIcon = ({ logoUri, name, size = 'md' }: AssetIconProps) => {
  const [hasError, setHasError] = useState(false)
  const sizeClass = size === 'sm' ? 'w-6 h-6' : 'w-[30px] h-[30px]'

  if (hasError) return <Circle className={cn(sizeClass, 'text-gray-1')} fill="currentColor" />

  return (
    <img
      src={logoUri}
      alt={name}
      className={cn(sizeClass, 'rounded-full')}
      onError={() => setHasError(true)}
    />
  )
}

type AssetDisplayProps = {
  asset: Asset
  networkName: string
  iconSize?: 'sm' | 'md'
}

const AssetDisplay = ({ asset, networkName, iconSize = 'md' }: AssetDisplayProps) => (
  <>
    <AssetIcon logoUri={asset.logoUri} name={asset.name} size={iconSize} />
    <div className="flex flex-col flex-1">
      <span className="text-[16px] font-semibold leading-[120%] text-blue-1">
        {asset.name} ({asset.symbol})
      </span>
      <span className="text-[14px] font-medium leading-[120%] text-blue-5">{networkName}</span>
    </div>
  </>
)

const SelectedAssetDisplay = ({ asset, networkName }: AssetDisplayProps) => (
  <div className="flex items-center gap-3">
    <AssetDisplay asset={asset} networkName={networkName} iconSize="sm" />
  </div>
)

type AssetOptionProps = AssetDisplayProps & {
  isSelected: boolean
  hasScrollbar: boolean
  onClick: () => void
}

const AssetOption = ({
  asset,
  networkName,
  isSelected,
  hasScrollbar,
  onClick,
}: AssetOptionProps) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'h-[55px] flex items-center gap-[10px] p-[10px]',
      hasScrollbar ? 'w-[545px]' : 'w-[559px]',
      'rounded-[9px] text-left cursor-pointer',
      'border transition-colors',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-highlight-dark-1',
      isSelected
        ? 'bg-white/40 border-blue-highlight-dark-1 hover:bg-white'
        : 'bg-white/40 border-transparent hover:bg-white hover:border-blue-5-transparency-15',
    )}
  >
    <AssetDisplay asset={asset} networkName={networkName} />
  </button>
)
