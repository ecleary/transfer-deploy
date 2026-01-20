import { Search } from 'lucide-react'
import { cn } from '@/components/utils'

type SearchInputProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search',
  className,
}: SearchInputProps) => (
  <div className={cn('relative', className)}>
    <Search className="absolute left-[10px] top-1/2 -translate-y-1/2 w-4 h-4 text-blue-1" />
    <input
      type="text"
      value={value}
      onChange={({ target: { value } }) => onChange(value)}
      placeholder={placeholder}
      className={cn(
        'w-full h-[40px] pl-[36px] pr-4',
        'bg-white/40 rounded-lg',
        'border border-blue-5-transparency-30',
        'text-[16px] font-medium leading-[120%] text-blue-1',
        'placeholder:text-gray-1',
        'focus:outline-none focus:border-gray-1',
        'transition-colors',
      )}
    />
  </div>
)
