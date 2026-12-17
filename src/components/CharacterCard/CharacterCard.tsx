import { Link } from 'react-router';
import type { Character, CharacterStatus } from '../../types/character.ts';
import styles from './CharacterCard.module.css';

interface CharacterCardProps {
  character: Character;
  queryString: string;
  isSelected: boolean;
}

function getStatusClass(status: CharacterStatus): string {
  switch (status) {
    case 'Alive':
      return styles.alive;
    case 'Dead':
      return styles.dead;
    default:
      return styles.unknown;
  }
}

export function CharacterCard({ character, queryString, isSelected }: CharacterCardProps) {
  return (
    <Link
      to={`/characters/${character.id}?${queryString}`}
      className={isSelected ? `${styles.card} ${styles.cardSelected}` : styles.card}
      aria-current={isSelected ? 'page' : undefined}
    >
      <div className={styles.imageWrap}>
        <img
          src={character.image}
          alt={character.name}
          className={styles.image}
          loading="lazy"
          width={300}
          height={300}
        />
      </div>
      <div className={styles.body}>
        <h2 className={styles.name}>{character.name}</h2>
        <div className={styles.meta}>
          <span
            className={`${styles.statusDot} ${getStatusClass(character.status)}`}
            aria-hidden="true"
          />
          <span>
            {character.status} — {character.species}
          </span>
        </div>
        <p className={styles.location} title={character.location.name}>
          {character.location.name}
        </p>
      </div>
    </Link>
  );
}
