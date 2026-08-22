export function getOffset(page: number, limit: number) {
  return (page - 1) * limit;
}

export function makePagination(total: number, page: number, limit: number) {
  return { total, page, limit };
}
