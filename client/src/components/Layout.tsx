import { NavLink, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Layout.module.css';

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandBadge} aria-hidden="true">
              SN
            </span>
            <span className={styles.brandText}>СтрічкаНовин</span>
          </Link>

          <nav className={styles.nav} aria-label="Основна навігація">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
              }
            >
              Усі новини
            </NavLink>
            <NavLink
              to="/feed"
              className={({ isActive }) =>
                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
              }
            >
              Моя стрічка
            </NavLink>
            <NavLink
              to="/bookmarks"
              className={({ isActive }) =>
                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
              }
            >
              Закладки
            </NavLink>
          </nav>

          <div className={styles.authBox}>
            {user ? (
              <>
                <span className={styles.userName}>{user.name}</span>
                <button
                  type="button"
                  onClick={logout}
                  className={styles.logoutBtn}
                >
                  Вийти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={styles.loginLink}>
                  Увійти
                </Link>
                <Link to="/register" className={styles.registerLink}>
                  Реєстрація
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={`container ${styles.main}`}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <span>СтрічкаНовин · Курсовий проєкт (React, TypeScript, Express, Prisma)</span>
          <span>Тематичний агрегатор новин із персональною стрічкою</span>
        </div>
      </footer>
    </div>
  );
}
