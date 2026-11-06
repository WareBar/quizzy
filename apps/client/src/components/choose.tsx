import * as React from "react"
import { cn } from "cn"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"

export type ChooseOption = {
  id: string
  value: string
}

type ChooseProps = {
  options: ChooseOption[]
  onChange: (option: ChooseOption) => void
  defaultId?: string
  className?: string
  disabled?: boolean
}

function getInitialId(options: ChooseOption[], defaultId?: string) {
  if (options.length === 0) return null

  return options.some((option) => option.id === defaultId)
    ? (defaultId ?? options[0].id)
    : options[0].id
}

export function Choose({
  options,
  onChange,
  defaultId,
  className,
  disabled,
}: ChooseProps) {
  const [selectedId, setSelectedId] = React.useState<string | null>(() =>
    getInitialId(options, defaultId)
  )
  const onChangeRef = React.useRef(onChange)
  const lastNotifiedRef = React.useRef<ChooseOption | null>(null)

  React.useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  React.useEffect(() => {
    if (options.length === 0) {
      setSelectedId(null)
      return
    }

    if (
      selectedId === null ||
      !options.some((option) => option.id === selectedId)
    ) {
      setSelectedId(options[0].id)
    }
  }, [options, selectedId])

  React.useEffect(() => {
    if (selectedId === null) {
      lastNotifiedRef.current = null
      return
    }

    const option = options.find((item) => item.id === selectedId)

    if (!option) return

    const lastNotified = lastNotifiedRef.current
    if (
      lastNotified?.id === option.id &&
      lastNotified.value === option.value
    ) {
      return
    }

    lastNotifiedRef.current = option
    onChangeRef.current(option)
  }, [options, selectedId])

  const isEmpty = options.length === 0
  const isDisabled = disabled || isEmpty
  const items = React.useMemo(
    () => options.map((option) => ({ value: option.id, label: option.value })),
    [options]
  )

  return (
    <Select
      items={items}
      value={selectedId}
      onValueChange={setSelectedId}
      disabled={isDisabled}
    >
      <SelectTrigger className={cn("w-full", className)} disabled={isDisabled}>
        <SelectValue
          className="data-placeholder:text-muted-foreground capitalize"
          placeholder={isEmpty ? "No options" : "Select an option"}
        />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.id} value={option.id}
          className={'capitalize'}
          >
            {option.value}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
