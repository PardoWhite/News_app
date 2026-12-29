import type { ArticleSummary } from '../types/news';
import { NewsCard } from './NewsCard';
import styles from './NewsFeedList.module.css';

interface NewsFeedListProps {
  articles: ArticleSummary[];
  onToggleBookmark: (articleId: number, currentStatus: boolean) => void;
  togglingId?: number | null;
  groupByDate?: boolean;
}

interface ArticleGroup {
  key: string;
  label: string;
  items: ArticleSummary[];
}

function getLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDateHeading(isoString: string): string {
  const target = new Date(isoString);
  const now = new Date();

  const todayKey = getLocalDateKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);
  const targetKey = getLocalDateKey(target);

  if (targetKey === todayKey) return 'Сьогодні';
  if (targetKey === yesterdayKey) return 'Вчора';

  const sameYear = target.getFullYear() === now.getFullYear();
  return target.toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

function groupArticlesByDate(articles: ArticleSummary[]): ArticleGroup[] {
  const groups: ArticleGroup[] = [];

  for (const article of articles) {
    const key = getLocalDateKey(new Date(article.publishedAt));
    const lastGroup = groups[groups.length - 1];

    if (lastGroup && lastGroup.key === key) {
      lastGroup.items.push(article);
    } else {
      groups.push({
        key,
        label: formatDateHeading(article.publishedAt),
        items: [article],
      });
    }
  }

  return groups;
}

export function NewsFeedList({
  articles,
  onToggleBookmark,
  togglingId = null,
  groupByDate = true,
}: NewsFeedListProps) {
  if (!groupByDate) {
    return (
      <section className={styles.feedSurface} aria-label="Стрічка новин">
        <div className={styles.feedItems}>
          {articles.map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              onToggleBookmark={onToggleBookmark}
              isToggling={togglingId === article.id}
            />
          ))}
        </div>
        <div className={styles.feedEnd}>Усі новини переглянуто · {articles.length}</div>
      </section>
    );
  }

  const groups = groupArticlesByDate(articles);

  return (
    <section className={styles.feedSurface} aria-label="Стрічка новин">
      {groups.map((group) => (
        <div key={group.key} className={styles.dateGroup}>
          <div className={styles.dateHeader}>
            <span className={styles.dateLabel}>{group.label}</span>
            <span className={styles.dateCount}>{group.items.length}</span>
          </div>

          <div className={styles.feedItems}>
            {group.items.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                onToggleBookmark={onToggleBookmark}
                isToggling={togglingId === article.id}
              />
            ))}
          </div>
        </div>
      ))}

      <div className={styles.feedEnd}>
        Ви долистали до кінця стрічки · всього {articles.length}
      </div>
    </section>
  );
}
