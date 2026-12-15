import React, { useState, useRef } from 'react';
import { UploadCloud, X, Check, AlertCircle } from 'lucide-react';
import type { Route, SocialPlatform } from '../types/route';
import { parseGpxString, findDuplicateRoute } from '../utils/gpxParser';
import { INDONESIA_PROVINCES } from '../data/indonesiaProvinces';
import { RouteVectorPreview } from './RouteVectorPreview';
import { SocialIcon } from './SocialIcon';
import { useModalDismiss } from '../hooks/useModalDismiss';
import type { TranslationCopy } from '../i18n/translations';

const MAX_GPX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (newRoute: Route) => Promise<boolean>;
  existingRoutes: Route[];
  t: TranslationCopy['uploadModal'];
  gpsTrackLabel: string;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
  existingRoutes,
  t,
  gpsTrackLabel,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<{
    coordinates: [number, number][];
    distanceKm: number;
    elevationM: number;
  } | null>(null);

  // Required Fields
  const [title, setTitle] = useState('');
  const [province, setProvince] = useState<string>('D.I. YOGYAKARTA');

  // Optional Fields
  const [city, setCity] = useState('');
  const [author, setAuthor] = useState('');
  const [authorPlatform, setAuthorPlatform] = useState<SocialPlatform>('instagram');
  const [authorHandle, setAuthorHandle] = useState('');
  const [description, setDescription] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    if (isSubmitting) return;
    setIsConfirming(false);
    setError(null);
    onClose();
  };

  useModalDismiss(isOpen, handleClose);

  if (!isOpen) return null;

  const resetForm = () => {
    setFile(null);
    setParsedData(null);
    setTitle('');
    setCity('');
    setAuthor('');
    setAuthorHandle('');
    setDescription('');
    setIsConfirming(false);
    setError(null);
  };

  const processGpxFile = (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith('.gpx')) {
      setError(t.errInvalidGpx);
      return;
    }

    if (selectedFile.size > MAX_GPX_FILE_BYTES) {
      setError(t.errFileTooLarge);
      return;
    }

    setError(null);
    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      try {
        const parsed = parseGpxString(content);
        if (!parsed.coordinates || parsed.coordinates.length < 2) {
          setError(t.errNotEnoughPoints);
          setParsedData(null);
          return;
        }

        const duplicate = findDuplicateRoute(
          parsed.coordinates,
          parsed.distanceKm,
          existingRoutes
        );
        if (duplicate) {
          setError(t.errDuplicateRoute(duplicate.title));
          setParsedData(null);
          return;
        }

        setParsedData(parsed);

        // Auto pre-fill title from filename if empty
        if (!title) {
          const rawName = selectedFile.name.replace(/\.gpx$/i, '').replace(/[-_]/g, ' ');
          setTitle(rawName.toUpperCase());
        }
      } catch {
        setError(t.errParseFailed);
        setParsedData(null);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processGpxFile(e.dataTransfer.files[0]);
    }
  };

  // Step 1: Validate inputs and show confirmation screen
  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedData) {
      setError(t.errNoFile);
      return;
    }

    if (!title.trim()) {
      setError(t.errNoTitle);
      return;
    }

    setError(null);
    setIsConfirming(true);
  };

  // Step 2: Final Publish after user reviews
  const handleFinalPublish = async () => {
    if (!parsedData || !title.trim() || isSubmitting) return;

    const duplicate = findDuplicateRoute(
      parsedData.coordinates,
      parsedData.distanceKm,
      existingRoutes
    );
    if (duplicate) {
      setError(t.errDuplicateRoute(duplicate.title));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    // Smart defaults if optional fields are empty
    const rawAuthor = author.trim();
    const rawHandle = authorHandle.trim().replace(/^@/, '');

    const finalAuthor = rawAuthor || (rawHandle ? `@${rawHandle}` : 'Anonymous Athlete');
    const finalHandle = rawHandle ? `@${rawHandle}` : undefined;

    const newRoute: Route = {
      id: `route-${Date.now()}`,
      title: title.trim().toUpperCase(),
      province: province.toUpperCase(),
      city: city.trim().toUpperCase() || province.toUpperCase(),
      category: 'shape',
      distanceKm: parsedData.distanceKm,
      elevationM: parsedData.elevationM,
      estimatedTime: `~${Math.round(parsedData.distanceKm * 6)} min`,
      difficulty: parsedData.distanceKm > 10 ? 'HARD' : parsedData.distanceKm > 5 ? 'MODERATE' : 'EASY',
      author: finalAuthor,
      authorPlatform: finalHandle ? authorPlatform : undefined,
      authorHandle: finalHandle,
      downloads: 1,
      likes: 1,
      coordinates: parsedData.coordinates,
      description: description.trim() || t.defaultDescription,
      surface: 'Paved Asphalt & Road',
      createdAt: new Date().toISOString().split('T')[0],
    };

    const ok = await onUploadSuccess(newRoute);
    setIsSubmitting(false);

    if (ok) {
      resetForm();
      onClose();
    } else {
      setError(t.errCloudSaveFailed);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="anim-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[var(--bg-overlay)] backdrop-blur-md overflow-y-auto"
    >
      <div className="anim-modal-panel relative w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl my-auto overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-primary)] flex items-center justify-between bg-[var(--bg-surface-alt)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[var(--text-primary)]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-tertiary)]">
              {isConfirming ? t.headerConfirm : t.headerUpload}
            </span>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-pill)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmation Screen */}
        {isConfirming ? (
          <div className="p-6 flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
            {/* Warning Alert */}
            <div className="p-4 bg-[var(--bg-surface-alt)] border border-[var(--border-strong)] flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[var(--text-primary)] flex-shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  {t.reviewWarningTitle}
                </span>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed font-normal">
                  {t.reviewWarningBodyPrefix}
                  <strong className="text-[var(--text-primary)]">{t.reviewWarningBodyStrong1}</strong>
                  {t.reviewWarningBodyMiddle}
                  <strong className="text-[var(--text-primary)]">{t.reviewWarningBodyStrong2}</strong>
                  {t.reviewWarningBodySuffix}
                </p>
              </div>
            </div>

            {/* Route Summary */}
            <div className="p-4 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] flex flex-col gap-3 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-primary)]">
                <span className="text-[var(--text-muted)] uppercase text-[11px]">{t.labelTitle}</span>
                <span className="text-[var(--text-primary)] font-bold uppercase truncate max-w-[220px]">
                  {title.trim().toUpperCase()}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-primary)]">
                <span className="text-[var(--text-muted)] uppercase text-[11px]">{t.labelLocation}</span>
                <span className="text-[var(--text-tertiary)] uppercase truncate max-w-[220px]">
                  {province} {city.trim() ? `(${city.trim().toUpperCase()})` : ''}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-primary)]">
                <span className="text-[var(--text-muted)] uppercase text-[11px]">
                  {t.labelDistanceElev}
                </span>
                <span className="text-[var(--text-tertiary)]">
                  {parsedData?.distanceKm.toFixed(1)} KM • +{parsedData?.elevationM}M ELEV
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-primary)]">
                <span className="text-[var(--text-muted)] uppercase text-[11px]">{t.labelCreator}</span>
                <span className="text-[var(--text-tertiary)] truncate max-w-[220px]">
                  {author.trim() || t.anonymous}
                </span>
              </div>

              {authorHandle.trim() && (
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)] uppercase text-[11px]">{t.labelSocial}</span>
                  <span className="text-[var(--text-tertiary)] flex items-center gap-1.5">
                    <SocialIcon
                      platform={authorPlatform}
                      className="w-3 h-3 text-[var(--text-secondary)]"
                    />
                    <span>@{authorHandle.trim().replace(/^@/, '')}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Error Banner (if cloud save failed) */}
            {error && (
              <div className="p-3 bg-[var(--bg-surface-muted)] border border-red-500/50 text-red-500 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsConfirming(false)}
                className="flex-1 py-3 px-4 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] text-[var(--text-tertiary)] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)] disabled:opacity-50 transition-colors"
              >
                {t.backToEdit}
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinalPublish}
                className="flex-1 py-3 px-4 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[var(--btn-primary-hover)] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>{isSubmitting ? t.publishing : t.yesShare}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Main Form Body */
          <form onSubmit={handlePreSubmit} className="p-6 flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
            {/* Step 1: File Drag & Drop */}
            <div>
              <div className="text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1.5">
                {t.step1Label} <span className="text-[var(--text-primary)]">*</span>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[var(--text-primary)] bg-[var(--bg-surface-muted)]'
                    : parsedData
                    ? 'border-[var(--border-hover)] bg-[var(--bg-surface-alt)]'
                    : 'border-[var(--border-strong)] hover:border-[var(--border-hover)] bg-[var(--bg-surface-alt)]'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) =>
                    e.target.files && e.target.files[0] && processGpxFile(e.target.files[0])
                  }
                  accept=".gpx"
                  className="hidden"
                />

                {parsedData ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-full max-w-[240px] h-28 bg-[var(--bg-preview)] border border-[var(--border-strong)] rounded overflow-hidden">
                      <RouteVectorPreview
                        coordinates={parsedData.coordinates}
                        label={gpsTrackLabel}
                      />
                    </div>
                    <div className="flex items-center gap-2 text-[var(--text-primary)] font-mono text-xs font-bold">
                      <Check className="w-4 h-4 text-[var(--text-primary)]" />
                      <span>{file?.name}</span>
                    </div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                      {parsedData.distanceKm.toFixed(1)} KM • +{parsedData.elevationM}M ELEV
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] underline">
                      {t.clickToReplace}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <UploadCloud className="w-8 h-8 text-[var(--text-muted)]" />
                    <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)]">
                      {t.dragDropTitle}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {t.dragDropSubtitle}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-3 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] text-[var(--text-tertiary)] text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[var(--text-primary)] flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Step 2: Judul Rute */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1.5">
                {t.step2Label} <span className="text-[var(--text-primary)]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={t.titlePlaceholder}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)] uppercase"
              />
            </div>

            {/* Step 3: Lokasi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1.5">
                  {t.provinceLabel} <span className="text-[var(--text-primary)]">*</span>
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)] uppercase cursor-pointer"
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
                <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1.5">
                  {t.cityLabel}
                </label>
                <input
                  type="text"
                  placeholder={t.cityPlaceholder}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)] uppercase"
                />
              </div>
            </div>

            {/* Step 4: Identitas & Media Sosial */}
            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-2">
                {t.step3Label}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[var(--text-muted)] mb-1">
                    {t.nameLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={t.namePlaceholder}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2 focus:outline-none focus:border-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-[var(--text-muted)] mb-1">
                    {t.chooseSocialLabel}
                  </label>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <button
                      type="button"
                      onClick={() => setAuthorPlatform('instagram')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                        authorPlatform === 'instagram'
                          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-bold border-[var(--btn-primary-bg)]'
                          : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <SocialIcon platform="instagram" className="w-3 h-3" />
                      <span>Instagram</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAuthorPlatform('tiktok')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                        authorPlatform === 'tiktok'
                          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-bold border-[var(--btn-primary-bg)]'
                          : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <SocialIcon platform="tiktok" className="w-3 h-3" />
                      <span>TikTok</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder={
                      authorPlatform === 'instagram' ? '@username_ig' : '@username_tiktok'
                    }
                    value={authorHandle}
                    onChange={(e) => setAuthorHandle(e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2 focus:outline-none focus:border-[var(--text-primary)]"
                  />
                  <p className="mt-1 text-[10px] text-[var(--text-muted)] leading-snug">
                    {t.chooseSocialLeaderboardHint}
                  </p>
                </div>
              </div>
            </div>

            {/* Step 5: Tips Rute */}
            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <label className="block text-[11px] font-mono uppercase text-[var(--text-secondary)] mb-1.5">
                {t.tipsLabel}
              </label>
              <input
                type="text"
                placeholder={t.tipsPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)]"
              />
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-primary)]">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={!parsedData}
                className={`px-6 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                  parsedData
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] active:scale-95'
                    : 'bg-[var(--btn-disabled-bg)] text-[var(--btn-disabled-text)] cursor-not-allowed'
                }`}
              >
                {t.reviewAndShare}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
