import type { Character, CharactersResponse } from '../types/character.ts';

export const RICK_CHARACTER: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: 'Genius',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com/api/location/1' },
  location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: [
    'https://rickandmortyapi.com/api/episode/1',
    'https://rickandmortyapi.com/api/episode/2',
  ],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
};

export const MORTY_CHARACTER: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'unknown', url: '' },
  location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/2',
  created: '2017-11-04T18:50:21.651Z',
};

export const SUMMER_CHARACTER: Character = {
  id: 3,
  name: 'Summer Smith',
  status: 'Dead',
  species: 'Human',
  type: '',
  gender: 'Female',
  origin: { name: 'Earth (Replacement Dimension)', url: '' },
  location: { name: 'Earth (Replacement Dimension)', url: '' },
  image: 'https://rickandmortyapi.com/api/character/avatar/3.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/6'],
  url: 'https://rickandmortyapi.com/api/character/3',
  created: '2017-11-04T19:09:56.428Z',
};

export const ALIEN_CHARACTER: Character = {
  id: 4,
  name: 'Abadango Cluster Princess',
  status: 'unknown',
  species: 'Alien',
  type: '',
  gender: 'Female',
  origin: { name: 'Abadango', url: '' },
  location: { name: 'Abadango', url: '' },
  image: 'https://rickandmortyapi.com/api/character/avatar/4.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/27'],
  url: 'https://rickandmortyapi.com/api/character/4',
  created: '2017-11-04T19:50:28.250Z',
};

export const PAGE_ONE_RESPONSE: CharactersResponse = {
  info: {
    count: 4,
    pages: 2,
    next: 'https://rickandmortyapi.com/api/character?page=2',
    prev: null,
  },
  results: [RICK_CHARACTER, MORTY_CHARACTER],
};

export const PAGE_TWO_RESPONSE: CharactersResponse = {
  info: {
    count: 4,
    pages: 2,
    next: null,
    prev: 'https://rickandmortyapi.com/api/character?page=1',
  },
  results: [SUMMER_CHARACTER, ALIEN_CHARACTER],
};

export function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
