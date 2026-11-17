export interface SegmentedTabOption<T extends string> {
  value: T
  label: string
}

interface SegmentedTabsProps<T extends string> {
  value: T
  options: SegmentedTabOption<T>[]
  onChange: (value: T) => void
  label?: string
}

function SegmentedTabs<T extends string>({
  value,
  options,
  onChange,
  label,
}: SegmentedTabsProps<T>) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={value === option.value ? "active" : ""}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default SegmentedTabs
