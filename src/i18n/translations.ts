import { useEffect, useState, useCallback } from 'react';

export type Language = 'en' | 'id';

const STORAGE_LANG_KEY = 'gpxshare_lang';

function readStoredLanguage(): Language {
  try {
    const val = localStorage.getItem(STORAGE_LANG_KEY);
    return val === 'id' || val === 'en' ? val : 'en';
  } catch {
    return 'en';
  }
}

export const translations = {
  en: {
    navbar: {
      adminActive: 'ADMIN ACTIVE',
      openAdminTitle: 'Open Admin Control Panel',
      logoutAdminTitle: 'Logout Admin',
      support: 'SUPPORT',
      supportTitle: 'Support Creator (Coffee / QRIS)',
      supportOff: 'SUPPORT: OFF',
      supportOffTitle: 'QRIS Support is hidden for visitors. Click to open Admin settings.',
      uploadGpx: 'Upload GPX',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      switchLangTitle: 'Switch language to Indonesian (ID)',
    },
    hero: {
      badge: 'GPS ART & RUNNING ARCHIVE INDONESIA',
      headlineTop: 'DISCOVER & SHARE',
      headlineBottom: 'UNIQUE GPX ROUTES',
      subtitle:
        'Discover unique routes, share your GPX creations, and drop your Instagram or TikTok to connect with fellow runners.',
      statsBadge: 'COMMUNITY ARCHIVE',
      statsTracks: 'TRACKS',
      statsDownloads: 'DOWNLOADS',
      statsProvinces: 'PROVINCES',
      statsDistance: 'TOTAL KM',
      flipToTop3: 'Click to see Top 3 Contributors',
      top3Badge: 'TOP 3 CONTRIBUTORS',
      top3Subtitle: 'Ranked by uploaded routes',
      top3Empty: 'Be the first contributor with a social handle!',
      top3DownloadsUnit: 'dl',
      top3RoutesUnit: (count: number) => `${count} ${count === 1 ? 'route' : 'routes'}`,
      flipToStats: 'Click to return to Archive Stats',
    },
    filterBar: {
      searchPlaceholder: 'Search unique routes near you (e.g. Cat Route UGM)',
      allLocations: 'ALL LOCATIONS',
      sortLabel: 'SORT:',
      sortPopular: 'MOST DOWNLOADED',
      sortNewest: 'NEWEST ADDED',
      sortDistance: 'DISTANCE (KM)',
      likedOnly: 'LIKED',
      likedOnlyTitle: 'Show only routes I liked',
      tracks: 'TRACKS',
    },
    app: {
      emptyTitle: 'NO MATCHING TRACKS FOUND',
      emptyDescription:
        "We couldn't find any tracks in this region. Be the first athlete to upload a route!",
      emptyUploadButton: '+ Upload This Route',
      deleteConfirm: (title: string) => `[ADMIN] Are you sure you want to delete "${title}"?`,
    },
    routeCard: {
      by: 'By',
      anonymous: 'Anonymous',
      view: 'VIEW',
      gpx: 'GPX →',
      totalDownloads: 'Total Downloads',
      likeRoute: 'Like this route',
      deleteAdminTitle: 'Delete Route (Admin Only)',
      openProfileTitle: (platform: string) => `Open ${platform} profile`,
    },
    routeVector: {
      gpsTrack: 'GPS TRACK',
    },
    pagination: {
      prev: 'PREV',
      next: 'NEXT',
      showing: (start: number, end: number, total: number) =>
        `SHOWING ${start} – ${end} OF ${total} TRACKS`,
    },
    footer: {
      mission:
        'Open GPS Art & curated running route repository across 38 Indonesian provinces. 100% free community platform for runners.',
      contactMe: 'CONTACT ME',
      rights: 'All rights reserved.',
      archiveActive: 'ARCHIVE ACTIVE',
      top: 'TOP',
      scrollToTopTitle: 'Scroll to top',
      adminLogout: 'ADMIN (LOGOUT)',
      adminAccessTitle: 'Admin Access',
    },
    routeDetail: {
      mapLabel: 'OPENSTREETMAP // STREET & ROAD VIEW',
      startPoint: 'START POINT',
      finishPoint: 'FINISH POINT',
      curatedBy: 'Curated by',
      anonymousAthlete: 'Anonymous Athlete',
      distance: 'DISTANCE',
      elevation: 'ELEVATION',
      paceTime: 'PACE TIME',
      detailsTitle: 'ROUTE DETAILS & TIPS',
      surface: 'SURFACE:',
      downloadButton: (downloads: number) => `Download GPX File (${downloads} downloads)`,
      favorited: 'Favorited',
      like: 'Like',
      shareTitle: 'Share Route',
      shareText: (title: string, distanceKm: number, province: string) =>
        `Check out this running route: ${title} (${distanceKm}KM) in ${province}`,
      copied: 'COPIED',
      edit: 'EDIT',
      editTitle: 'Edit Route Details (Admin Only)',
      delete: 'DELETE',
      deleteTitle: 'Delete Route (Admin Only)',
      syncTitle: 'HOW TO SYNC TO GARMIN / COROS:',
      syncStep1: '1. Download the .gpx file to your phone/PC.',
      syncStep2: '2. Open Garmin Connect / Coros App → Courses → Import GPX.',
      syncStep3: '3. Click "Send to Device" and start your GPS run!',
    },
    uploadModal: {
      headerConfirm: 'CONFIRM & REVIEW',
      headerUpload: 'UPLOAD & SHARE GPX TRACK',
      reviewWarningTitle: 'REVIEW BEFORE SHARING',
      reviewWarningBodyPrefix: 'Because this platform runs ',
      reviewWarningBodyStrong1: 'without login',
      reviewWarningBodyMiddle: ', shared routes ',
      reviewWarningBodyStrong2: 'cannot be self-edited later',
      reviewWarningBodySuffix: ' (contact admin if any GPX details need correction).',
      labelTitle: 'ROUTE TITLE:',
      labelLocation: 'LOCATION:',
      labelDistanceElev: 'DISTANCE & ELEVATION:',
      labelCreator: 'CREATOR NAME:',
      labelSocial: 'SOCIAL MEDIA:',
      anonymous: 'Anonymous',
      backToEdit: '← BACK TO EDIT',
      yesShare: 'YES, SHARE ROUTE',
      publishing: 'PUBLISHING...',
      step1Label: '1. GPX FILE',
      clickToReplace: 'Click to replace file',
      dragDropTitle: 'Drag & Drop .GPX file here',
      dragDropSubtitle: 'or click to browse from your device (max 5 MB)',
      step2Label: '2. ROUTE TITLE',
      titlePlaceholder: 'Example: CAT ROUTE UGM',
      provinceLabel: 'PROVINCE',
      cityLabel: 'CITY / REGENCY',
      cityPlaceholder: 'Example: Sleman, South Jakarta',
      step3Label: '3. NAME & SOCIAL MEDIA',
      nameLabel: 'NAME',
      namePlaceholder: 'Your name / Community',
      chooseSocialLabel: 'SELECT SOCIAL MEDIA',
      chooseSocialLeaderboardHint:
        'Optional — add your handle to appear on the Top 3 Contributors leaderboard.',
      tipsLabel: '4. RUNNING TIPS / PARKING INFO',
      tipsPlaceholder: 'Example: Park near GSP, start at 6 AM, wide sidewalks...',
      cancel: 'CANCEL',
      reviewAndShare: 'REVIEW & SHARE →',
      errInvalidGpx: 'Please select a valid .gpx file from Strava, Garmin, or Coros.',
      errFileTooLarge: 'GPX file is too large (maximum 5 MB).',
      errNotEnoughPoints: 'This GPX file does not contain enough GPS track points.',
      errParseFailed: 'Failed to read GPX file. The file format may be corrupted.',
      errNoFile: 'Please select or drop a GPX file first.',
      errNoTitle: 'Please enter a route title.',
      errDuplicateRoute: (existingTitle: string) =>
        `This GPX route already exists in the archive ("${existingTitle}").`,
      errCloudSaveFailed: 'Failed to save route to server. Please check your connection and try again.',
      defaultDescription: 'Community-contributed GPX running track.',
    },
    editModal: {
      header: '[ADMIN] EDIT ROUTE DETAILS',
      titleLabel: 'ROUTE TITLE',
      provinceLabel: 'PROVINCE',
      cityLabel: 'CITY / REGENCY',
      cityPlaceholder: 'Example: SLEMAN / CENTRAL JAKARTA',
      categoryLabel: 'ROUTE CATEGORY',
      catShape: 'GPS ART // UNIQUE SHAPE',
      catCity: 'CITY // URBAN STREET',
      catTrail: 'TRAIL // NATURE & HILLS',
      catSpeed: 'SPEED // FLAT & TRACK',
      authorLabel: 'CREATOR / ATHLETE NAME',
      authorPlaceholder: 'Runner name',
      socialLabel: 'SOCIAL MEDIA USERNAME',
      usernamePlaceholder: 'username',
      descriptionLabel: 'DESCRIPTION / ROUTE TIPS',
      descriptionPlaceholder: 'Route notes, road surface, or starting point tips...',
      cancel: 'CANCEL',
      saveChanges: 'SAVE CHANGES',
    },
    supportModal: {
      header: 'SUPPORT US!',
      closeTitle: 'Close',
      badge: 'COMMUNITY SUPPORT',
      title: 'BUY ME A COFFEE / ISOTONIC',
      description:
        'This platform is 100% free for the entire running community. Your coffee support keeps the archive running!',
      scanBadge: 'SCAN VIA ALL M-BANKING & E-WALLET',
      thanks: 'Thank you so much for your support!',
    },
    adminModal: {
      closeTitle: 'Close',
      dashboardTitle: 'SUPER ADMIN DASHBOARD',
      dashboardSubtitle: 'Control center by Jovan',
      qrisToggleTitle: 'QRIS // SUPPORT BUTTON',
      statusActive: 'ACTIVE (ON)',
      statusDisabled: 'DISABLED (OFF)',
      qrisDescriptionPrefix: 'Control whether the ',
      qrisDescriptionBold: '[☕ SUPPORT]',
      qrisDescriptionSuffix:
        ' button is shown in the Navbar for visitors. You can hide it temporarily when not accepting donations.',
      turnOffButton: 'CLICK TO DISABLE (HIDE FROM VISITORS)',
      turnOnButton: 'CLICK TO ENABLE (SHOW TO VISITORS)',
      totalRoutesLabel: 'TOTAL ARCHIVED ROUTES:',
      tracksUnit: (count: number) => `${count} TRACKS`,
      saveAndClose: 'SAVE & CLOSE',
      logout: 'LOGOUT',
      logoutTitle: 'Sign out of admin mode',
      loginTitle: 'SUPER ADMIN ACCESS',
      loginSubtitle: 'Sign in with Supabase Admin credentials',
      emailPlaceholder: 'Admin email...',
      passwordPlaceholder: 'Enter password...',
      authenticating: 'AUTHENTICATING...',
      authenticate: 'AUTHENTICATE',
      authFailed: 'Authentication failed.',
    },
  },
  id: {
    navbar: {
      adminActive: 'ADMIN AKTIF',
      openAdminTitle: 'Buka Panel Kontrol Admin',
      logoutAdminTitle: 'Logout Admin',
      support: 'SUPPORT',
      supportTitle: 'Dukung Kreator (Traktir Kopi / QRIS)',
      supportOff: 'SUPPORT: OFF',
      supportOffTitle: 'QRIS Support dimatikan untuk pengunjung. Klik untuk buka pengaturan Admin.',
      uploadGpx: 'Upload GPX',
      switchToLight: 'Ganti ke tema terang',
      switchToDark: 'Ganti ke tema gelap',
      switchLangTitle: 'Ganti bahasa ke Inggris (EN)',
    },
    hero: {
      badge: 'ARSIP GPS ART & RUTE LARI INDONESIA',
      headlineTop: 'TEMUKAN & BAGIKAN',
      headlineBottom: 'RUTE GPX UNIK',
      subtitle:
        'Temukan rute unik, bagikan kreasi GPX-mu, dan cantumkan Instagram atau TikTok untuk terhubung dengan sesama pelari.',
      statsBadge: 'STATISTIK KOMUNITAS',
      statsTracks: 'RUTE',
      statsDownloads: 'UNDUHAN',
      statsProvinces: 'PROVINSI',
      statsDistance: 'TOTAL KM',
      flipToTop3: 'Klik untuk lihat Top 3 Kontributor',
      top3Badge: 'TOP 3 KONTRIBUTOR',
      top3Subtitle: 'Berdasarkan jumlah rute diunggah',
      top3Empty: 'Jadilah kontributor pertama dengan akun sosmed!',
      top3DownloadsUnit: 'unduh',
      top3RoutesUnit: (count: number) => `${count} rute`,
      flipToStats: 'Klik untuk kembali ke Statistik',
    },
    filterBar: {
      searchPlaceholder: 'Cari rute unik di sekitarmu (mis. Rute Kucing UGM)',
      allLocations: 'SEMUA LOKASI',
      sortLabel: 'URUT:',
      sortPopular: 'TERBANYAK DIUNDUH',
      sortNewest: 'TERBARU',
      sortDistance: 'JARAK (KM)',
      likedOnly: 'DISUKAI',
      likedOnlyTitle: 'Tampilkan hanya rute yang saya sukai',
      tracks: 'RUTE',
    },
    app: {
      emptyTitle: 'TIDAK ADA RUTE YANG COCOK',
      emptyDescription:
        'Belum ada rute yang sesuai di wilayah ini. Jadilah pelari pertama yang mengunggah rute!',
      emptyUploadButton: '+ Upload Rute Ini',
      deleteConfirm: (title: string) => `[ADMIN] Yakin ingin menghapus "${title}"?`,
    },
    routeCard: {
      by: 'Oleh',
      anonymous: 'Anonim',
      view: 'LIHAT',
      gpx: 'GPX →',
      totalDownloads: 'Total Unduhan',
      likeRoute: 'Sukai rute ini',
      deleteAdminTitle: 'Hapus Rute (Khusus Admin)',
      openProfileTitle: (platform: string) => `Buka profil ${platform}`,
    },
    routeVector: {
      gpsTrack: 'RUTE GPS',
    },
    pagination: {
      prev: 'SEBELUMNYA',
      next: 'BERIKUTNYA',
      showing: (start: number, end: number, total: number) =>
        `MENAMPILKAN ${start} – ${end} DARI ${total} RUTE`,
    },
    footer: {
      mission:
        'Repositori terbuka GPS Art & rute lari pilihan di 38 provinsi Indonesia. Platform komunitas 100% gratis untuk para pelari.',
      contactMe: 'HUBUNGI SAYA',
      rights: 'Hak cipta dilindungi.',
      archiveActive: 'ARSIP AKTIF',
      top: 'ATAS',
      scrollToTopTitle: 'Kembali ke atas',
      adminLogout: 'ADMIN (LOGOUT)',
      adminAccessTitle: 'Akses Admin',
    },
    routeDetail: {
      mapLabel: 'OPENSTREETMAP // TAMPILAN JALAN',
      startPoint: 'TITIK MULAI',
      finishPoint: 'TITIK FINISH',
      curatedBy: 'Dikurasi oleh',
      anonymousAthlete: 'Pelari Anonim',
      distance: 'JARAK',
      elevation: 'ELEVASI',
      paceTime: 'ESTIMASI',
      detailsTitle: 'DETAIL & TIPS RUTE',
      surface: 'PERMUKAAN:',
      downloadButton: (downloads: number) => `Unduh File GPX (${downloads} unduhan)`,
      favorited: 'Disukai',
      like: 'Suka',
      shareTitle: 'Bagikan Rute',
      shareText: (title: string, distanceKm: number, province: string) =>
        `Cek rute lari ini: ${title} (${distanceKm}KM) di ${province}`,
      copied: 'TERSALIN',
      edit: 'EDIT',
      editTitle: 'Edit Detail Rute (Khusus Admin)',
      delete: 'HAPUS',
      deleteTitle: 'Hapus Rute (Khusus Admin)',
      syncTitle: 'CARA SYNC KE GARMIN / COROS:',
      syncStep1: '1. Unduh file .gpx ke HP atau komputer.',
      syncStep2: '2. Buka aplikasi Garmin Connect / Coros → Courses → Import GPX.',
      syncStep3: '3. Klik "Send to Device" dan mulai lari!',
    },
    uploadModal: {
      headerConfirm: 'KONFIRMASI & TINJAU',
      headerUpload: 'UNGGAH & BAGIKAN RUTE GPX',
      reviewWarningTitle: 'PERIKSA SEBELUM DIBAGIKAN',
      reviewWarningBodyPrefix: 'Karena platform ini ',
      reviewWarningBodyStrong1: 'tanpa login',
      reviewWarningBodyMiddle: ', rute yang sudah dibagikan ',
      reviewWarningBodyStrong2: 'tidak bisa diedit sendiri',
      reviewWarningBodySuffix: ' (hubungi admin jika ada kesalahan informasi GPX).',
      labelTitle: 'JUDUL RUTE:',
      labelLocation: 'LOKASI:',
      labelDistanceElev: 'JARAK & ELEVASI:',
      labelCreator: 'NAMA KREATOR:',
      labelSocial: 'SOSIAL MEDIA:',
      anonymous: 'Anonim',
      backToEdit: '← KEMBALI EDIT',
      yesShare: 'YA, BAGIKAN RUTE',
      publishing: 'MENGUNGGAH...',
      step1Label: '1. FILE GPX',
      clickToReplace: 'Klik untuk ganti file',
      dragDropTitle: 'Drag & Drop file .GPX ke sini',
      dragDropSubtitle: 'atau klik untuk pilih dari perangkat (maks 5 MB)',
      step2Label: '2. JUDUL RUTE',
      titlePlaceholder: 'Contoh: RUTE KUCING UGM',
      provinceLabel: 'PROVINSI',
      cityLabel: 'KOTA / KABUPATEN',
      cityPlaceholder: 'Contoh: Sleman, Jakarta Selatan',
      step3Label: '3. NAMA & SOSIAL MEDIA',
      nameLabel: 'NAMA',
      namePlaceholder: 'Nama kamu / Komunitas',
      chooseSocialLabel: 'PILIH SOSIAL MEDIA',
      chooseSocialLeaderboardHint:
        'Opsional — isi akun sosmed jika ingin tampil di leaderboard Top 3 Kontributor.',
      tipsLabel: '4. TIPS LARI / INFO PARKIR',
      tipsPlaceholder: 'Contoh: Parkir di GSP, start jam 6 pagi, trotoar lebar...',
      cancel: 'BATAL',
      reviewAndShare: 'TINJAU & BAGIKAN →',
      errInvalidGpx: 'Pilih file .gpx yang valid dari Strava, Garmin, atau Coros.',
      errFileTooLarge: 'Ukuran file GPX terlalu besar (maksimal 5 MB).',
      errNotEnoughPoints: 'File GPX tidak memiliki titik koordinat GPS yang cukup.',
      errParseFailed: 'Gagal membaca file GPX. Format file mungkin rusak.',
      errNoFile: 'Silakan pilih atau drop file GPX terlebih dahulu.',
      errNoTitle: 'Silakan isi judul rute.',
      errDuplicateRoute: (existingTitle: string) =>
        `Rute GPX ini terdeteksi sudah ada di arsip ("${existingTitle}").`,
      errCloudSaveFailed: 'Gagal menyimpan rute ke server. Periksa koneksi internet lalu coba lagi.',
      defaultDescription: 'Rute lari GPX kontribusi komunitas.',
    },
    editModal: {
      header: '[ADMIN] EDIT DETAIL RUTE',
      titleLabel: 'JUDUL RUTE',
      provinceLabel: 'PROVINSI',
      cityLabel: 'KOTA / KABUPATEN',
      cityPlaceholder: 'Contoh: SLEMAN / JAKPUS',
      categoryLabel: 'KATEGORI RUTE',
      catShape: 'GPS ART // BENTUK UNIK',
      catCity: 'CITY // JALAN KOTA',
      catTrail: 'TRAIL // ALAM & BUKIT',
      catSpeed: 'SPEED // FLAT & TRACK',
      authorLabel: 'NAMA KREATOR / ATLET',
      authorPlaceholder: 'Nama pelari',
      socialLabel: 'USERNAME MEDIA SOSIAL',
      usernamePlaceholder: 'username',
      descriptionLabel: 'DESKRIPSI / TIPS JALUR',
      descriptionPlaceholder: 'Catatan rute lari, kondisi aspal, atau tips titik mulai...',
      cancel: 'BATAL',
      saveChanges: 'SIMPAN PERUBAHAN',
    },
    supportModal: {
      header: 'SUPPORT US!',
      closeTitle: 'Tutup',
      badge: 'DUKUNGAN KOMUNITAS',
      title: 'TRAKTIR KOPI / ISOTONIK',
      description:
        'Web ini 100% gratis untuk seluruh komunitas pelari. Traktiran kopi dari kamu sangat berarti untuk kami.',
      scanBadge: 'SCAN VIA ALL M-BANKING & E-WALLET',
      thanks: 'Terima kasih banyak atas supportnya!',
    },
    adminModal: {
      closeTitle: 'Tutup',
      dashboardTitle: 'SUPER ADMIN DASHBOARD',
      dashboardSubtitle: 'Control center by Jovan',
      qrisToggleTitle: 'TOMBOL QRIS // SUPPORT',
      statusActive: 'ACTIVE (ON)',
      statusDisabled: 'DISABLED (OFF)',
      qrisDescriptionPrefix: 'Atur apakah tombol ',
      qrisDescriptionBold: '[☕ SUPPORT]',
      qrisDescriptionSuffix:
        ' ditampilkan di Navbar untuk pengunjung web. Kamu bisa matikan sementara jika belum siap menerima donasi.',
      turnOffButton: 'KLIK UNTUK MATIKAN (HIDE DARI PENGUNJUNG)',
      turnOnButton: 'KLIK UNTUK AKTIFKAN (TAMPILKAN KE PENGUNJUNG)',
      totalRoutesLabel: 'TOTAL ARSIP RUTE:',
      tracksUnit: (count: number) => `${count} RUTE`,
      saveAndClose: 'SIMPAN & TUTUP',
      logout: 'LOGOUT',
      logoutTitle: 'Keluar dari mode admin',
      loginTitle: 'SUPER ADMIN ACCESS',
      loginSubtitle: 'Masuk dengan kredensial Admin Supabase',
      emailPlaceholder: 'Email admin...',
      passwordPlaceholder: 'Masukkan password...',
      authenticating: 'MEMVERIFIKASI...',
      authenticate: 'MASUK',
      authFailed: 'Autentikasi gagal.',
    },
  },
} as const;

export type TranslationCopy = (typeof translations)[Language];

/**
 * Manages active UI language ('en' by default, toggleable to 'id')
 * with localStorage persistence and cross-tab sync.
 */
export function useLanguage() {
  const [language, setLanguage] = useState<Language>(() => readStoredLanguage());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_LANG_KEY) {
        setLanguage(readStoredLanguage());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'id' : 'en'));
  }, []);

  return {
    language,
    setLanguage,
    toggleLanguage,
    t: translations[language],
  };
}
