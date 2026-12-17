import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router';

function parsePageParam(rawPage: string | null): number {
  if (!rawPage) {
    return 1;
  }

  const parsed = Math.trunc(Number(rawPage));
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
}

function buildCanonicalQuery(page: number, search: string): string {
  const params = new URLSearchParams();
  params.set('page', String(page));
  const trimmed = search.trim();
  if (trimmed.length > 0) {
    params.set('search', trimmed);
  }
  return params.toString();
}

export interface CatalogSearchParamsState {
  page: number;
  search: string;
  queryString: string;
  setPage: (nextPage: number) => void;
  setSearch: (nextSearch: string) => void;
}

export function useCatalogSearchParams(): CatalogSearchParamsState {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = searchParams.get('page');
  const page = parsePageParam(rawPage);
  const search = searchParams.get('search') ?? '';

  useEffect(() => {
    const normalizedPage = String(page);
    if (rawPage !== normalizedPage) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', normalizedPage);
      setSearchParams(nextParams, { replace: true });
    }
  }, [page, rawPage, searchParams, setSearchParams]);

  const setPage = useCallback(
    (nextPage: number) => {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', String(Math.max(1, Math.floor(nextPage))));
      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams],
  );

  const setSearch = useCallback(
    (nextSearch: string) => {
      setSearchParams(new URLSearchParams(buildCanonicalQuery(1, nextSearch)));
    },
    [setSearchParams],
  );

  return { page, search, queryString: buildCanonicalQuery(page, search), setPage, setSearch };
}
