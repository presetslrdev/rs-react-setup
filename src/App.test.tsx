import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from './router.tsx';
import {
  createJsonResponse,
  MORTY_CHARACTER,
  PAGE_ONE_RESPONSE,
  PAGE_TWO_RESPONSE,
  RICK_CHARACTER,
} from './test/fixtures.ts';

function mockApiFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url.includes('/character/1')) {
      return Promise.resolve(createJsonResponse(RICK_CHARACTER));
    }
    if (url.includes('/character/2')) {
      return Promise.resolve(createJsonResponse(MORTY_CHARACTER));
    }
    if (url.includes('name=Empty')) {
      return Promise.resolve(createJsonResponse({ error: 'There is nothing here' }, 404));
    }
    if (url.includes('name=Rick')) {
      return Promise.resolve(
        createJsonResponse({
          info: { count: 1, pages: 1, next: null, prev: null },
          results: [RICK_CHARACTER],
        }),
      );
    }
    if (url.includes('page=2')) {
      return Promise.resolve(createJsonResponse(PAGE_TWO_RESPONSE));
    }
    return Promise.resolve(createJsonResponse(PAGE_ONE_RESPONSE));
  });
}

function renderAt(initialEntry: string) {
  const router = createMemoryRouter(routes, { initialEntries: [initialEntry] });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Catalog pagination and URL sync', () => {
  it('redirects root path to /characters?page=1 and renders paginated list', async () => {
    mockApiFetch();
    const router = renderAt('/');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(screen.queryByLabelText('Character details')).not.toBeInTheDocument();
  });

  it('normalizes invalid page query param to page=1', async () => {
    mockApiFetch();
    const router = renderAt('/characters?page=-5');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    await waitFor(() => {
      expect(router.state.location.search).toBe('?page=1');
    });
  });

  it('syncs pagination controls with the URL', async () => {
    mockApiFetch();
    const user = userEvent.setup();
    const router = renderAt('/characters?page=1');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2');
  });
});

describe('Catalog search and empty/error states', () => {
  it('reflects search in URL, resets page to 1, and supports clearing', async () => {
    mockApiFetch();
    const user = userEvent.setup();
    const router = renderAt('/characters?page=2');

    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Search characters'), 'Rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('1 character found')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1&search=Rick');

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1');
  });

  it('shows empty state when search returns no matches', async () => {
    mockApiFetch();
    renderAt('/characters?page=1&search=Empty');

    expect(await screen.findByText('No characters match your query.')).toBeInTheDocument();
  });

  it('shows error alert and recovers via Try again button', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 500));
    fetchMock.mockResolvedValueOnce(createJsonResponse(PAGE_ONE_RESPONSE));

    const user = userEvent.setup();
    renderAt('/characters?page=1');

    expect(await screen.findByRole('alert')).toHaveTextContent('HTTP 500');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });
});

describe('Master-detail Outlet view', () => {
  it('opens and closes detail panel via Outlet while preserving URL query', async () => {
    mockApiFetch();
    const user = userEvent.setup();
    const router = renderAt('/characters?page=1');

    await user.click(await screen.findByRole('link', { name: /Rick Sanchez/iu }));

    expect(router.state.location.pathname).toBe('/characters/1');
    expect(router.state.location.search).toBe('?page=1');
    expect(await screen.findByText('Earth (C-137)')).toBeInTheDocument();
    expect(screen.getByText('Genius')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close details' }));

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');
    expect(screen.queryByLabelText('Character details')).not.toBeInTheDocument();
  });

  it('shows detail error state and retries loading character details', async () => {
    let detailAttempts = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/character/1')) {
        detailAttempts += 1;
        return Promise.resolve(
          detailAttempts === 1 ? createJsonResponse({}, 404) : createJsonResponse(RICK_CHARACTER),
        );
      }
      return Promise.resolve(createJsonResponse(PAGE_ONE_RESPONSE));
    });

    const user = userEvent.setup();
    renderAt('/characters/1?page=1');

    expect(await screen.findByText('Character #1 was not found')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Earth (C-137)')).toBeInTheDocument();
  });
});

describe('About and 404 routes', () => {
  it('navigates to About page and renders RS School link', async () => {
    mockApiFetch();
    const user = userEvent.setup();
    renderAt('/characters?page=1');

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(
      await screen.findByRole('heading', { name: 'About Character Catalog' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'RS School React Course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('renders 404 page for unknown routes and navigates back to catalog', async () => {
    mockApiFetch();
    const user = userEvent.setup();
    const router = renderAt('/does-not-exist');

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText('/does-not-exist')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to Character Catalog' }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters');
  });
});
