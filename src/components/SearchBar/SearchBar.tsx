import { useState, type FormEvent } from 'react';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  initialQuery: string;
  onSearch: (query: string) => void;
}

export function SearchBar({ initialQuery, onSearch }: SearchBarProps) {
  const [value, setValue] = useState(initialQuery);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value);
  };

  const handleClear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <search>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.inputWrap}>
          <label htmlFor="character-search" className="sr-only">
            Search characters
          </label>
          <input
            id="character-search"
            type="search"
            className={styles.input}
            placeholder="Search characters by name…"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </div>
        <button type="submit" className={styles.submitButton}>
          Search
        </button>
        {(value.length > 0 || initialQuery.length > 0) && (
          <button type="button" className={styles.clearButton} onClick={handleClear}>
            Clear
          </button>
        )}
      </form>
    </search>
  );
}
