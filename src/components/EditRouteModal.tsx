import React, { useState, useEffect } from 'react';
import { X, Check, Edit3 } from 'lucide-react';
import type { Route, SocialPlatform } from '../types/route';
import { INDONESIA_PROVINCES } from '../data/indonesiaProvinces';
import { SocialIcon } from './SocialIcon';
import { useModalDismiss } from '../hooks/useModalDismiss';
import type { TranslationCopy } from '../i18n/translations';

interface EditRouteModalProps {
  route: Route | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedRoute: Route) => void;
  t: TranslationCopy['editModal'];
  defaultDescription: string;
}

export const EditRouteModal: React.FC<EditRouteModalProps> = ({
  route,
  isOpen,
  onClose,
  onSave,
  t,
  defaultDescription,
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

  useModalDismiss(isOpen && Boolean(route), onClose);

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
      description: description.trim() || defaultDescription,
    };

    onSave(updatedRoute);
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="anim-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[var(--bg-overlay)] backdrop-blur-md overflow-y-auto"
    >
      <div className="anim-modal-panel relative w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl my-auto overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-primary)] flex items-center justify-between bg-[var(--bg-surface-alt)]">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-[var(--text-primary)]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-tertiary)] font-bold">
              {t.header}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-pill)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1">
              {t.titleLabel} <span className="text-[var(--text-primary)]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)] uppercase"
            />
          </div>

          {/* Location: Province & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1">
                {t.provinceLabel}
              </label>
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)] uppercase"
              >
                {INDONESIA_PROVINCES.map((prov) => (
                  <option
                    key={prov}
                    value={prov}
                    className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  >
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1">
                {t.cityLabel}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t.cityPlaceholder}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)] uppercase"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1">
              {t.categoryLabel}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'shape' | 'city' | 'trail' | 'speed')}
              className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)] uppercase"
            >
              <option value="shape" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.catShape}
              </option>
              <option value="city" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.catCity}
              </option>
              <option value="trail" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.catTrail}
              </option>
              <option value="speed" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {t.catSpeed}
              </option>
            </select>
          </div>

          {/* Author info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1">
                {t.authorLabel}
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder={t.authorPlaceholder}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1">
                {t.socialLabel}
              </label>
              <div className="flex gap-2">
                <select
                  value={authorPlatform}
                  onChange={(e) => setAuthorPlatform(e.target.value as SocialPlatform)}
                  className="bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-mono px-2 py-2.5 focus:outline-none focus:border-[var(--text-primary)]"
                >
                  <option value="instagram" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    IG
                  </option>
                  <option value="tiktok" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    TikTok
                  </option>
                  <option value="strava" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    Strava
                  </option>
                </select>

                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-[var(--text-muted)]">
                    <SocialIcon platform={authorPlatform} className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={authorHandle}
                    onChange={(e) => setAuthorHandle(e.target.value)}
                    placeholder={t.usernamePlaceholder}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono pl-8 pr-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1">
              {t.descriptionLabel}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.descriptionPlaceholder}
              className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2 focus:outline-none focus:border-[var(--text-primary)] resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-3 border-t border-[var(--border-primary)]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] font-mono text-xs uppercase tracking-wider transition-colors"
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              className="flex-1 py-2.5 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[var(--btn-primary-hover)] transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{t.saveChanges}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
