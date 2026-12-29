import type { Category } from '../types/news';
import styles from './CategoryFilter.module.css';

interface CategoryFilterProps {
  categories: Category[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
}

export function CategoryFilter({
  categories,
  selectedSlug,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div className={styles.filterRow}>
      <button
        type="button"
        onClick={() => onSelect('all')}
        className={
          selectedSlug === 'all' ? `${styles.chip} ${styles.chipActive}` : styles.chip
        }
      >
        Усі теми
      </button>

      {categories.map((cat) => {
        const isSelected = selectedSlug === cat.slug;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.slug)}
            className={isSelected ? `${styles.chip} ${styles.chipActive}` : styles.chip}
            style={
              isSelected
                ? { backgroundColor: cat.color, borderColor: cat.color }
                : undefined
            }
          >
            <span>{cat.name}</span>
            {typeof cat.articleCount === 'number' && (
              <span className={styles.count}>{cat.articleCount}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
