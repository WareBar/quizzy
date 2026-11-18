export type PaginationItem = number | "ellipsis";

export function getPaginationItems(
  currentPage: number,
  totalPages: number,
): PaginationItem[] {
  if (totalPages <= 0) return [];

  const current = Math.min(Math.max(1, currentPage), totalPages);

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  let left = current - 1;
  let right = current + 1;

  if (current <= 3) {
    left = 2;
    right = 4;
  } else if (current >= totalPages - 2) {
    left = totalPages - 3;
    right = totalPages - 1;
  }

  const items: PaginationItem[] = [1];

  if (left > 2) items.push("ellipsis");

  for (let page = left; page <= right; page += 1) {
    items.push(page);
  }

  if (right < totalPages - 1) items.push("ellipsis");

  items.push(totalPages);

  return items;
}

export interface ResultRange {
  start: number;
  end: number;
}

export function getResultRange(
  total: number,
  page: number,
  pageSize: number,
): ResultRange {
  if (total <= 0) return { start: 0, end: 0 };

  const current = Math.max(1, page);
  const start = (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, total);

  return { start, end };
}
