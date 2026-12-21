import type { Page, Route } from '@playwright/test';

const AVATAR_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="100%" height="100%" fill="#1e293b"/></svg>';

const CHARACTERS = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    episode: ['https://rickandmortyapi.com/api/episode/1'],
    url: 'https://rickandmortyapi.com/api/character/1',
    created: '2017-11-04T18:48:46.250Z',
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
    episode: ['https://rickandmortyapi.com/api/episode/1'],
    url: 'https://rickandmortyapi.com/api/character/2',
    created: '2017-11-04T18:50:21.651Z',
  },
  {
    id: 3,
    name: 'Summer Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Female',
    origin: { name: 'Earth (Replacement Dimension)', url: '' },
    location: { name: 'Earth (Replacement Dimension)', url: '' },
    image: 'https://rickandmortyapi.com/api/character/avatar/3.jpeg',
    episode: ['https://rickandmortyapi.com/api/episode/6'],
    url: 'https://rickandmortyapi.com/api/character/3',
    created: '2017-11-04T19:09:56.428Z',
  },
  {
    id: 4,
    name: 'Beth Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Female',
    origin: { name: 'Earth (Replacement Dimension)', url: '' },
    location: { name: 'Earth (Replacement Dimension)', url: '' },
    image: 'https://rickandmortyapi.com/api/character/avatar/4.jpeg',
    episode: ['https://rickandmortyapi.com/api/episode/6'],
    url: 'https://rickandmortyapi.com/api/character/4',
    created: '2017-11-04T19:22:43.665Z',
  },
];

function jsonRoute(route: Route, body: unknown, status = 200) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

function handleCharacterDetail(route: Route, id: number) {
  const found = CHARACTERS.find((item) => item.id === id);
  return found ? jsonRoute(route, found) : jsonRoute(route, { error: 'Character not found' }, 404);
}

function handleCharacterList(route: Route, url: URL) {
  const search = (url.searchParams.get('name') ?? '').toLowerCase();
  const pageNum = Number(url.searchParams.get('page') ?? '1');
  const filtered = search
    ? CHARACTERS.filter((item) => item.name.toLowerCase().includes(search))
    : CHARACTERS;

  if (filtered.length === 0) {
    return jsonRoute(route, { error: 'There is nothing here' }, 404);
  }

  const pageSize = 2;
  const totalPages = Math.ceil(filtered.length / pageSize);
  const start = (pageNum - 1) * pageSize;

  return jsonRoute(route, {
    info: {
      count: filtered.length,
      pages: totalPages,
      next: pageNum < totalPages ? `?page=${pageNum + 1}` : null,
      prev: pageNum > 1 ? `?page=${pageNum - 1}` : null,
    },
    results: filtered.slice(start, start + pageSize),
  });
}

export async function mockRickAndMortyApi(page: Page): Promise<void> {
  await page.route('https://rickandmortyapi.com/api/character/avatar/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/svg+xml', body: AVATAR_SVG }),
  );

  await page.route('https://rickandmortyapi.com/api/character**', (route) => {
    const url = new URL(route.request().url());
    const detailMatch = /^\/api\/character\/(\d+)$/u.exec(url.pathname);
    return detailMatch
      ? handleCharacterDetail(route, Number(detailMatch[1]))
      : handleCharacterList(route, url);
  });
}
