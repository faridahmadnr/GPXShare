import React from 'react';
import { Search, MapPin, ArrowUpDown } from 'lucide-react';
import type { SortOption } from '../types/route';
import { INDONESIA_PROVINCES } from '../data/indonesiaProvinces';
import type { TranslationCopy } from '../i18n/translations';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedProvince: string;
  onProvinceChange: (province: string) => void;
  selectedSort: SortOption;
  onSortChange: (sort: SortOption) => void;
  resultCount: number;
  t: TranslationCopy['filterBar'];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedProvince,
  onProvinceChange,
  selectedSort,
  onSortChange,
  resultCount,
  t,
}) => {
  return (
    <div className="py-4 border-b border-[var(--border-primary)] bg-[var(--bg-sticky)] sticky top-16 z-20 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Left Side: Search Bar + Lokasi Dropdown side-by-side */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-grow max-w-2xl">
          {/* Search Bar on the Left */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-[var(--bg-surface-muted)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs pl-9 pr-3 py-2 border border-[var(--border-strong)] focus:outline-none focus:border-[var(--text-primary)] transition-colors"
            />
          </div>

          {/* Filter Lokasi Dropdown to the Right of Search */}
          <div className="flex items-center gap-2 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] px-3 py-2 focus-within:border-[var(--text-primary)] transition-colors flex-shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[var(--text-secondary)] flex-shrink-0" />
            <select
              value={selectedProvince}
              onChange={(e) => onProvinceChange(e.target.value)}
              className="w-full bg-transparent text-[var(--text-primary)] text-xs font-mono uppercase focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.allLocations}
              </option>
              {INDONESIA_PROVINCES.map((prov) => (
                <option key={prov} value={prov} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {prov}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Side: Sorting + Results Counter */}
        <div className="flex items-center justify-between md:justify-end gap-2.5 sm:gap-3 flex-shrink-0 min-w-0">
          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] px-2.5 sm:px-3 py-2 focus-within:border-[var(--text-primary)] transition-colors min-w-0 flex-1 md:flex-initial">
            <ArrowUpDown className="w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0" />
            <span className="text-[11px] text-[var(--text-muted)] uppercase font-mono flex-shrink-0">{t.sortLabel}</span>
            <select
              value={selectedSort}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="w-full min-w-0 bg-transparent text-[var(--text-primary)] text-xs font-mono uppercase focus:outline-none cursor-pointer"
            >
              <option value="POPULAR" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.sortPopular}
              </option>
              <option value="NEWEST" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.sortNewest}
              </option>
              <option value="DISTANCE" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.sortDistance}
              </option>
            </select>
          </div>

          {/* Total Count */}
          <span className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap pl-2 border-l border-[var(--border-strong)]">
            <span className="text-[var(--text-primary)] font-bold">{resultCount}</span> {t.tracks}
          </span>
        </div>
      </div>
    </div>
  );
};
