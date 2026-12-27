import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchBookmarks, removeBookmark } from '../api/newsApi';
import { NewsCard } from '../components/NewsCard';
import { useAuth } from '../context/AuthContext';
import type { ArticleSummary } from '../types/news';
import styles from './PersonalFeedPage.module.css';

export function BookmarksPage() {
  const { user, token, isLoading: authLoading } = useAuth();
  const [bookmarks, setBookmarks] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    if (!user || !token) return;

    let active = true;
    setLoading(true);
    setError(null);

    fetchBookmarks(token)
      .then((data) => {
        if (active) setBookmarks(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Не вдалося завантажити закладки'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, token]);

  async function handleRemoveBookmark(articleId: number) {
    if (!token) return;
    setTogglingId(articleId);
    try {
      await removeBookmark(token, articleId);
      setBookmarks((prev) => prev.filter((item) => item.id !== articleId));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Не вдалося видалити закладку'
      );
    } finally {
      setTogglingId(null);
    }
  }

  if (authLoading) {
    return <div className={styles.stateBox}>Завантаження...</div>;
  }

  if (!user || !token) {
    return (
      <section className={styles.guestCard}>
        <h1>Збережені новини</h1>
        <p>Увійдіть у профіль, щоб переглядати та керувати своїми закладками.</p>
        <div className={styles.guestActions}>
          <Link to="/login" className={styles.primaryBtn}>
            Увійти
          </Link>
          <Link to="/register" className={styles.secondaryBtn}>
            Реєстрація
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.topicsPanel}>
        <h1 className={styles.title}>Збережені новини</h1>
        <p className={styles.subtitle}>
          Матеріали, які ви відклали для читання пізніше.
        </p>
      </section>

      {error && (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className={styles.stateBox}>Завантажуємо закладки...</div>
      ) : bookmarks.length === 0 ? (
        <div className={styles.stateBox}>
          У вас поки немає збережених новин. Додайте цікаві статті зі{' '}
          <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
            стрічки новин
          </Link>
          .
        </div>
      ) : (
        <section className={styles.grid} aria-label="Список закладок">
          {bookmarks.map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              onToggleBookmark={(id) => void handleRemoveBookmark(id)}
              isToggling={togglingId === article.id}
            />
          ))}
        </section>
      )}
    </div>
  );
}
