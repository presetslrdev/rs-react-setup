import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useCharacterDetails } from '../../hooks/useCharacterDetails.ts';
import type { Character } from '../../types/character.ts';
import styles from './CharacterDetailPage.module.css';

interface CharacterDetailBodyProps {
  character: Character;
}

function CharacterDetailBody({ character }: CharacterDetailBodyProps) {
  return (
    <>
      <img
        src={character.image}
        alt={character.name}
        className={styles.portrait}
        width={360}
        height={360}
      />
      <div className={styles.content}>
        <h2 className={styles.name}>{character.name}</h2>
        <dl className={styles.detailsList}>
          <dt>Status</dt>
          <dd>{character.status}</dd>
          <dt>Species</dt>
          <dd>{character.species}</dd>
          {character.type ? (
            <>
              <dt>Type</dt>
              <dd>{character.type}</dd>
            </>
          ) : null}
          <dt>Gender</dt>
          <dd>{character.gender}</dd>
          <dt>Origin</dt>
          <dd>{character.origin.name}</dd>
          <dt>Location</dt>
          <dd>{character.location.name}</dd>
          <dt>Episodes</dt>
          <dd>{character.episode.length}</dd>
        </dl>
      </div>
    </>
  );
}

export function CharacterDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { character, isLoading, error, retry } = useCharacterDetails(id);

  const handleClose = () => {
    const query = searchParams.toString();
    void navigate(query ? `/characters?${query}` : '/characters?page=1');
  };

  return (
    <aside className={styles.panel} aria-label="Character details">
      <div className={styles.panelHeader}>
        <p className={styles.panelLabel}>Character Details</p>
        <button
          type="button"
          className={styles.closeButton}
          onClick={handleClose}
          aria-label="Close details"
        >
          Close
        </button>
      </div>

      {isLoading ? (
        <output className={styles.state} aria-live="polite">
          Loading character details…
        </output>
      ) : error ? (
        <div className={`${styles.state} ${styles.error}`} role="alert">
          <p>{error}</p>
          <button type="button" className={styles.retryButton} onClick={retry}>
            Try again
          </button>
        </div>
      ) : character ? (
        <CharacterDetailBody character={character} />
      ) : null}
    </aside>
  );
}
