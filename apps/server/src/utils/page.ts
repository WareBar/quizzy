
export function pageLink(url: string, page: number, pageSize: number) {
    const [pathname, search = ''] = url.split('?');
    const params = new URLSearchParams(search);
    params.set('page', String(page));
    params.set('page_size', String(pageSize));

    return `${pathname}?${params.toString()}`;
  }