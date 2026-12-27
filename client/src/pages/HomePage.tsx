import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  addBookmark,
  fetchArticles,
  fetchCategories,
  removeBookmark,
} from '../api/newsApi';
import { CategoryFilter } from '../components/CategoryFilter';
import { NewsCard } from '../components/NewsCard';
import { useAuth } from '../context/AuthContext';
import type { ArticleSummary, Category } from '../types/news';
import styles from './HomePage.module.css';

export function HomePage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchInput, setSearchInput] = useState<string>('');
  const [appliedSearch, setAppliedSearch] = useState<string>('');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // Категорії не критичні, якщо список новин завантажиться окремо
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchArticles({
      category: selectedCategory,
      search: appliedSearch,
      sort,
      token,
    })
      .then((data) => {
        if (active) {
          setArticles(data.items);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Помилка завантаження новин'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, appliedSearch, sort, token]);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput);
  }

  function handleResetFilters() {
    setSelectedCategory('all');
    setSearchInput('');
    setAppliedSearch('');
    setSort('newest');
  }

  async function handleToggleBookmark(articleId: number, currentStatus: boolean) {
    if (!user || !token) {
      navigate('/login');
      return;
    }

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
      setError(
        err instanceof Error ? err.message : 'Не вдалося оновити закладку'
      );
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className={styles.title}>Актуальні новини в одній стрічці</h1>
          <p className={styles.subtitle}>
            Обирайте теми, шукайте матеріали за ключовими словами та формуйте
            власну персональну стрічку.
          </p>
        </div>

        <form className={styles.searchForm} onSubmit={handleSearchSubmit}>
          <label htmlFor="news-search" className={styles.srOnly}>
            Пошук новин
          </label>
          <input
            id="news-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Пошук за назвою або джерелом..."
            className={styles.searchInput}
          />
          <button type="submit" className={styles.searchBtn}>
            Знайти
          </button>
        </form>
      </section>

      <section className={styles.controls} aria-label="Фільтри стрічки">
        <CategoryFilter
          categories={categories}
          selectedSlug={selectedCategory}
          onSelect={setSelectedCategory}
        />

        <div className={styles.sortRow}>
          <span className={styles.resultCount}>
            Знайдено новин: <strong>{articles.length}</strong>
          </span>

          <div className={styles.sortControls}>
            <label htmlFor="sort-select" className={styles.sortLabel}>
              Сортування:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) =>
                setSort(e.target.value === 'oldest' ? 'oldest' : 'newest')
              }
              className={styles.sortSelect}
            >
              <option value="newest">Спочатку новіші</option>
              <option value="oldest">Спочатку старіші</option>
            </select>
          </div>
        </div>
      </section>

      {error && (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className={styles.stateBox}>Завантажуємо новини...</div>
      ) : articles.length === 0 ? (
        <div className={styles.stateBox}>
          <p>За вашим запитом новин не знайдено.</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className={styles.resetBtn}
          >
            Скинути фільтри
          </button>
        </div>
      ) : (
        <section className={styles.grid} aria-label="Список новин">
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
