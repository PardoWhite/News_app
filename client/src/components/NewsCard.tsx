import { Link } from 'react-router-dom';
import type { ArticleSummary } from '../types/news';
import styles from './NewsCard.module.css';

interface NewsCardProps {
  article: ArticleSummary;
  onToggleBookmark: (articleId: number, currentStatus: boolean) => void;
  isToggling?: boolean;
}

export function NewsCard({
  article,
  onToggleBookmark,
  isToggling = false,
}: NewsCardProps) {
  const timeText = new Date(article.publishedAt).toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className={styles.item}>
      <div className={styles.timeCol}>
        <time dateTime={article.publishedAt} className={styles.time}>
          {timeText}
        </time>
      </div>

      <div className={styles.content}>
        <div className={styles.metaTop}>
          <time dateTime={article.publishedAt} className={styles.timeMobile}>
            {timeText}
          </time>
          <span className={styles.sourceName}>{article.sourceName}</span>
          <span className={styles.dotSep}>·</span>
          <span className={styles.categoryLabel} style={{ color: article.category.color }}>
            <span
              className={styles.categoryDot}
              style={{ backgroundColor: article.category.color }}
              aria-hidden="true"
            />
            {article.category.name}
          </span>
          <span className={styles.dotSep}>·</span>
          <span className={styles.readTime}>{article.readMinutes} хв читання</span>
        </div>

        <Link to={`/news/${article.id}`} className={styles.articleLink}>
          <h2 className={styles.title}>{article.title}</h2>
          <p className={styles.summary}>{article.summary}</p>
        </Link>

        <div className={styles.actions}>
          <Link to={`/news/${article.id}`} className={styles.readMoreLink}>
            Читати далі <span aria-hidden="true">→</span>
          </Link>

          <button
            type="button"
            onClick={() => onToggleBookmark(article.id, article.isBookmarked)}
            disabled={isToggling}
            className={
              article.isBookmarked
                ? `${styles.bookmarkBtn} ${styles.bookmarkActive}`
                : styles.bookmarkBtn
            }
            aria-label={
              article.isBookmarked ? 'Прибрати із закладок' : 'Зберегти в закладки'
            }
          >
            <svg
              className={styles.bookmarkIcon}
              viewBox="0 0 24 24"
              fill={article.isBookmarked ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
            </svg>
            <span>{article.isBookmarked ? 'Збережено' : 'Зберегти'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
