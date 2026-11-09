import React from 'react';
import { Search, MapPin, ArrowUpDown } from 'lucide-react';
import type { SortOption } from '../types/route';
import { INDONESIA_PROVINCES } from '../data/indonesiaProvinces';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedProvince: string;
  onProvinceChange: (province: string) => void;
  selectedSort: SortOption;
  onSortChange: (sort: SortOption) => void;
  resultCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedProvince,
  onProvinceChange,
  selectedSort,
  onSortChange,
  resultCount,
}) => {
  return (
    <div className="py-4 border-b border-[#1f1f23] bg-[#070709] sticky top-0 z-20 backdrop-blur-md bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Left Side: Search Bar + Lokasi Dropdown side-by-side */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-grow max-w-2xl">
          {/* Search Bar on the Left */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              placeholder="cari rute unik disekitarmu (Rute Kucing UGM)"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-[#101014] text-white placeholder-zinc-500 text-xs pl-9 pr-3 py-2 border border-[#27272a] focus:outline-none focus:border-white transition-colors"
            />
          </div>

          {/* Filter Lokasi Dropdown to the Right of Search */}
          <div className="flex items-center gap-2 bg-[#101014] border border-[#27272a] px-3 py-2 focus-within:border-white transition-colors flex-shrink-0">
            <MapPin className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
            <select
              value={selectedProvince}
              onChange={(e) => onProvinceChange(e.target.value)}
              className="bg-transparent text-zinc-200 text-xs font-mono uppercase focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL" className="bg-[#101014] text-white">
                ALL LOCATIONS
              </option>
              {INDONESIA_PROVINCES.map((prov) => (
                <option key={prov} value={prov} className="bg-[#101014] text-white">
                  {prov}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Side: Sorting + Results Counter */}
        <div className="flex items-center justify-between md:justify-end gap-3 flex-shrink-0">
          {/* Sort Selector */}
          <div className="flex items-center gap-2 bg-[#101014] border border-[#27272a] px-3 py-2 focus-within:border-white transition-colors">
            <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
            <span className="text-[11px] text-zinc-500 uppercase font-mono">SORT:</span>
            <select
              value={selectedSort}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="bg-transparent text-zinc-200 text-xs font-mono uppercase focus:outline-none cursor-pointer"
            >
              <option value="POPULAR" className="bg-[#101014] text-white">
                MOST DOWNLOADED
              </option>
              <option value="NEWEST" className="bg-[#101014] text-white">
                NEWEST ADDED
              </option>
              <option value="DISTANCE" className="bg-[#101014] text-white">
                DISTANCE (KM)
              </option>
            </select>
          </div>

          {/* Total Count */}
          <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider whitespace-nowrap pl-2 border-l border-zinc-800">
            <span className="text-white font-bold">{resultCount}</span> TRACKS
          </span>
        </div>
      </div>
    </div>
  );
};
