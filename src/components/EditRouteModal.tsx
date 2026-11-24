import React, { useState, useEffect } from 'react';
import { X, Check, Edit3 } from 'lucide-react';
import type { Route, SocialPlatform } from '../types/route';
import { INDONESIA_PROVINCES } from '../data/indonesiaProvinces';
import { SocialIcon } from './SocialIcon';

interface EditRouteModalProps {
  route: Route | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedRoute: Route) => void;
}

export const EditRouteModal: React.FC<EditRouteModalProps> = ({
  route,
  isOpen,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [province, setProvince] = useState('D.I. YOGYAKARTA');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState<'shape' | 'city' | 'trail' | 'speed'>('shape');
  const [author, setAuthor] = useState('');
  const [authorPlatform, setAuthorPlatform] = useState<SocialPlatform>('instagram');
  const [authorHandle, setAuthorHandle] = useState('');
  const [description, setDescription] = useState('');

  // Sync state with incoming route prop
  useEffect(() => {
    if (route) {
      setTitle(route.title);
      setProvince(route.province || 'D.I. YOGYAKARTA');
      setCity(route.city || '');
      setCategory(route.category || 'shape');
      setAuthor(route.author || '');
      setAuthorPlatform(route.authorPlatform || 'instagram');
      setAuthorHandle(route.authorHandle ? route.authorHandle.replace(/^@/, '') : '');
      setDescription(route.description || '');
    }
  }, [route]);

  if (!isOpen || !route) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const rawHandle = authorHandle.trim().replace(/^@/, '');
    const finalHandle = rawHandle ? `@${rawHandle}` : undefined;

    const updatedRoute: Route = {
      ...route,
      title: title.trim().toUpperCase(),
      province: province.toUpperCase(),
      city: city.trim().toUpperCase() || province.toUpperCase(),
      category,
      author: author.trim() || 'Anonymous Athlete',
      authorPlatform: finalHandle ? authorPlatform : undefined,
      authorHandle: finalHandle,
      description: description.trim() || 'Community-contributed GPX running track.',
    };

    onSave(updatedRoute);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#0c0c0f] border border-[#27272a] shadow-2xl my-auto overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1f1f23] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-white" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-300 font-bold">
              [ADMIN] EDIT ROUTE DETAILS
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              JUDUL RUTE <span className="text-white">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white uppercase"
            />
          </div>

          {/* Location: Province & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                PROVINSI
              </label>
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white uppercase"
              >
                {INDONESIA_PROVINCES.map((prov) => (
                  <option key={prov} value={prov} className="bg-zinc-950 text-white">
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                KOTA / KABUPATEN
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Contoh: SLEMAN / JAKPUS"
                className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white uppercase"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              KATEGORI RUTE
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'shape' | 'city' | 'trail' | 'speed')}
              className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white uppercase"
            >
              <option value="shape" className="bg-zinc-950 text-white">GPS ART // BENTUK UNIK</option>
              <option value="city" className="bg-zinc-950 text-white">CITY // JALAN KOTA</option>
              <option value="trail" className="bg-zinc-950 text-white">TRAIL // ALAM & BUKIT</option>
              <option value="speed" className="bg-zinc-950 text-white">SPEED // FLAT & TRACK</option>
            </select>
          </div>

          {/* Author info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                NAMA KREATOR / ATLET
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nama pelari"
                className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                USERNAME MEDIA SOSIAL
              </label>
              <div className="flex gap-2">
                <select
                  value={authorPlatform}
                  onChange={(e) => setAuthorPlatform(e.target.value as SocialPlatform)}
                  className="bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-2 py-2.5 focus:outline-none focus:border-white"
                >
                  <option value="instagram" className="bg-zinc-950 text-white">IG</option>
                  <option value="tiktok" className="bg-zinc-950 text-white">TikTok</option>
                  <option value="strava" className="bg-zinc-950 text-white">Strava</option>
                </select>

                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-500">
                    <SocialIcon platform={authorPlatform} className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={authorHandle}
                    onChange={(e) => setAuthorHandle(e.target.value)}
                    placeholder="username"
                    className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono pl-8 pr-3 py-2.5 focus:outline-none focus:border-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              DESKRIPSI / TIPS JALUR
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan rute lari, kondisi aspal, atau tips titik mulai..."
              className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2 focus:outline-none focus:border-white resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-3 border-t border-[#1f1f23]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white font-mono text-xs uppercase tracking-wider transition-colors"
            >
              BATAL
            </button>

            <button
              type="submit"
              className="flex-1 py-2.5 bg-white text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>SIMPAN PERUBAHAN</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
