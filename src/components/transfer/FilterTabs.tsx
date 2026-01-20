import { cn } from '@/components/utils'

type FilterTab<T extends string> = {
  id: T
  label: string
  count?: number
}

type FilterTabsProps<T extends string> = {
  tabs: FilterTab<T>[]
  activeTab: T
  onTabChange: (tabId: T) => void
}

export const FilterTabs = <T extends string>({
  tabs,
  activeTab,
  onTabChange,
}: FilterTabsProps<T>) => (
  <div className="flex w-[559px] h-[40px] p-[5px] rounded-[12px] border border-blue-5-transparency-15 bg-white/40">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        onClick={() => onTabChange(tab.id)}
        className={cn(
          'h-[30px] px-[10px] py-[7px] rounded-[9px]',
          'text-[16px] font-semibold leading-[120%]',
          'transition-colors cursor-pointer',
          'inline-flex items-center gap-[5px]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-highlight-dark-1',
          activeTab === tab.id
            ? 'bg-blue-highlight-4 text-blue-2'
            : 'bg-transparent text-gray-1 hover:bg-blue-highlight-5',
        )}
      >
        {tab.label}
        {tab.count !== undefined && <CountBadge count={tab.count} />}
      </button>
    ))}
  </div>
)

const CountBadge = ({ count }: { count: number }) => (
  <span className="h-[20px] min-w-[24px] px-[3px] rounded-[8px] bg-gray-1 inline-flex items-center justify-center">
    <span className="text-[12px] font-medium leading-[100%] tracking-[0.03em] text-white">
      {count}
    </span>
  </span>
)
