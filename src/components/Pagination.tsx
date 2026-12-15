import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TranslationCopy } from '../i18n/translations';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  itemsPerPage: number;
  t: TranslationCopy['pagination'];
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
  t,
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers array (with ellipsis if many pages)
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const handlePageSelect = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
      // Smooth scroll back to routes section
      const routesSection = document.getElementById('routes-grid-anchor');
      if (routesSection) {
        routesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <div className="mt-12 flex flex-col items-center gap-4 pt-8 border-t border-[var(--border-subtle)]">
      {/* Navigation buttons */}
      <div className="flex items-center gap-2">
        {/* Prev button */}
        <button
          onClick={() => handlePageSelect(currentPage - 1)}
          disabled={currentPage === 1}
          className={`flex items-center gap-1 px-3 py-2 text-xs font-mono uppercase tracking-wider border transition-colors ${
            currentPage === 1
              ? 'border-[var(--border-primary)] text-[var(--text-subtle)] cursor-not-allowed bg-[var(--bg-surface-alt)]'
              : 'border-[var(--border-strong)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)] bg-[var(--bg-surface)]'
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.prev}</span>
        </button>

        {/* Number buttons */}
        <div className="flex items-center gap-1.5">
          {getPageNumbers().map((p, idx) => {
            if (p === '...') {
              return (
                <span key={`ellipsis-${idx}`} className="px-2 text-xs font-mono text-[var(--text-subtle)]">
                  ...
                </span>
              );
            }

            const pageNum = p as number;
            const isActive = pageNum === currentPage;

            return (
              <button
                key={`page-${pageNum}`}
                onClick={() => handlePageSelect(pageNum)}
                className={`w-9 h-9 text-xs font-mono font-bold flex items-center justify-center border transition-all ${
                  isActive
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-strong)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)]'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Next button */}
        <button
          onClick={() => handlePageSelect(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`flex items-center gap-1 px-3 py-2 text-xs font-mono uppercase tracking-wider border transition-colors ${
            currentPage === totalPages
              ? 'border-[var(--border-primary)] text-[var(--text-subtle)] cursor-not-allowed bg-[var(--bg-surface-alt)]'
              : 'border-[var(--border-strong)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)] bg-[var(--bg-surface)]'
          }`}
        >
          <span className="hidden sm:inline">{t.next}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Showing count indicator */}
      <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-widest">
        {t.showing(startItem, endItem, totalItems)}
      </div>
    </div>
  );
};
