import type { Character, CharactersResponse } from '../types/character.ts';

const API_BASE_URL = 'https://rickandmortyapi.com/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface FetchCharactersParams {
  page: number;
  search?: string;
  signal?: AbortSignal;
}

const EMPTY_CHARACTERS_RESPONSE: CharactersResponse = {
  info: {
    count: 0,
    pages: 0,
    next: null,
    prev: null,
  },
  results: [],
};

export async function fetchCharacters({
  page,
  search = '',
  signal,
}: FetchCharactersParams): Promise<CharactersResponse> {
  const params = new URLSearchParams();
  params.set('page', String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch.length > 0) {
    params.set('name', trimmedSearch);
  }

  const response = await fetch(`${API_BASE_URL}/character?${params.toString()}`, { signal });

  if (response.status === 404) {
    return EMPTY_CHARACTERS_RESPONSE;
  }

  if (!response.ok) {
    throw new ApiError(`Failed to load characters (HTTP ${response.status})`, response.status);
  }

  return (await response.json()) as CharactersResponse;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_BASE_URL}/character/${encodeURIComponent(id)}`, { signal });

  if (response.status === 404) {
    throw new ApiError(`Character #${id} was not found`, 404);
  }

  if (!response.ok) {
    throw new ApiError(
      `Failed to load character #${id} (HTTP ${response.status})`,
      response.status,
    );
  }

  return (await response.json()) as Character;
}
