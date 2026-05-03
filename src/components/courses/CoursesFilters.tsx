'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useCallback } from 'react';

const CATEGORIES = [
  'Web Development',
  'Mobile Development',
  'Data Science',
  'Machine Learning',
  'DevOps',
  'Design',
  'Business',
  'Marketing',
  'Other',
];

const LEVELS = ['beginner', 'intermediate', 'advanced'];

interface CoursesFiltersProps {
  currentFilters: {
    search?: string;
    category?: string;
    level?: string;
  };
}

export default function CoursesFilters({ currentFilters }: CoursesFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams();
      if (currentFilters.search) params.set('search', currentFilters.search);
      if (currentFilters.category) params.set('category', currentFilters.category);
      if (currentFilters.level) params.set('level', currentFilters.level);

      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete('page');
      router.push(`${pathname}?${params.toString()}`);
    },
    [currentFilters, pathname, router]
  );

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">
          Search
        </label>
        <input
          type="text"
          defaultValue={currentFilters.search || ''}
          placeholder="Search courses..."
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              updateFilter('search', (e.target as HTMLInputElement).value);
            }
          }}
        />
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">
          Category
        </label>
        <div className="space-y-1">
          <button
            onClick={() => updateFilter('category', '')}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
              !currentFilters.category
                ? 'bg-brand-50 text-brand-700 font-medium'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => updateFilter('category', cat === currentFilters.category ? '' : cat)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                currentFilters.category === cat
                  ? 'bg-brand-50 text-brand-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Level */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">
          Level
        </label>
        <div className="space-y-1">
          <button
            onClick={() => updateFilter('level', '')}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
              !currentFilters.level
                ? 'bg-brand-50 text-brand-700 font-medium'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Levels
          </button>
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              onClick={() => updateFilter('level', lvl === currentFilters.level ? '' : lvl)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm capitalize transition-colors ${
                currentFilters.level === lvl
                  ? 'bg-brand-50 text-brand-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
