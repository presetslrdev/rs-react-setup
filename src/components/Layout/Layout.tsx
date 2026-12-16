import { Link, NavLink, Outlet } from 'react-router';
import styles from './Layout.module.css';

export function Layout() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/characters?page=1" className={styles.brand}>
            <span className={styles.brandDot} aria-hidden="true" />
            <span>Character Catalog</span>
          </Link>

          <nav aria-label="Primary navigation" className={styles.nav}>
            <NavLink
              to="/characters?page=1"
              className={({ isActive }) =>
                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
              }
            >
              Catalog
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
              }
            >
              About
            </NavLink>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        Character Catalog — RS School React Course · Data powered by the Rick &amp; Morty API
      </footer>
    </div>
  );
}
