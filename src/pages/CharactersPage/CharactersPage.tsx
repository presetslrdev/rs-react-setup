import { Outlet } from 'react-router';

export function CharactersPage() {
  return (
    <section aria-labelledby="catalog-heading">
      <h1 id="catalog-heading">Character Catalog</h1>
      <Outlet />
    </section>
  );
}
