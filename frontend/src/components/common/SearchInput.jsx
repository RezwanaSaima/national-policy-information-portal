import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

function SearchInput({
  placeholder,
  className,
  value,
  onChange,
  onSearch,
  onClear,
  ...props
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && onSearch) onSearch(value)
  }

  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          'w-full h-11 pl-10 pr-10 rounded-xl',
          'bg-white/5 border border-white/20',
          'text-white placeholder:text-gray-500 text-sm',
          'focus:outline-none focus:ring-2 focus:ring-bd-green focus:border-transparent',
          'transition-all'
        )}
        {...props}
      />
      {value && onClear && (
        <button
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export { SearchInput }
