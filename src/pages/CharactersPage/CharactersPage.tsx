import { Outlet, useParams } from 'react-router';
import { CharacterCard } from '../../components/CharacterCard/CharacterCard.tsx';
import { Pagination } from '../../components/Pagination/Pagination.tsx';
import { SearchBar } from '../../components/SearchBar/SearchBar.tsx';
import { useCatalogSearchParams } from '../../hooks/useCatalogSearchParams.ts';
import { useCharacters } from '../../hooks/useCharacters.ts';
import type { Character } from '../../types/character.ts';
import styles from './CharactersPage.module.css';

interface CatalogListProps {
  characters: Character[];
  page: number;
  totalPages: number;
  queryString: string;
  selectedId: string | undefined;
  isLoading: boolean;
  error: string | null;
  onPageChange: (nextPage: number) => void;
  onRetry: () => void;
}

function CatalogList({
  characters,
  page,
  totalPages,
  queryString,
  selectedId,
  isLoading,
  error,
  onPageChange,
  onRetry,
}: CatalogListProps) {
  if (isLoading) {
    return (
      <output className={styles.stateBox} aria-live="polite">
        Loading page {page}…
      </output>
    );
  }

  if (error) {
    return (
      <div className={`${styles.stateBox} ${styles.errorBox}`} role="alert">
        <p>{error}</p>
        <button type="button" className={styles.retryButton} onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (characters.length === 0) {
    return <div className={styles.stateBox}>No characters match your query.</div>;
  }

  return (
    <>
      <div className={styles.grid}>
        {characters.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            queryString={queryString}
            isSelected={selectedId === String(character.id)}
          />
        ))}
      </div>
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
    </>
  );
}

export function CharactersPage() {
  const { id: selectedId } = useParams();
  const { page, search, queryString, setPage, setSearch } = useCatalogSearchParams();
  const { characters, totalPages, totalCount, isLoading, error, retry } = useCharacters(
    page,
    search,
  );

  return (
    <section className={styles.page} aria-labelledby="catalog-heading">
      <header className={styles.header}>
        <div>
          <h1 id="catalog-heading" className={styles.title}>
            Character Catalog
          </h1>
          <p className={styles.subtitle}>
            {isLoading
              ? 'Loading characters…'
              : `${totalCount} character${totalCount === 1 ? '' : 's'} found`}
          </p>
        </div>
        <SearchBar key={search} initialQuery={search} onSearch={setSearch} />
      </header>

      <div
        className={selectedId ? `${styles.workspace} ${styles.workspaceSplit}` : styles.workspace}
      >
        <div className={styles.listColumn}>
          <CatalogList
            characters={characters}
            page={page}
            totalPages={totalPages}
            queryString={queryString}
            selectedId={selectedId}
            isLoading={isLoading}
            error={error}
            onPageChange={setPage}
            onRetry={retry}
          />
        </div>
        <Outlet />
      </div>
    </section>
  );
}
