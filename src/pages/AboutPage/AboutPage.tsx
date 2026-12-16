import { Link } from 'react-router';
import styles from './AboutPage.module.css';

export function AboutPage() {
  return (
    <section className={styles.container} aria-labelledby="about-heading">
      <header>
        <h1 id="about-heading" className={styles.title}>
          About Character Catalog
        </h1>
        <p className={styles.lead}>
          A single-page application built for RS School React Task 2 (Routing), focused on
          URL-driven state, nested layouts with Outlet, and end-to-end tested user journeys.
        </p>
      </header>

      <article className={styles.card}>
        <h2 className={styles.cardTitle}>Author</h2>
        <p className={styles.lead}>
          Built by <strong>Denis Esis</strong> (
          <a href="https://github.com/presetslrdev" target="_blank" rel="noreferrer">
            @presetslrdev
          </a>
          ) as part of the Rolling Scopes School React program.
        </p>
        <div className={styles.links}>
          <a
            href="https://rs.school/courses/reactjs"
            target="_blank"
            rel="noreferrer"
            className={styles.linkButton}
          >
            RS School React Course
          </a>
          <Link to="/characters?page=1" className={styles.linkButton}>
            Browse Characters
          </Link>
        </div>
      </article>

      <article className={styles.card}>
        <h2 className={styles.cardTitle}>Architecture &amp; Stack</h2>
        <ul className={styles.list}>
          <li>React 19 + TypeScript (strict mode) + Vite</li>
          <li>React Router v8 (data mode) with nested layout and master-detail Outlet</li>
          <li>URL-synced pagination and search filtering via Rick &amp; Morty REST API</li>
          <li>Vitest + React Testing Library for unit/integration tests and Playwright for E2E</li>
        </ul>
      </article>
    </section>
  );
}
