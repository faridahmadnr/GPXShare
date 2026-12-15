import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import type { Route, SortOption } from './types/route';
import { initialRoutes } from './data/mockRoutes';
import {
  supabase,
  getRoutesFromSupabase,
  saveRouteToSupabase,
  incrementDownloadInSupabase,
  updateLikeInSupabase,
  updateRouteInSupabase,
  deleteRouteInSupabase,
  getQrisSettingFromSupabase,
  setQrisSettingInSupabase,
  signOutAdminFromSupabase,
} from './utils/supabaseClient';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FilterBar } from './components/FilterBar';
import { RouteCard } from './components/RouteCard';
import { Pagination } from './components/Pagination';
import { Footer } from './components/Footer';
import { useTheme } from './utils/theme';
import { useLanguage } from './i18n/translations';

const RouteDetailModal = lazy(() =>
  import('./components/RouteDetailModal').then((m) => ({ default: m.RouteDetailModal }))
);
const UploadModal = lazy(() =>
  import('./components/UploadModal').then((m) => ({ default: m.UploadModal }))
);
const EditRouteModal = lazy(() =>
  import('./components/EditRouteModal').then((m) => ({ default: m.EditRouteModal }))
);
const SupportModal = lazy(() =>
  import('./components/SupportModal').then((m) => ({ default: m.SupportModal }))
);
const AdminModal = lazy(() =>
  import('./components/AdminModal').then((m) => ({ default: m.AdminModal }))
);

const STORAGE_ROUTES_KEY = 'tracks_routes_v3';
const STORAGE_LIKES_KEY = 'tracks_likes_v3';
const STORAGE_DOWNLOADS_KEY = 'tracks_downloads_v3';
const STORAGE_QRIS_ENABLED_KEY = 'tracks_qris_enabled_v3';

function getRouteIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('route');
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  const [routes, setRoutes] = useState<Route[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ROUTES_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return initialRoutes;
  });

  // Stale-While-Revalidate: fetch latest real-time data from Supabase Cloud
  useEffect(() => {
    let isMounted = true;

    async function syncWithSupabase() {
      try {
        const [cloudRoutes, cloudQris] = await Promise.all([
          getRoutesFromSupabase(),
          getQrisSettingFromSupabase(),
        ]);

        if (isMounted) {
          if (cloudRoutes && cloudRoutes.length > 0) {
            setRoutes(cloudRoutes);
            const urlRouteId = getRouteIdFromUrl();
            if (urlRouteId) {
              const matched = cloudRoutes.find((r) => r.id === urlRouteId);
              if (matched) setActiveModalRoute(matched);
            }
          }
          setIsSupportEnabled(cloudQris);
        }
      } catch (err) {
        console.warn('[Supabase Sync] Using local cache:', err);
      }
    }

    syncWithSupabase();

    return () => {
      isMounted = false;
    };
  }, []);

  const [likedRouteIds, setLikedRouteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LIKES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Track downloaded route IDs on this device to prevent duplicate count spam
  const [downloadedRouteIds, setDownloadedRouteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DOWNLOADS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Admin authentication state (managed by Supabase Auth session)
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setIsAdmin(Boolean(data.session));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(Boolean(session));
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Toggle QRIS / Support button visibility (controlled by Admin)
  const [isSupportEnabled, setIsSupportEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QRIS_ENABLED_KEY);
      return saved !== null ? saved === 'true' : true;
    } catch (e) {
      return true;
    }
  });

  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState<string>('ALL');
  const [selectedSort, setSelectedSort] = useState<SortOption>('POPULAR');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLikedOnly, setShowLikedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [activeModalRoute, setActiveModalRoute] = useState<Route | null>(() => {
    const urlRouteId = getRouteIdFromUrl();
    if (!urlRouteId) return null;
    return routes.find((r) => r.id === urlRouteId) ?? null;
  });
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  // Sync ?route=<id> in URL when opening or closing a route detail modal
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (activeModalRoute) {
      url.searchParams.set('route', activeModalRoute.id);
    } else {
      url.searchParams.delete('route');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, [activeModalRoute]);

  // Responsive Items Per Page: 6 on mobile (<640px, 2x3 grid), 9 on desktop (>=640px, 3x3 grid)
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 640;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const itemsPerPage = isMobile ? 6 : 9;

  // Reset to page 1 whenever any filter, search, or mobile mode changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedProvince, searchQuery, selectedSort, showLikedOnly, isMobile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ROUTES_KEY, JSON.stringify(routes));
    } catch (e) {
      console.error(e);
    }
  }, [routes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIKES_KEY, JSON.stringify(likedRouteIds));
    } catch (e) {
      console.error(e);
    }
  }, [likedRouteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DOWNLOADS_KEY, JSON.stringify(downloadedRouteIds));
    } catch (e) {
      console.error(e);
    }
  }, [downloadedRouteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QRIS_ENABLED_KEY, isSupportEnabled ? 'true' : 'false');
    } catch (e) {
      console.error(e);
    }
  }, [isSupportEnabled]);

  const filteredRoutes = useMemo(() => {
    let result = [...routes];

    if (showLikedOnly) {
      result = result.filter((r) => likedRouteIds.includes(r.id));
    }

    if (selectedProvince !== 'ALL') {
      result = result.filter(
        (r) => r.province && r.province.toUpperCase() === selectedProvince.toUpperCase()
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.province && r.province.toLowerCase().includes(q)) ||
          r.city.toLowerCase().includes(q) ||
          r.author.toLowerCase().includes(q) ||
          (r.authorHandle && r.authorHandle.toLowerCase().includes(q)) ||
          (r.shapeTag && r.shapeTag.toLowerCase().includes(q)) ||
          r.description.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      if (selectedSort === 'POPULAR') {
        return b.downloads - a.downloads;
      }
      if (selectedSort === 'NEWEST') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (selectedSort === 'DISTANCE') {
        return a.distanceKm - b.distanceKm;
      }
      return 0;
    });

    return result;
  }, [routes, selectedProvince, selectedSort, searchQuery, showLikedOnly, likedRouteIds]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredRoutes.length / itemsPerPage) || 1;

  const paginatedRoutes = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRoutes.slice(start, start + itemsPerPage);
  }, [filteredRoutes, currentPage, itemsPerPage]);

  const handleLike = (e: React.MouseEvent, routeId: string) => {
    e.stopPropagation();
    const isCurrentlyLiked = likedRouteIds.includes(routeId);
    const targetRoute = routes.find((r) => r.id === routeId);
    if (!targetRoute) return;

    const newLikes = isCurrentlyLiked
      ? Math.max(0, targetRoute.likes - 1)
      : targetRoute.likes + 1;

    // Optimistic UI update
    if (isCurrentlyLiked) {
      setLikedRouteIds((prev) => prev.filter((id) => id !== routeId));
      setRoutes((prev) =>
        prev.map((r) => (r.id === routeId ? { ...r, likes: newLikes } : r))
      );
      setActiveModalRoute((curr) =>
        curr && curr.id === routeId ? { ...curr, likes: newLikes } : curr
      );
    } else {
      setLikedRouteIds((prev) => [...prev, routeId]);
      setRoutes((prev) =>
        prev.map((r) => (r.id === routeId ? { ...r, likes: newLikes } : r))
      );
      setActiveModalRoute((curr) =>
        curr && curr.id === routeId ? { ...curr, likes: newLikes } : curr
      );
    }

    // Sync to Supabase atomically via RPC in background
    void updateLikeInSupabase(routeId, isCurrentlyLiked ? -1 : 1);
  };

  const handleDownload = (routeId: string) => {
    // Only increment download counter once per device to prevent artificial spam/manipulation
    if (!downloadedRouteIds.includes(routeId)) {
      setDownloadedRouteIds((prev) => [...prev, routeId]);
      const targetRoute = routes.find((r) => r.id === routeId);
      const currentDownloads = targetRoute?.downloads || 0;

      setRoutes((prev) =>
        prev.map((r) => (r.id === routeId ? { ...r, downloads: currentDownloads + 1 } : r))
      );
      setActiveModalRoute((curr) =>
        curr && curr.id === routeId ? { ...curr, downloads: currentDownloads + 1 } : curr
      );

      // Sync to Supabase atomically via RPC in background
      void incrementDownloadInSupabase(routeId);
    }
  };

  const handleUploadSuccess = async (newRoute: Route): Promise<boolean> => {
    const result = await saveRouteToSupabase(newRoute);
    if (!result.success) {
      return false;
    }

    setRoutes((prev) => [newRoute, ...prev]);
    setCurrentPage(1);
    setActiveModalRoute(newRoute);
    return true;
  };

  const handleDeleteRoute = (e: React.MouseEvent, routeId: string) => {
    e.stopPropagation();
    const targetRoute = routes.find((r) => r.id === routeId);
    if (!targetRoute) return;

    if (window.confirm(t.app.deleteConfirm(targetRoute.title))) {
      deleteRouteInSupabase(routeId);
      setRoutes((prev) => prev.filter((r) => r.id !== routeId));
      if (activeModalRoute?.id === routeId) {
        setActiveModalRoute(null);
      }
    }
  };

  const handleModalDeleteRoute = (routeId: string) => {
    deleteRouteInSupabase(routeId);
    setRoutes((prev) => prev.filter((r) => r.id !== routeId));
    setActiveModalRoute(null);
  };

  const handleSaveEditRoute = (updatedRoute: Route) => {
    setRoutes((prev) =>
      prev.map((r) => (r.id === updatedRoute.id ? updatedRoute : r))
    );
    if (activeModalRoute?.id === updatedRoute.id) {
      setActiveModalRoute(updatedRoute);
    }
    updateRouteInSupabase(updatedRoute);
    setEditingRoute(null);
  };

  const handleToggleSupport = (val: boolean) => {
    setIsSupportEnabled(val);
    setQrisSettingInSupabase(val);
  };

  const handleLogoutAdmin = () => {
    void signOutAdminFromSupabase();
    setIsAdmin(false);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-body)] flex flex-col selection:bg-[var(--btn-primary-bg)] selection:text-[var(--btn-primary-text)]">
      <Navbar
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenSupport={() => setIsSupportOpen(true)}
        isSupportEnabled={isSupportEnabled}
        isAdmin={isAdmin}
        onLogoutAdmin={handleLogoutAdmin}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onToggleLanguage={toggleLanguage}
        t={t.navbar}
      />

      <Hero routes={routes} t={t.hero} />

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedProvince={selectedProvince}
        onProvinceChange={setSelectedProvince}
        selectedSort={selectedSort}
        onSortChange={setSelectedSort}
        showLikedOnly={showLikedOnly}
        onToggleLikedOnly={() => setShowLikedOnly((prev) => !prev)}
        likedCount={likedRouteIds.length}
        resultCount={filteredRoutes.length}
        t={t.filterBar}
      />

      {/* Main Routes Section with anchor for smooth scrolling */}
      <main id="routes-grid-anchor" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow w-full">
        {paginatedRoutes.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {paginatedRoutes.map((route, idx) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  index={idx}
                  onSelect={(r) => setActiveModalRoute(r)}
                  onLike={handleLike}
                  isLiked={likedRouteIds.includes(route.id)}
                  isAdmin={isAdmin}
                  onDelete={handleDeleteRoute}
                  t={t.routeCard}
                  gpsTrackLabel={t.routeVector.gpsTrack}
                />
              ))}
            </div>

            {/* Pagination Component */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={filteredRoutes.length}
              itemsPerPage={itemsPerPage}
              t={t.pagination}
            />
          </>
        ) : (
          <div className="py-20 text-center flex flex-col items-center justify-center border border-dashed border-[var(--border-strong)] bg-[var(--bg-empty)] p-8">
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-muted)] mb-2">
              {t.app.emptyTitle}
            </span>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm">
              {t.app.emptyDescription}
            </p>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="mt-5 px-5 py-2.5 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[var(--btn-primary-hover)] transition-colors"
            >
              {t.app.emptyUploadButton}
            </button>
          </div>
        )}
      </main>

      <Footer
        isAdmin={isAdmin}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
        onLogoutAdmin={handleLogoutAdmin}
        t={t.footer}
      />

      <Suspense fallback={null}>
        {activeModalRoute && (
          <RouteDetailModal
            route={activeModalRoute}
            onClose={() => setActiveModalRoute(null)}
            onDownload={handleDownload}
            onLike={handleLike}
            isLiked={likedRouteIds.includes(activeModalRoute.id)}
            isAdmin={isAdmin}
            onDelete={handleModalDeleteRoute}
            onEdit={(r) => setEditingRoute(r)}
            t={t.routeDetail}
            deleteConfirm={t.app.deleteConfirm}
          />
        )}

        {editingRoute && (
          <EditRouteModal
            route={editingRoute}
            isOpen={Boolean(editingRoute)}
            onClose={() => setEditingRoute(null)}
            onSave={handleSaveEditRoute}
            t={t.editModal}
            defaultDescription={t.uploadModal.defaultDescription}
          />
        )}

        {isUploadOpen && (
          <UploadModal
            isOpen={isUploadOpen}
            onClose={() => setIsUploadOpen(false)}
            onUploadSuccess={handleUploadSuccess}
            existingRoutes={routes}
            t={t.uploadModal}
            gpsTrackLabel={t.routeVector.gpsTrack}
          />
        )}

        {isSupportOpen && (
          <SupportModal
            isOpen={isSupportOpen}
            onClose={() => setIsSupportOpen(false)}
            t={t.supportModal}
          />
        )}

        {isAdminModalOpen && (
          <AdminModal
            isOpen={isAdminModalOpen}
            onClose={() => setIsAdminModalOpen(false)}
            isAdmin={isAdmin}
            onLoginSuccess={() => setIsAdmin(true)}
            onLogoutAdmin={handleLogoutAdmin}
            isSupportEnabled={isSupportEnabled}
            onToggleSupport={handleToggleSupport}
            totalRoutes={routes.length}
            t={t.adminModal}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
