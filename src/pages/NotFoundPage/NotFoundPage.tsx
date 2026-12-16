import { Link, useLocation } from 'react-router';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className={styles.wrapper} aria-labelledby="not-found-heading">
      <p className={styles.code}>404</p>
      <h1 id="not-found-heading" className={styles.heading}>
        Page not found
      </h1>
      <p className={styles.message}>
        The route <code className={styles.path}>{pathname}</code> does not exist in this dimension.
      </p>
      <Link to="/characters?page=1" className={styles.backLink}>
        Back to Character Catalog
      </Link>
    </section>
  );
}
