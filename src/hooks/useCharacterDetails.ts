import { useCallback, useEffect, useState } from 'react';
import { fetchCharacterById } from '../api/rickAndMorty.ts';
import type { Character } from '../types/character.ts';

interface SettledDetail {
  key: string;
  character: Character | null;
  error: string | null;
}

export interface UseCharacterDetailsResult {
  character: Character | null;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

const EMPTY_DETAIL: SettledDetail = {
  key: '',
  character: null,
  error: null,
};

export function useCharacterDetails(id: string | undefined): UseCharacterDetailsResult {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SettledDetail>(EMPTY_DETAIL);
  const requestKey = id ? `${id}|${attempt}` : '';

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      return;
    }

    const controller = new AbortController();

    fetchCharacterById(id, controller.signal)
      .then((character) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, character, error: null });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Unable to load character details';
        setResult({ key: requestKey, character: null, error: message });
      });

    return () => {
      controller.abort();
    };
  }, [id, requestKey]);

  const isLoading = Boolean(id) && result.key !== requestKey;

  return {
    character: isLoading ? null : result.character,
    error: isLoading ? null : result.error,
    isLoading,
    retry,
  };
}
