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
    <div className={styles.filterRow} role="group" aria-label="Фільтр за темами">
      <button
        type="button"
        onClick={() => onSelect('all')}
        className={
          selectedSlug === 'all'
            ? `${styles.chip} ${styles.chipActive}`
            : styles.chip
        }
        aria-pressed={selectedSlug === 'all'}
      >
        Усі теми
      </button>

      {categories.map((category) => {
        const isSelected = selectedSlug === category.slug;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.slug)}
            className={isSelected ? `${styles.chip} ${styles.chipActive}` : styles.chip}
            style={
              isSelected
                ? { backgroundColor: category.color, borderColor: category.color }
                : undefined
            }
            aria-pressed={isSelected}
          >
            <span>{category.name}</span>
            {typeof category.articleCount === 'number' && (
              <span className={styles.count}>{category.articleCount}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
