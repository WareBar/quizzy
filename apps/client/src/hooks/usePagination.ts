import { useCallback, useState } from "react"

interface UsePaginationOptions {
  defaultPage?: number
  defaultPageSize?: number
}

export function usePagination({
  defaultPage = 1,
  defaultPageSize = 20,
}: UsePaginationOptions = {}) {
  const [page, setPage] = useState(defaultPage)
  const [pageSize, setPageSizeState] = useState(defaultPageSize)

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size)
  }, [])

  const resetPagination = useCallback(() => {
    setPage(1)
    setPageSizeState(defaultPageSize)
  }, [defaultPageSize])

  return {
    page,
    pageSize,
    setPage,
    setPageSize,
    resetPagination,
  }
}
