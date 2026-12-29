import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addBookmark,
  fetchCategories,
  fetchPersonalFeed,
  removeBookmark,
} from '../api/newsApi';
import { NewsFeedList } from '../components/NewsFeedList';
import { useAuth } from '../context/useAuth';
import type { ArticleSummary, Category } from '../types/news';
import styles from './PersonalFeedPage.module.css';

export function PersonalFeedPage() {
  const { user, token, topicIds, saveTopics, isLoading: authLoading } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [savingTopics, setSavingTopics] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    setSelectedIds(topicIds);
  }, [topicIds]);

  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!token || !user) return;

    async function loadFeed() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPersonalFeed(token as string);
        setArticles(data.items);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Помилка завантаження персональної стрічки'
        );
      } finally {
        setLoading(false);
      }
    }

    loadFeed();
  }, [token, user, topicIds]);

  function toggleCategoryId(categoryId: number) {
    setStatusMsg(null);
    setSelectedIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  }

  async function handleSaveTopics() {
    setSavingTopics(true);
    setError(null);
    setStatusMsg(null);
    try {
      await saveTopics(selectedIds);
      setStatusMsg('Теми збережено');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося зберегти теми');
    } finally {
      setSavingTopics(false);
    }
  }

  async function handleToggleBookmark(articleId: number, currentStatus: boolean) {
    if (!token) return;
    setTogglingId(articleId);
    try {
      if (currentStatus) {
        await removeBookmark(token, articleId);
      } else {
        await addBookmark(token, articleId);
      }
      setArticles((prev) =>
        prev.map((item) =>
          item.id === articleId ? { ...item, isBookmarked: !currentStatus } : item
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка оновлення закладки');
    } finally {
      setTogglingId(null);
    }
  }

  if (authLoading) {
    return <div className={styles.stateBox}>Завантаження профілю...</div>;
  }

  if (!user || !token) {
    return (
      <section className={styles.guestCard}>
        <h1>Персональна стрічка</h1>
        <p>
          Увійдіть в акаунт, щоб обрати улюблені теми новин і бачити тут тільки
          те, що вам цікаво.
        </p>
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
        <div className={styles.topicsHeader}>
          <div>
            <h1 className={styles.title}>Моя персональна стрічка</h1>
            <p className={styles.subtitle}>
              Оберіть теми, які хочете бачити у своїй стрічці.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveTopics}
            disabled={savingTopics}
            className={styles.saveBtn}
          >
            {savingTopics ? 'Збереження...' : 'Зберегти теми'}
          </button>
        </div>

        <div className={styles.topicsGrid}>
          {categories.map((cat) => {
            const active = selectedIds.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategoryId(cat.id)}
                className={
                  active ? `${styles.topicChip} ${styles.topicChipActive}` : styles.topicChip
                }
                style={
                  active
                    ? { backgroundColor: cat.color, borderColor: cat.color }
                    : undefined
                }
              >
                {active ? '✓ ' : '+ '}
                {cat.name}
              </button>
            );
          })}
        </div>

        {statusMsg && <p className={styles.successMsg}>{statusMsg}</p>}
      </section>

      {error && (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className={styles.stateBox}>Завантаження стрічки...</div>
      ) : articles.length === 0 ? (
        <div className={styles.stateBox}>
          Виберіть хоча б одну тему вище та натисніть «Зберегти теми».
        </div>
      ) : (
        <NewsFeedList
          articles={articles}
          onToggleBookmark={handleToggleBookmark}
          togglingId={togglingId}
        />
      )}
    </div>
  );
}
