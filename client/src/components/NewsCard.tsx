import { Link } from 'react-router-dom';
import type { ArticleSummary } from '../types/news';
import styles from './NewsCard.module.css';

interface NewsCardProps {
  article: ArticleSummary;
  onToggleBookmark: (articleId: number, currentStatus: boolean) => void;
  isToggling?: boolean;
}

function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat('uk-UA', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
}

export function NewsCard({
  article,
  onToggleBookmark,
  isToggling = false,
}: NewsCardProps) {
  return (
    <article className={styles.card}>
      <div
        className={styles.accentBar}
        style={{ backgroundColor: article.category.color }}
        aria-hidden="true"
      />

      <div className={styles.cardBody}>
        <div className={styles.metaTop}>
          <span
            className={styles.categoryBadge}
            style={{ backgroundColor: article.category.color }}
          >
            {article.category.name}
          </span>
          <span className={styles.readTime}>{article.readMinutes} хв</span>
        </div>

        <h2 className={styles.title}>
          <Link to={`/news/${article.id}`} className={styles.titleLink}>
            {article.title}
          </Link>
        </h2>

        <p className={styles.summary}>{article.summary}</p>

        <div className={styles.metaBottom}>
          <div className={styles.sourceInfo}>
            <span className={styles.sourceName}>{article.sourceName}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id, article.isBookmarked)}
              disabled={isToggling}
              className={
                article.isBookmarked
                  ? `${styles.bookmarkBtn} ${styles.bookmarkActive}`
                  : styles.bookmarkBtn
              }
              aria-pressed={article.isBookmarked}
            >
              {article.isBookmarked ? 'Збережено' : 'У закладки'}
            </button>
            <Link to={`/news/${article.id}`} className={styles.readMoreLink}>
              Читати
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
