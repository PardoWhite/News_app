import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchBookmarks, removeBookmark } from '../api/newsApi';
import { NewsFeedList } from '../components/NewsFeedList';
import { useAuth } from '../context/useAuth';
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

    async function loadBookmarks() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchBookmarks(token as string);
        setBookmarks(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Не вдалося завантажити закладки'
        );
      } finally {
        setLoading(false);
      }
    }

    loadBookmarks();
  }, [user, token]);

  async function handleRemoveBookmark(articleId: number) {
    if (!token) return;
    setTogglingId(articleId);
    try {
      await removeBookmark(token, articleId);
      setBookmarks((prev) => prev.filter((item) => item.id !== articleId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося видалити закладку');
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
        <p>Увійдіть у профіль, щоб бачити свої збережені новини.</p>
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
        <p className={styles.subtitle}>Статті, які ви додали у закладки.</p>
      </section>

      {error && (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className={styles.stateBox}>Завантаження закладок...</div>
      ) : bookmarks.length === 0 ? (
        <div className={styles.stateBox}>
          Закладок поки немає. Можна додати новини зі{' '}
          <Link to="/" style={{ color: 'var(--color-link)', fontWeight: 700 }}>
            головної сторінки
          </Link>
          .
        </div>
      ) : (
        <NewsFeedList
          articles={bookmarks}
          onToggleBookmark={(id) => handleRemoveBookmark(id)}
          togglingId={togglingId}
        />
      )}
    </div>
  );
}
