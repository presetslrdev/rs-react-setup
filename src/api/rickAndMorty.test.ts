import { afterEach, describe, expect, it, vi } from 'vitest';
import { createJsonResponse, PAGE_ONE_RESPONSE, RICK_CHARACTER } from '../test/fixtures.ts';
import { ApiError, fetchCharacterById, fetchCharacters } from './rickAndMorty.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('fetches paginated characters with optional name filter', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(createJsonResponse(PAGE_ONE_RESPONSE));

    const data = await fetchCharacters({ page: 2, search: '  Rick  ' });

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=Rick',
      { signal: undefined },
    );
    expect(data.results).toHaveLength(2);
  });

  it('returns an empty response when character search responds with 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({ error: 'There is nothing here' }, 404),
    );

    const data = await fetchCharacters({ page: 1, search: 'nonexistent' });

    expect(data.results).toEqual([]);
    expect(data.info.pages).toBe(0);
  });

  it('throws ApiError on server failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(createJsonResponse({}, 500));

    await expect(fetchCharacters({ page: 1 })).rejects.toBeInstanceOf(ApiError);
  });
});

describe('fetchCharacterById', () => {
  it('fetches a single character by id', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(createJsonResponse(RICK_CHARACTER));

    const character = await fetchCharacterById('1');

    expect(character.name).toBe('Rick Sanchez');
  });

  it('throws ApiError on 404 and 503 responses', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    fetchMock.mockResolvedValueOnce(createJsonResponse({ error: 'Not found' }, 404));
    await expect(fetchCharacterById('999')).rejects.toThrow('Character #999 was not found');

    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 503));
    await expect(fetchCharacterById('1')).rejects.toThrow('Failed to load character #1 (HTTP 503)');
  });
});
