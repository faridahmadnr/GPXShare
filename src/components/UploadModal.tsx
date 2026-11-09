import React, { useState, useRef } from 'react';
import { UploadCloud, X, Check, AlertCircle } from 'lucide-react';
// import confetti from 'canvas-confetti';
import type { Route, SocialPlatform } from '../types/route';
import { parseGpxString } from '../utils/gpxParser';
import { INDONESIA_PROVINCES } from '../data/indonesiaProvinces';
import { RouteVectorPreview } from './RouteVectorPreview';
import { SocialIcon } from './SocialIcon';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (newRoute: Route) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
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
  const [error, setError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsConfirming(false);
    setError(null);
    onClose();
  };

  const processGpxFile = (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith('.gpx')) {
      setError('Pilih file .gpx yang valid dari Strava, Garmin, atau Coros.');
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
          setError('File GPX tidak memiliki titik koordinat GPS yang cukup.');
          setParsedData(null);
          return;
        }

        setParsedData(parsed);

        // Auto pre-fill title from filename if empty
        if (!title) {
          const rawName = selectedFile.name.replace(/\.gpx$/i, '').replace(/[-_]/g, ' ');
          setTitle(rawName.toUpperCase());
        }
      } catch (err) {
        setError('Gagal membaca file GPX. Format file mungkin rusak.');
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
      setError('Silakan pilih atau drop file GPX terlebih dahulu.');
      return;
    }

    if (!title.trim()) {
      setError('Silakan isi judul rute.');
      return;
    }

    setError(null);
    setIsConfirming(true);
  };

  // Step 2: Final Publish after user reviews
  const handleFinalPublish = () => {
    if (!parsedData || !title.trim()) return;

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
      description: description.trim() || 'Community-contributed GPX running track.',
      surface: 'Paved Asphalt & Road',
      createdAt: new Date().toISOString().split('T')[0],
    };

    onUploadSuccess(newRoute);

    // Efek animasi/confetti saat upload dinonaktifkan sementara (di-comment):
    // confetti({
    //   particleCount: 70,
    //   spread: 70,
    //   origin: { y: 0.6 },
    //   colors: ['#ffffff', '#e4e4e7', '#a1a1aa'],
    // });

    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#0c0c0f] border border-[#27272a] shadow-2xl my-auto overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1f1f23] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-white" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-300">
              {isConfirming ? 'CONFIRM & REVIEW' : 'UPLOAD & SHARE GPX TRACK'}
            </span>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmation Screen */}
        {isConfirming ? (
          <div className="p-6 flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
            {/* Warning Alert */}
            <div className="p-4 bg-zinc-950 border border-zinc-700/80 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  REVIEW BEFORE SHARING
                </span>
                <p className="text-[11px] text-zinc-400 leading-relaxed font-normal">
                  Karena platform ini <strong>tanpa login</strong>, rute yang sudah di-share <strong>tidak bisa diedit sendiri</strong> (hubungi admin jika terjadi kesalahan terkait informasi GPX).
                </p>
              </div>
            </div>

            {/* Route Summary */}
            <div className="p-4 bg-[#101014] border border-[#222227] flex flex-col gap-3 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-zinc-800/80">
                <span className="text-zinc-500 uppercase text-[11px]">JUDUL RUTE:</span>
                <span className="text-white font-bold uppercase truncate max-w-[220px]">
                  {title.trim().toUpperCase()}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-zinc-800/80">
                <span className="text-zinc-500 uppercase text-[11px]">LOKASI:</span>
                <span className="text-zinc-300 uppercase truncate max-w-[220px]">
                  {province} {city.trim() ? `(${city.trim().toUpperCase()})` : ''}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-zinc-800/80">
                <span className="text-zinc-500 uppercase text-[11px]">JARAK & ELEVASI:</span>
                <span className="text-zinc-300">
                  {parsedData?.distanceKm.toFixed(1)} KM • +{parsedData?.elevationM}M ELEV
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-zinc-800/80">
                <span className="text-zinc-500 uppercase text-[11px]">NAMA KREATOR:</span>
                <span className="text-zinc-300 truncate max-w-[220px]">
                  {author.trim() || 'Anonymous'}
                </span>
              </div>

              {authorHandle.trim() && (
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 uppercase text-[11px]">SOSIAL MEDIA:</span>
                  <span className="text-zinc-300 flex items-center gap-1.5">
                    <SocialIcon platform={authorPlatform} className="w-3 h-3 text-zinc-400" />
                    <span>@{authorHandle.trim().replace(/^@/, '')}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                className="flex-1 py-3 px-4 bg-zinc-900 border border-zinc-700 text-zinc-300 font-mono text-xs font-bold uppercase tracking-wider hover:bg-zinc-800 hover:text-white transition-colors"
              >
                ← BACK TO EDIT
              </button>

              <button
                type="button"
                onClick={handleFinalPublish}
                className="flex-1 py-3 px-4 bg-white text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>YES, SHARE ROUTE</span>
              </button>
            </div>
          </div>
        ) : (
          /* Main Form Body */
          <form onSubmit={handlePreSubmit} className="p-6 flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
            {/* Step 1: File Drag & Drop */}
            <div>
              <div className="text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                1. FILE GPX <span className="text-white">*</span>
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
                    ? 'border-white bg-zinc-900/60'
                    : parsedData
                    ? 'border-zinc-500 bg-[#070709]'
                    : 'border-[#27272a] hover:border-zinc-500 bg-[#070709]'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => e.target.files && e.target.files[0] && processGpxFile(e.target.files[0])}
                  accept=".gpx"
                  className="hidden"
                />

                {parsedData ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-full max-w-[240px] h-28 bg-black/60 border border-zinc-800 rounded overflow-hidden">
                      <RouteVectorPreview coordinates={parsedData.coordinates} />
                    </div>
                    <div className="flex items-center gap-2 text-white font-mono text-xs font-bold">
                      <Check className="w-4 h-4 text-white" />
                      <span>{file?.name}</span>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-400">
                      {parsedData.distanceKm.toFixed(1)} KM • +{parsedData.elevationM}M ELEV
                    </span>
                    <span className="text-[10px] font-mono text-zinc-600 underline">
                      Klik untuk ganti file
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <UploadCloud className="w-8 h-8 text-zinc-500" />
                    <span className="text-xs font-mono uppercase tracking-wider text-white">
                      Drag & Drop file .GPX ke sini
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500">
                      atau klik untuk browse dari device
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-3 bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-white flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Step 2: Judul Rute */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                2. JUDUL RUTE <span className="text-white">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: RUTE KUCING UGM"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white uppercase"
              />
            </div>

            {/* Step 3: Lokasi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                  PROVINSI <span className="text-white">*</span>
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white uppercase cursor-pointer"
                >
                  {INDONESIA_PROVINCES.map((prov) => (
                    <option key={prov} value={prov} className="bg-[#121216] text-white">
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                  KOTA / KABUPATEN
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Sleman, Jakarta Selatan"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white uppercase"
                />
              </div>
            </div>

            {/* Step 4: Identitas & Media Sosial */}
            <div className="pt-2 border-t border-[#1a1a1f]">
              <div className="text-[11px] font-mono uppercase text-zinc-400 mb-2">
                3. NAMA & SOSIAL MEDIA
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-500 mb-1">
                    NAMA
                  </label>
                  <input
                    type="text"
                    placeholder="Nama kamu / Komunitas"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2 focus:outline-none focus:border-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-500 mb-1">
                    PILIH SOSIAL MEDIA
                  </label>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <button
                      type="button"
                      onClick={() => setAuthorPlatform('instagram')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                        authorPlatform === 'instagram'
                          ? 'bg-white text-black font-bold border-white'
                          : 'bg-[#121216] text-zinc-400 border-[#27272a] hover:text-white'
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
                          ? 'bg-white text-black font-bold border-white'
                          : 'bg-[#121216] text-zinc-400 border-[#27272a] hover:text-white'
                      }`}
                    >
                      <SocialIcon platform="tiktok" className="w-3 h-3" />
                      <span>TikTok</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder={authorPlatform === 'instagram' ? '@username_ig' : '@username_tiktok'}
                    value={authorHandle}
                    onChange={(e) => setAuthorHandle(e.target.value)}
                    className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2 focus:outline-none focus:border-white"
                  />
                </div>
              </div>
            </div>

            {/* Step 5: Tips Rute */}
            <div className="pt-2 border-t border-[#1a1a1f]">
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                4. TIPS LARI / INFO PARKIR
              </label>
              <input
                type="text"
                placeholder="Contoh: Parkir di GSP, start jam 6 pagi, trotoar lebar..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white"
              />
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#1f1f23]">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-zinc-400 hover:text-white"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={!parsedData}
                className={`px-6 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                  parsedData
                    ? 'bg-white text-black hover:bg-zinc-200 active:scale-95'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                REVIEW & SHARE →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
