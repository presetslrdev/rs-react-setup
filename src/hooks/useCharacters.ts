import { useCallback, useEffect, useState } from 'react';
import { fetchCharacters } from '../api/rickAndMorty.ts';
import type { Character } from '../types/character.ts';

interface SettledResult {
  key: string;
  characters: Character[];
  totalPages: number;
  totalCount: number;
  error: string | null;
}

export interface UseCharactersResult {
  characters: Character[];
  totalPages: number;
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

const EMPTY_RESULT: SettledResult = {
  key: '',
  characters: [],
  totalPages: 0,
  totalCount: 0,
  error: null,
};

export function useCharacters(page: number, search: string): UseCharactersResult {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SettledResult>(EMPTY_RESULT);
  const requestKey = `${page}|${search}|${attempt}`;

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchCharacters({ page, search, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            characters: data.results,
            totalPages: data.info.pages,
            totalCount: data.info.count,
            error: null,
          });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Unable to load characters';
        setResult({ ...EMPTY_RESULT, key: requestKey, error: message });
      });

    return () => {
      controller.abort();
    };
  }, [page, search, requestKey]);

  const isLoading = result.key !== requestKey;

  return {
    characters: isLoading ? [] : result.characters,
    totalPages: isLoading ? 0 : result.totalPages,
    totalCount: isLoading ? 0 : result.totalCount,
    error: isLoading ? null : result.error,
    isLoading,
    retry,
  };
}
