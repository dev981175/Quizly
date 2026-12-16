import { Search } from 'lucide-react'

const levels = ['All levels', 'Beginner', 'Intermediate', 'Advanced']
const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'shortest', label: 'Shortest first' },
  { value: 'longest', label: 'Longest first' },
]

export default function QuizLibraryFilters({
  categories,
  category,
  onCategoryChange,
  search,
  onSearchChange,
  level,
  onLevelChange,
  sort,
  onSortChange,
  onClear,
  hasFilters,
}) {
  return (
    <div className="library-filters">
      <div className="library-toolbar">
        <div className="library-tabs" role="group" aria-label="Filter quizzes by topic">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={category === item ? 'library-tab active-tab' : 'library-tab'}
              aria-pressed={category === item}
              onClick={() => onCategoryChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <input
            aria-label="Search quizzes"
            placeholder="Search quizzes"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <kbd aria-hidden="true">/</kbd>
        </label>
      </div>
      <div className="library-filter-options">
        <label className="filter-select">
          <span>Difficulty</span>
          <select value={level} onChange={(event) => onLevelChange(event.target.value)}>
            {levels.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-select">
          <span>Sort by</span>
          <select value={sort} onChange={(event) => onSortChange(event.target.value)}>
            {sortOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button className="clear-filters" type="button" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
