import { useId } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "cn"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"
import { getPaginationItems, getResultRange } from "../lib/pagination"

export interface PaginationMeta {
  total: number
  page: number
  page_size: number
  total_pages: number
  next: string | null
  previous: string | null
}

interface PaginationProps {
  pagination: PaginationMeta
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  pageSizeOptions?: number[]
  className?: string
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

const itemButtonClass =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-xl border-2 border-transparent bg-transparent px-2 text-sm font-extrabold text-foreground transition-colors hover:border-border hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40"

function Pagination({
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  className,
}: PaginationProps) {
  const selectId = useId()
  const { total, page, page_size, total_pages, next, previous } = pagination

  const displayTotalPages = Math.max(total_pages, 1)
  const currentPage = Math.min(Math.max(1, page), displayTotalPages)
  const { start, end } = getResultRange(total, page, page_size)
  const items = getPaginationItems(currentPage, displayTotalPages)

  const options = Array.from(
    new Set([...pageSizeOptions, page_size])
  ).sort((a, b) => a - b)

  const itemsForSelect = options.map((option) => ({
    value: String(option),
    label: String(option),
  }))

  const goToPage = (target: number) => {
    const clamped = Math.min(Math.max(1, target), displayTotalPages)
    if (clamped !== page) onPageChange(clamped)
  }

  const handlePageSizeChange = (value: string | null) => {
    if (value === null) return
    const size = Number(value)
    if (!Number.isFinite(size) || size < 1) return
    onPageSizeChange(size)
    onPageChange(1)
  }

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex w-full flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <p aria-live="polite" className="font-semibold">
        {total === 0 ? (
          "Showing 0 of 0 results"
        ) : (
          <>
            Showing{" "}
            <span className="font-extrabold text-foreground">
              {start}–{end}
            </span>{" "}
            of{" "}
            <span className="font-extrabold text-foreground">{total}</span>{" "}
            results
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label
          htmlFor={selectId}
          className="hidden font-semibold sm:inline"
        >
          Rows per page
        </label>
        <Select
          items={itemsForSelect}
          value={String(page_size)}
          onValueChange={(value) => handlePageSizeChange(value)}
        >
          <SelectTrigger
            id={selectId}
            size="sm"
            aria-label="Rows per page"
            className="min-w-16 font-bold"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <p
          aria-live="polite"
          className="font-semibold tabular-nums"
        >
          Page{" "}
          <span className="font-extrabold text-foreground">
            {currentPage}
          </span>{" "}
          of{" "}
          <span className="font-extrabold text-foreground">
            {displayTotalPages}
          </span>
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Go to previous page"
            disabled={previous === null}
            onClick={() => onPageChange(currentPage - 1)}
            className={cn(itemButtonClass, "gap-1 px-2")}
          >
            <ChevronLeftIcon aria-hidden="true" className="size-4" />
            <span className="hidden md:inline">Previous</span>
          </button>

          <div className="hidden items-center gap-1 sm:flex">
            {items.map((item, index) =>
              item === "ellipsis" ? (
                <span
                  key={`ellipsis-${index}`}
                  aria-hidden="true"
                  className="inline-flex h-9 min-w-9 items-center justify-center px-1 font-extrabold text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  aria-label={`Go to page ${item}`}
                  aria-current={item === currentPage ? "page" : undefined}
                  onClick={() => goToPage(item)}
                  className={cn(
                    itemButtonClass,
                    "tabular-nums",
                    item === currentPage &&
                      "border-ink bg-primary text-primary-foreground shadow-[0_3px_0_0_var(--ink)] hover:border-ink hover:bg-primary"
                  )}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            aria-label="Go to next page"
            disabled={next === null}
            onClick={() => onPageChange(currentPage + 1)}
            className={cn(itemButtonClass, "gap-1 px-2")}
          >
            <span className="hidden md:inline">Next</span>
            <ChevronRightIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Pagination
export { Pagination }
