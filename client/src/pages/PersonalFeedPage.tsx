import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addBookmark,
  fetchCategories,
  fetchPersonalFeed,
  removeBookmark,
} from '../api/newsApi';
import { NewsCard } from '../components/NewsCard';
import { useAuth } from '../context/AuthContext';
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
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // Ігноруємо, якщо категорії не завантажились
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token || !user) return;

    let active = true;
    setLoading(true);
    setError(null);

    fetchPersonalFeed(token)
      .then((data) => {
        if (active) {
          setArticles(data.items);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Помилка завантаження персональної стрічки'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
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
      setStatusMsg('Підписки на теми оновлено!');
    } catch (err: unknown) {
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
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Помилка оновлення закладки');
    } finally {
      setTogglingId(null);
    }
  }

  if (authLoading) {
    return <div className={styles.stateBox}>Перевіряємо профіль...</div>;
  }

  if (!user || !token) {
    return (
      <section className={styles.guestCard}>
        <h1>Персональна стрічка</h1>
        <p>
          Увійдіть у свій акаунт, щоб обрати улюблені теми новин (наприклад,
          Технології чи Кібербезпека) і бачити власну добірку.
        </p>
        <div className={styles.guestActions}>
          <Link to="/login" className={styles.primaryBtn}>
            Увійти
          </Link>
          <Link to="/register" className={styles.secondaryBtn}>
            Створити акаунт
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
              Позначте цікаві теми, щоб формувати власну добірку новин.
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
                aria-pressed={active}
              >
                <span>{active ? '✓ ' : '+ '}</span>
                <span>{cat.name}</span>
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
        <div className={styles.stateBox}>Формуємо вашу стрічку...</div>
      ) : articles.length === 0 ? (
        <div className={styles.stateBox}>
          Оберіть хоча б одну тему вище та натисніть «Зберегти теми», щоб
          побачити новини.
        </div>
      ) : (
        <section className={styles.grid} aria-label="Новини персональної стрічки">
          {articles.map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              onToggleBookmark={handleToggleBookmark}
              isToggling={togglingId === article.id}
            />
          ))}
        </section>
      )}
    </div>
  );
}
