import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  itemsPerPage: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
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
    <div className="mt-12 flex flex-col items-center gap-4 pt-8 border-t border-[#1a1a1f]">
      {/* Navigation buttons */}
      <div className="flex items-center gap-2">
        {/* Prev button */}
        <button
          onClick={() => handlePageSelect(currentPage - 1)}
          disabled={currentPage === 1}
          className={`flex items-center gap-1 px-3 py-2 text-xs font-mono uppercase tracking-wider border transition-colors ${
            currentPage === 1
              ? 'border-zinc-800 text-zinc-600 cursor-not-allowed bg-[#08080a]'
              : 'border-zinc-700 text-zinc-300 hover:text-white hover:border-white bg-[#0e0e12]'
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">PREV</span>
        </button>

        {/* Number buttons */}
        <div className="flex items-center gap-1.5">
          {getPageNumbers().map((p, idx) => {
            if (p === '...') {
              return (
                <span key={`ellipsis-${idx}`} className="px-2 text-xs font-mono text-zinc-600">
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
                    ? 'bg-white text-black border-white'
                    : 'bg-[#0e0e12] text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-600'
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
              ? 'border-zinc-800 text-zinc-600 cursor-not-allowed bg-[#08080a]'
              : 'border-zinc-700 text-zinc-300 hover:text-white hover:border-white bg-[#0e0e12]'
          }`}
        >
          <span className="hidden sm:inline">NEXT</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Showing count indicator */}
      <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest">
        SHOWING {startItem} – {endItem} OF {totalItems} TRACKS
      </div>
    </div>
  );
};
