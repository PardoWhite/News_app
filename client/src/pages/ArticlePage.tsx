import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addBookmark, fetchArticleById, removeBookmark } from '../api/newsApi';
import { useAuth } from '../context/useAuth';
import type { ArticleDetail } from '../types/news';
import styles from './ArticlePage.module.css';

export function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState<boolean>(false);

  useEffect(() => {
    const numericId = Number(id);
    if (!numericId || Number.isNaN(numericId)) {
      setError('Некоректний id новини');
      setLoading(false);
      return;
    }

    async function loadArticle() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchArticleById(numericId, token);
        setArticle(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Новину не знайдено');
      } finally {
        setLoading(false);
      }
    }

    loadArticle();
  }, [id, token]);

  async function handleToggleBookmark() {
    if (!article) return;
    if (!user || !token) {
      navigate('/login');
      return;
    }

    setToggling(true);
    try {
      if (article.isBookmarked) {
        await removeBookmark(token, article.id);
      } else {
        await addBookmark(token, article.id);
      }
      setArticle({ ...article, isBookmarked: !article.isBookmarked });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося оновити закладку');
    } finally {
      setToggling(false);
    }
  }

  if (loading) {
    return <div className={styles.stateBox}>Завантаження новини...</div>;
  }

  if (error || !article) {
    return (
      <div className={styles.stateBox}>
        <p>{error || 'Новину не знайдено'}</p>
        <Link to="/" className={styles.backLink}>
          ← Назад на головну
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(article.publishedAt).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className={styles.articleCard}>
      <div className={styles.topBar}>
        <Link to="/" className={styles.backLink}>
          ← Усі новини
        </Link>

        <span
          className={styles.categoryBadge}
          style={{ backgroundColor: article.category.color }}
        >
          {article.category.name}
        </span>
      </div>

      <h1 className={styles.title}>{article.title}</h1>

      <div className={styles.meta}>
        <span>
          Джерело: <strong>{article.sourceName}</strong>
        </span>
        <span>·</span>
        <span>{formattedDate}</span>
        <span>·</span>
        <span>{article.readMinutes} хв читання</span>
      </div>

      <p className={styles.lead}>{article.summary}</p>

      <div className={styles.content}>
        {article.content.split('\n\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <div className={styles.footerActions}>
        <button
          type="button"
          onClick={handleToggleBookmark}
          disabled={toggling}
          className={
            article.isBookmarked
              ? `${styles.bookmarkBtn} ${styles.bookmarkActive}`
              : styles.bookmarkBtn
          }
        >
          {article.isBookmarked ? 'Прибрати із закладок' : 'Зберегти в закладки'}
        </button>

        <a
          href={article.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.sourceBtn}
        >
          Читати в джерелі ↗
        </a>
      </div>
    </article>
  );
}
