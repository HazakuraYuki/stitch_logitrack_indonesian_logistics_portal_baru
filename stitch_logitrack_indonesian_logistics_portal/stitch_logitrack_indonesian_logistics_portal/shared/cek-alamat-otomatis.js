/**
 * LogiTrack - Engine Cek Alamat Otomatis (Auto Address Check & Anti-Fictitious Guard)
 * ----------------------------------------------------------------------------------
 * Validasi kelengkapan alamat, kode pos 5 digit, kesesuaian wilayah pos Indonesia,
 * dan deteksi alamat kosong / fiktif sebelum impor maupun sebelum paket dikirim.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    PREFS: 'logitrack_cek_alamat_prefs_v1',
    SELECTED_RECIPIENT: 'logitrack_selected_recipient_v1',
    ACTIVE_ORDER: 'logitrack_active_order_v1',
    SAVED_ADDRESSES: 'logitrack_saved_addresses_v1',
  };

  const DEFAULT_PREFS = {
    autoWarnIncomplete: true,
    blockFictitious: true,
    requirePostalCode: true,
    autoSuggestPostal: true,
    warnMissingHouseNumber: true,
  };

  /**
   * Database referensi wilayah pos Indonesia (Kelurahan, Kecamatan, Kota/Kab, Provinsi, Kode Pos resmi).
   * Mencakup seluruh area utama pengiriman e-commerce Indonesia & data sampel LogiTrack.
   */
  const WILAYAH_ID = [
    // DKI Jakarta - Jakarta Barat
    { kelurahan: 'Cengkareng Timur', kecamatan: 'Cengkareng', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11730', altKodepos: ['11840'] },
    { kelurahan: 'Cengkareng Barat', kecamatan: 'Cengkareng', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11730' },
    { kelurahan: 'Duri Kosambi', kecamatan: 'Cengkareng', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11750' },
    { kelurahan: 'Rawa Buaya', kecamatan: 'Cengkareng', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11740' },
    { kelurahan: 'Kalideres', kecamatan: 'Kalideres', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11840' },
    { kelurahan: 'Pegadungan', kecamatan: 'Kalideres', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11830' },
    { kelurahan: 'Semanan', kecamatan: 'Kalideres', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11850' },
    { kelurahan: 'Kebon Jeruk', kecamatan: 'Kebon Jeruk', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11530' },
    { kelurahan: 'Tanjung Duren Utara', kecamatan: 'Grogol Petamburan', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11470' },
    { kelurahan: 'Kembangan Utara', kecamatan: 'Kembangan', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11610' },
    { kelurahan: 'Palmerah', kecamatan: 'Palmerah', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11480' },

    // DKI Jakarta - Jakarta Pusat
    { kelurahan: 'Karet Tengsin', kecamatan: 'Tanah Abang', kota: 'Jakarta Pusat', provinsi: 'DKI Jakarta', kodepos: '10220' },
    { kelurahan: 'Bendungan Hilir', kecamatan: 'Tanah Abang', kota: 'Jakarta Pusat', provinsi: 'DKI Jakarta', kodepos: '10210' },
    { kelurahan: 'Gambir', kecamatan: 'Gambir', kota: 'Jakarta Pusat', provinsi: 'DKI Jakarta', kodepos: '10110' },
    { kelurahan: 'Menteng', kecamatan: 'Menteng', kota: 'Jakarta Pusat', provinsi: 'DKI Jakarta', kodepos: '10310' },
    { kelurahan: 'Cempaka Putih Timur', kecamatan: 'Cempaka Putih', kota: 'Jakarta Pusat', provinsi: 'DKI Jakarta', kodepos: '10510' },
    { kelurahan: 'Kemayoran', kecamatan: 'Kemayoran', kota: 'Jakarta Pusat', provinsi: 'DKI Jakarta', kodepos: '10620' },

    // DKI Jakarta - Jakarta Selatan, Timur, Utara
    { kelurahan: 'Kebayoran Baru', kecamatan: 'Kebayoran Baru', kota: 'Jakarta Selatan', provinsi: 'DKI Jakarta', kodepos: '12160' },
    { kelurahan: 'Senayan', kecamatan: 'Kebayoran Baru', kota: 'Jakarta Selatan', provinsi: 'DKI Jakarta', kodepos: '12190' },
    { kelurahan: 'Kuningan Timur', kecamatan: 'Setiabudi', kota: 'Jakarta Selatan', provinsi: 'DKI Jakarta', kodepos: '12950' },
    { kelurahan: 'Tebet Barat', kecamatan: 'Tebet', kota: 'Jakarta Selatan', provinsi: 'DKI Jakarta', kodepos: '12810' },
    { kelurahan: 'Cilandak Barat', kecamatan: 'Cilandak', kota: 'Jakarta Selatan', provinsi: 'DKI Jakarta', kodepos: '12430' },
    { kelurahan: 'Pasar Minggu', kecamatan: 'Pasar Minggu', kota: 'Jakarta Selatan', provinsi: 'DKI Jakarta', kodepos: '12520' },
    { kelurahan: 'Duren Sawit', kecamatan: 'Duren Sawit', kota: 'Jakarta Timur', provinsi: 'DKI Jakarta', kodepos: '13440' },
    { kelurahan: 'Cibubur', kecamatan: 'Ciracas', kota: 'Jakarta Timur', provinsi: 'DKI Jakarta', kodepos: '13720' },
    { kelurahan: 'Rawamangun', kecamatan: 'Pulo Gadung', kota: 'Jakarta Timur', provinsi: 'DKI Jakarta', kodepos: '13220' },
    { kelurahan: 'Kelapa Gading Timur', kecamatan: 'Kelapa Gading', kota: 'Jakarta Utara', provinsi: 'DKI Jakarta', kodepos: '14240' },
    { kelurahan: 'Pluit', kecamatan: 'Penjaringan', kota: 'Jakarta Utara', provinsi: 'DKI Jakarta', kodepos: '14450' },

    // Banten & Jabodetabek
    { kelurahan: 'Cipondoh', kecamatan: 'Cipondoh', kota: 'Tangerang', provinsi: 'Banten', kodepos: '15148' },
    { kelurahan: 'Karawaci', kecamatan: 'Karawaci', kota: 'Tangerang', provinsi: 'Banten', kodepos: '15115' },
    { kelurahan: 'Kosambi Barat', kecamatan: 'Kosambi', kota: 'Tangerang', provinsi: 'Banten', kodepos: '15213' },
    { kelurahan: 'Serpong', kecamatan: 'Serpong', kota: 'Tangerang Selatan', provinsi: 'Banten', kodepos: '15310' },
    { kelurahan: 'Pondok Aren', kecamatan: 'Pondok Aren', kota: 'Tangerang Selatan', provinsi: 'Banten', kodepos: '15224' },
    { kelurahan: 'Ciputat', kecamatan: 'Ciputat', kota: 'Tangerang Selatan', provinsi: 'Banten', kodepos: '15411' },
    { kelurahan: 'Bekasi Jaya', kecamatan: 'Bekasi Timur', kota: 'Bekasi', provinsi: 'Jawa Barat', kodepos: '17112' },
    { kelurahan: 'Pekayon Jaya', kecamatan: 'Bekasi Selatan', kota: 'Bekasi', provinsi: 'Jawa Barat', kodepos: '17148' },
    { kelurahan: 'Bintara', kecamatan: 'Bekasi Barat', kota: 'Bekasi', provinsi: 'Jawa Barat', kodepos: '17134' },
    { kelurahan: 'Beji', kecamatan: 'Beji', kota: 'Depok', provinsi: 'Jawa Barat', kodepos: '16421' },
    { kelurahan: 'Mekarjaya', kecamatan: 'Sukmajaya', kota: 'Depok', provinsi: 'Jawa Barat', kodepos: '16411' },
    { kelurahan: 'Paledang', kecamatan: 'Bogor Tengah', kota: 'Bogor', provinsi: 'Jawa Barat', kodepos: '16122' },

    // Jawa Barat
    { kelurahan: 'Pajajaran', kecamatan: 'Cicendo', kota: 'Bandung', provinsi: 'Jawa Barat', kodepos: '40173', altKodepos: ['40171', '40172'] },
    { kelurahan: 'Pasirkaliki', kecamatan: 'Cicendo', kota: 'Bandung', provinsi: 'Jawa Barat', kodepos: '40171', altKodepos: ['40173'] },
    { kelurahan: 'Sukabungah', kecamatan: 'Sukajadi', kota: 'Bandung', provinsi: 'Jawa Barat', kodepos: '40162', altKodepos: ['40161', '40163'] },
    { kelurahan: 'Citarum', kecamatan: 'Bandung Wetan', kota: 'Bandung', provinsi: 'Jawa Barat', kodepos: '40115' },
    { kelurahan: 'Dago', kecamatan: 'Coblong', kota: 'Bandung', provinsi: 'Jawa Barat', kodepos: '40135' },
    { kelurahan: 'Antapani Tengah', kecamatan: 'Antapani', kota: 'Bandung', provinsi: 'Jawa Barat', kodepos: '40291' },
    { kelurahan: 'Margasari', kecamatan: 'Buahbatu', kota: 'Bandung', provinsi: 'Jawa Barat', kodepos: '40286' },
    { kelurahan: 'Cimahi', kecamatan: 'Cimahi Tengah', kota: 'Cimahi', provinsi: 'Jawa Barat', kodepos: '40525' },
    { kelurahan: 'Kejaksan', kecamatan: 'Kejaksan', kota: 'Cirebon', provinsi: 'Jawa Barat', kodepos: '45123' },

    // Jawa Tengah & DIY
    { kelurahan: 'Laweyan', kecamatan: 'Laweyan', kota: 'Surakarta (Solo)', provinsi: 'Jawa Tengah', kodepos: '57141', altKodepos: ['57142', '57148'] },
    { kelurahan: 'Sriwedari', kecamatan: 'Laweyan', kota: 'Surakarta (Solo)', provinsi: 'Jawa Tengah', kodepos: '57141' },
    { kelurahan: 'Banjarsari', kecamatan: 'Banjarsari', kota: 'Surakarta (Solo)', provinsi: 'Jawa Tengah', kodepos: '57136' },
    { kelurahan: 'Pekunden', kecamatan: 'Semarang Tengah', kota: 'Semarang', provinsi: 'Jawa Tengah', kodepos: '50134' },
    { kelurahan: 'Tembalang', kecamatan: 'Tembalang', kota: 'Semarang', provinsi: 'Jawa Tengah', kodepos: '50275' },
    { kelurahan: 'Banyumanik', kecamatan: 'Banyumanik', kota: 'Semarang', provinsi: 'Jawa Tengah', kodepos: '50264' },
    { kelurahan: 'Caturtunggal', kecamatan: 'Depok', kota: 'Sleman', provinsi: 'D.I. Yogyakarta', kodepos: '55281', altKodepos: ['55283'] },
    { kelurahan: 'Condongcatur', kecamatan: 'Depok', kota: 'Sleman', provinsi: 'D.I. Yogyakarta', kodepos: '55283' },
    { kelurahan: 'Sinduadi', kecamatan: 'Mlati', kota: 'Sleman', provinsi: 'D.I. Yogyakarta', kodepos: '55284' },
    { kelurahan: 'Baciro', kecamatan: 'Gondokusuman', kota: 'Yogyakarta', provinsi: 'D.I. Yogyakarta', kodepos: '55225' },
    { kelurahan: 'Muja Muju', kecamatan: 'Umbulharjo', kota: 'Yogyakarta', provinsi: 'D.I. Yogyakarta', kodepos: '55165' },

    // Jawa Timur
    { kelurahan: 'Rungkut Kidul', kecamatan: 'Rungkut', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60293' },
    { kelurahan: 'Medokan Ayu', kecamatan: 'Rungkut', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60295' },
    { kelurahan: 'Kali Rungkut', kecamatan: 'Rungkut', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60293' },
    { kelurahan: 'Tenggilis Mejoyo', kecamatan: 'Tenggilis Mejoyo', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60292', altKodepos: ['60293'] },
    { kelurahan: 'Airlangga', kecamatan: 'Gubeng', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60286', altKodepos: ['60281', '60282'] },
    { kelurahan: 'Gubeng', kecamatan: 'Gubeng', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60281' },
    { kelurahan: 'Wonokromo', kecamatan: 'Wonokromo', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60243' },
    { kelurahan: 'Keputih', kecamatan: 'Sukolilo', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60111' },
    { kelurahan: 'Waru', kecamatan: 'Waru', kota: 'Sidoarjo', provinsi: 'Jawa Timur', kodepos: '61256' },
    { kelurahan: 'Klojen', kecamatan: 'Klojen', kota: 'Malang', provinsi: 'Jawa Timur', kodepos: '65111' },
    { kelurahan: 'Dinoyo', kecamatan: 'Lowokwaru', kota: 'Malang', provinsi: 'Jawa Timur', kodepos: '65144' },

    // Bali
    { kelurahan: 'Pemecutan', kecamatan: 'Denpasar Barat', kota: 'Denpasar', provinsi: 'Bali', kodepos: '80119' },
    { kelurahan: 'Sanur', kecamatan: 'Denpasar Selatan', kota: 'Denpasar', provinsi: 'Bali', kodepos: '80228' },
    { kelurahan: 'Kuta', kecamatan: 'Kuta', kota: 'Badung', provinsi: 'Bali', kodepos: '80361' },

    // Sumatera
    { kelurahan: 'Sunggal', kecamatan: 'Medan Sunggal', kota: 'Medan', provinsi: 'Sumatera Utara', kodepos: '20128', altKodepos: ['20154', '20122'] },
    { kelurahan: 'Babura', kecamatan: 'Medan Sunggal', kota: 'Medan', provinsi: 'Sumatera Utara', kodepos: '20154' },
    { kelurahan: 'Padang Bulan', kecamatan: 'Medan Baru', kota: 'Medan', provinsi: 'Sumatera Utara', kodepos: '20155' },
    { kelurahan: 'Petisah Tengah', kecamatan: 'Medan Petisah', kota: 'Medan', provinsi: 'Sumatera Utara', kodepos: '20112' },
    { kelurahan: 'Ilir Timur I', kecamatan: 'Ilir Timur I', kota: 'Palembang', provinsi: 'Sumatera Selatan', kodepos: '30121' },
    { kelurahan: 'Delima', kecamatan: 'Tampan', kota: 'Pekanbaru', provinsi: 'Riau', kodepos: '28292' },
    { kelurahan: 'Baloi Permai', kecamatan: 'Batam Kota', kota: 'Batam', provinsi: 'Kepulauan Riau', kodepos: '29463' },

    // Kalimantan
    { kelurahan: 'Klandasan Ilir', kecamatan: 'Balikpapan Kota', kota: 'Balikpapan', provinsi: 'Kalimantan Timur', kodepos: '76113', altKodepos: ['76112'] },
    { kelurahan: 'Damai', kecamatan: 'Balikpapan Selatan', kota: 'Balikpapan', provinsi: 'Kalimantan Timur', kodepos: '76114' },
    { kelurahan: 'Samarinda Kota', kecamatan: 'Samarinda Kota', kota: 'Samarinda', provinsi: 'Kalimantan Timur', kodepos: '75117' },
    { kelurahan: 'Banjarmasin Tengah', kecamatan: 'Banjarmasin Tengah', kota: 'Banjarmasin', provinsi: 'Kalimantan Selatan', kodepos: '70111' },
    { kelurahan: 'Pontianak Kota', kecamatan: 'Pontianak Kota', kota: 'Pontianak', provinsi: 'Kalimantan Barat', kodepos: '78116' },

    // Sulawesi & Indonesia Timur
    { kelurahan: 'Panakkukang', kecamatan: 'Panakkukang', kota: 'Makassar', provinsi: 'Sulawesi Selatan', kodepos: '90231' },
    { kelurahan: 'Rappocini', kecamatan: 'Rappocini', kota: 'Makassar', provinsi: 'Sulawesi Selatan', kodepos: '90222' },
    { kelurahan: 'Wenang', kecamatan: 'Wenang', kota: 'Manado', provinsi: 'Sulawesi Utara', kodepos: '95111' },
  ];

  /**
   * Prefix kode pos resmi per kota/wilayah utama di Indonesia (2 digit awal).
   */
  const CITY_POSTAL_PREFIX = {
    'jakarta pusat': ['10'],
    'jakarta barat': ['11'],
    'jakarta selatan': ['12'],
    'jakarta timur': ['13'],
    'jakarta utara': ['14'],
    'jakarta': ['10', '11', '12', '13', '14'],
    'tangerang': ['15'],
    'tangerang selatan': ['15'],
    'depok': ['16'],
    'bogor': ['16'],
    'bekasi': ['17'],
    'medan': ['20'],
    'padang': ['25'],
    'pekanbaru': ['28'],
    'batam': ['29'],
    'palembang': ['30'],
    'bandar lampung': ['35'],
    'bandung': ['40'],
    'cimahi': ['40'],
    'karawang': ['41'],
    'cirebon': ['45'],
    'tasikmalaya': ['46'],
    'semarang': ['50'],
    'yogyakarta': ['55'],
    'sleman': ['55'],
    'bantul': ['55'],
    'surakarta': ['57'],
    'solo': ['57'],
    'surabaya': ['60'],
    'sidoarjo': ['61'],
    'malang': ['65'],
    'banjarmasin': ['70'],
    'samarinda': ['75'],
    'balikpapan': ['76'],
    'pontianak': ['78'],
    'denpasar': ['80'],
    'badung': ['80'],
    'makassar': ['90'],
    'manado': ['95'],
    'jayapura': ['99'],
  };

  /**
   * Pemetaan komplek / jalan populer ke wilayah pos resmi untuk auto-saran.
   */
  const LANDMARK_HINTS = [
    {
      keyword: 'palem asri',
      strictCorrection: false,
      suggestions: [
        { kelurahan: 'Pegadungan', kecamatan: 'Kalideres', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11830', reason: 'Komplek Palem Asri cocok dengan area Kalideres, Jakarta Barat' },
        { kelurahan: 'Cengkareng Timur', kecamatan: 'Cengkareng', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11730', reason: 'Alternatif Komplek Taman Palem / Palem Asri Cengkareng' },
        { kelurahan: 'Cipondoh', kecamatan: 'Cipondoh', kota: 'Tangerang', provinsi: 'Banten', kodepos: '15148', reason: 'Alternatif Perumahan Palem Asri Tangerang' },
      ],
    },
    {
      keyword: 'rungkut madya',
      strictCorrection: true,
      suggestions: [
        { kelurahan: 'Medokan Ayu', kecamatan: 'Rungkut', kota: 'Surabaya', provinsi: 'Jawa Timur', kodepos: '60295', reason: 'Jl. Rungkut Madya masuk koridor resmi Kel. Medokan Ayu (60295)' },
      ],
    },
    {
      keyword: 'daan mogot',
      strictCorrection: false,
      suggestions: [
        { kelurahan: 'Kalideres', kecamatan: 'Kalideres', kota: 'Jakarta Barat', provinsi: 'DKI Jakarta', kodepos: '11840', reason: 'Koridor Jl. Daan Mogot KM 12-16, Kalideres' },
      ],
    },
    {
      keyword: 'sudirman',
      strictCorrection: false,
      suggestions: [
        { kelurahan: 'Karet Tengsin', kecamatan: 'Tanah Abang', kota: 'Jakarta Pusat', provinsi: 'DKI Jakarta', kodepos: '10220', reason: 'Koridor Jl. Jend. Sudirman Jakarta Pusat' },
        { kelurahan: 'Klandasan Ilir', kecamatan: 'Balikpapan Kota', kota: 'Balikpapan', provinsi: 'Kalimantan Timur', kodepos: '76113', reason: 'Koridor Jl. Jend. Sudirman Balikpapan' },
      ],
    },
    {
      keyword: 'slamet riyadi',
      strictCorrection: false,
      suggestions: [
        { kelurahan: 'Laweyan', kecamatan: 'Laweyan', kota: 'Surakarta (Solo)', provinsi: 'Jawa Tengah', kodepos: '57141', reason: 'Koridor Jl. Slamet Riyadi, Laweyan, Surakarta' },
      ],
    },
  ];

  // Pola kata fiktif / placeholder / asal-asalan yang sering menyebabkan paket RTS
  const FICTITIOUS_PATTERNS = [
    /\b(test|testing|tes|coba|cobain|dummy|sample|contoh|placeholder)\b/i,
    /\b(fiktif|palsu|bohong|boongan|hoax|fake|scam)\b/i,
    /\b(asal|asalan|ngasal|ngawur|sembarang|terserah|bebas|random)\b/i,
    /\b(tidak\s*tahu|tdk\s*tahu|ga\s*tau|gak\s*tau|gatau|entah|lupa)\b/i,
    /\b(kosong|empty|null|undefined|none|n\/a|na|strip)\b/i,
    /\b(tanya\s*(warga|orang|tetangga|satpam|pak\s*rt))\b/i,
    /\b(alamat\s*(palsu|kosong|fiktif|lengkap|isi|disini|di\s*sini|saya|rumah))\b/i,
    /\b(asdf\w*|qwer\w*|zxcv\w*|hjkl\w*|abcd\w*|xxxx+|yyyy+|zzzz+|blabla\w*|wkwk\w*|haha\w*)\b/i,
    /\b(lorem\s+ipsum|foo\s+bar|john\s+doe)\b/i,
    /^\s*(di\s*)?(rumah|kantor|jalan|disini|di\s*sini|situ|sana|indonesia)\s*$/i,
    /\[.*kosong.*\]|\(alamat\s+tidak\s+lengkap\)/i,
  ];

  const FAKE_POSTAL_CODES = new Set([
    '00000', '11111', '22222', '33333', '44444', '55555',
    '66666', '77777', '88888', '99999', '12345', '54321', '01234',
  ]);

  function normalizeText(str) {
    return String(str || '').trim().replace(/\s+/g, ' ');
  }

  function lowerClean(str) {
    return normalizeText(str).toLowerCase();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Ambil & simpan preferensi Cek Alamat Otomatis dari localStorage.
   */
  function getPrefs() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEYS.PREFS);
      if (!raw) return { ...DEFAULT_PREFS };
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(partial) {
    const merged = { ...getPrefs(), ...partial };
    try {
      global.localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(merged));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    return merged;
  }

  /**
   * Deteksi karakter acak / keyboard mashing / repetitif pada teks alamat.
   */
  function detectGibberish(text) {
    const clean = normalizeText(text);
    if (!clean) return { isGibberish: true, reason: 'Alamat kosong' };

    // Hanya simbol atau angka tanpa huruf
    const letters = clean.replace(/[^a-zA-Z]/g, '');
    if (letters.length < 3) {
      return { isGibberish: true, reason: 'Alamat hanya berisi angka/simbol tanpa nama jalan atau lokasi' };
    }

    // Karakter berulang berlebihan (misal "aaaaa", "kkkkk", "111111")
    if (/(.)\1{3,}/i.test(clean)) {
      return { isGibberish: true, reason: 'Terdapat pengulangan karakter tidak wajar (indikasi ketikan asal)' };
    }

    // Token konsonan panjang tanpa vokal (misal "sdfghjkl", "bcdfgh")
    const tokens = clean.toLowerCase().split(/[\s,./\-()]+/).filter(Boolean);
    for (const token of tokens) {
      const alphaOnly = token.replace(/[^a-z]/g, '');
      if (alphaOnly.length >= 6 && !/[aiueo]/.test(alphaOnly)) {
        return { isGibberish: true, reason: `Kata "${token}" terdeteksi acak / bukan nama lokasi valid` };
      }
    }

    // Pengulangan kata sama >= 3 kali
    if (tokens.length >= 3) {
      const counts = {};
      for (const t of tokens) {
        if (t.length >= 3) {
          counts[t] = (counts[t] || 0) + 1;
          if (counts[t] >= 3) {
            return { isGibberish: true, reason: `Kata "${t}" diulang terus-menerus (indikasi alamat tidak valid)` };
          }
        }
      }
    }

    return { isGibberish: false, reason: '' };
  }

  /**
   * Cek apakah nomor telepon valid (format Indonesia).
   */
  function validatePhone(phone) {
    const raw = normalizeText(phone);
    if (!raw) {
      return { ok: false, severity: 'error', message: 'Nomor HP penerima wajib diisi agar kurir dapat menghubungi' };
    }
    if (/[xX*?]/.test(raw) || /[a-zA-Z]/.test(raw.replace(/^\+?62/, ''))) {
      return { ok: false, severity: 'error', message: 'Nomor HP mengandung huruf/karakter tidak valid (mis. XXXX)' };
    }
    const digits = raw.replace(/\D/g, '');
    let normalized = digits;
    if (normalized.startsWith('62')) normalized = '0' + normalized.slice(2);
    if (normalized.startsWith('8')) normalized = '0' + normalized;

    if (normalized.length < 10) {
      return { ok: false, severity: 'error', message: `Nomor HP kurang dari 10 digit (${normalized.length} digit)` };
    }
    if (normalized.length > 14) {
      return { ok: false, severity: 'error', message: 'Nomor HP terlalu panjang (maksimal 14 digit)' };
    }
    if (!/^(08|02|03|04|05|06|07|09)/.test(normalized)) {
      return { ok: false, severity: 'error', message: 'Awali nomor dengan 08 atau +628 (format Indonesia)' };
    }
    // Cek digit berulang ekstrem seperti 0800000000 atau 08111111111
    if (/(\d)\1{6,}/.test(normalized)) {
      return { ok: false, severity: 'error', message: 'Nomor HP terindikasi fiktif (digit sama berulang)' };
    }
    return { ok: true, severity: 'ok', message: 'Nomor HP aktif & format valid', normalized };
  }

  /**
   * Cari kecocokan wilayah pada database WILAYAH_ID.
   */
  function searchWilayah(query, limit = 6) {
    const q = lowerClean(query);
    if (!q) return WILAYAH_ID.slice(0, limit);
    const terms = q.split(/[\s,]+/).filter(Boolean);

    const scored = [];
    for (const item of WILAYAH_ID) {
      const hay = `${item.kelurahan} ${item.kecamatan} ${item.kota} ${item.provinsi} ${item.kodepos} ${(item.altKodepos || []).join(' ')}`.toLowerCase();
      let score = 0;
      if (item.kodepos === q) score += 100;
      if (item.kodepos.startsWith(q)) score += 60;
      if (item.kecamatan.toLowerCase() === q || item.kelurahan.toLowerCase() === q) score += 80;
      let matchedTerms = 0;
      for (const term of terms) {
        if (hay.includes(term)) {
          matchedTerms++;
          score += 20;
        }
      }
      if (matchedTerms === terms.length && score > 0) {
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.item);
  }

  /**
   * Ekstrak kode pos 5 digit jika sempat tertulis di dalam string alamat atau kota.
   */
  function extractPostalCodeFromText(text) {
    const m = String(text || '').match(/\b([1-9]\d{4})\b/);
    return m ? m[1] : '';
  }

  /**
   * Fungsi utama: Cek Alamat Otomatis!
   * Memeriksa: nama penerima, nomor HP, alamat jalan, kelurahan/kecamatan, kota/provinsi,
   * kode pos 5 digit, kecocokan kode pos dengan wilayah, dan deteksi alamat kosong/fiktif.
   */
  function validateAddress(input, overridePrefs) {
    const prefs = { ...getPrefs(), ...(overridePrefs || {}) };

    const nama = normalizeText(input.nama || input.penerima || '');
    const hp = normalizeText(input.hp || input.telepon || input.phone || '');
    const alamatRaw = normalizeText(input.alamat || input.street || '');
    const kelurahan = normalizeText(input.kelurahan || '');
    const kecamatan = normalizeText(input.kecamatan || '');
    const kota = normalizeText(input.kota || '');
    const provinsi = normalizeText(input.provinsi || '');
    let kodepos = normalizeText(input.kodepos || input.postalCode || '');

    // Bersihkan placeholder bracket seperti "[Kodepos Kosong]"
    const kodeposHadPlaceholder = /kosong|none|n\/a|-/i.test(kodepos) && !/^\d{5}$/.test(kodepos);
    if (kodeposHadPlaceholder) kodepos = '';

    // Gabungan region jika hanya kotaKecamatan yang diisi (seperti di tabel CSV)
    const wilayahGabungan = normalizeText(
      [kelurahan, kecamatan, kota, provinsi].filter(Boolean).join(', ') || input.kotaKecamatan || ''
    );
    const wilayahHadPlaceholder = /\[.*kosong.*\]/i.test(wilayahGabungan);

    const issues = [];
    const suggestions = [];
    let isFictitious = false;
    let isIncomplete = false;
    let hasWarning = false;

    // 1. Validasi Nama Penerima
    const checks = {};
    const namaLower = nama.toLowerCase();
    const namaFake = /^(test|tes|asdf|qwer|xxx+|dummy|fiktif|anon|abc|123)+$/i.test(namaLower) || /(.)\1{3,}/.test(namaLower);
    if (!nama || nama.length < 2) {
      checks.recipientName = { ok: false, severity: 'error', label: 'Nama Penerima', message: 'Nama penerima kosong atau terlalu pendek' };
      issues.push({
        code: 'EMPTY_NAME',
        severity: 'error',
        field: 'nama',
        title: 'Nama penerima belum diisi',
        message: 'Isi nama lengkap penerima atau nama toko/perusahaan tujuan.',
        fixHint: 'Contoh: Budi Santoso atau PT Maju Sentosa',
      });
      isIncomplete = true;
    } else if (namaFake) {
      checks.recipientName = { ok: false, severity: 'error', label: 'Nama Penerima', message: 'Nama penerima terindikasi fiktif/testing' };
      issues.push({
        code: 'FICTITIOUS_NAME',
        severity: 'error',
        field: 'nama',
        title: 'Nama penerima terindikasi fiktif',
        message: `"${nama}" menyerupai data uji coba/fiktif yang berisiko ditolak kurir.`,
        fixHint: 'Gunakan nama asli penerima agar kurir bisa konfirmasi di lokasi.',
      });
      isFictitious = true;
    } else {
      checks.recipientName = { ok: true, severity: 'ok', label: 'Nama Penerima', message: 'Nama penerima valid' };
    }

    // 2. Validasi Nomor HP
    const phoneCheck = validatePhone(hp);
    checks.phone = {
      ok: phoneCheck.ok,
      severity: phoneCheck.severity,
      label: 'Nomor HP',
      message: phoneCheck.message,
    };
    if (!phoneCheck.ok) {
      issues.push({
        code: 'INVALID_PHONE',
        severity: 'error',
        field: 'hp',
        title: 'Nomor HP tidak valid',
        message: phoneCheck.message,
        fixHint: 'Masukkan 10–13 digit nomor seluler aktif (mis. 0812-3456-7890).',
      });
      isIncomplete = true;
    }

    // 3. Pemeriksaan Anti-Alamat Kosong & Fiktif
    let fictitiousReason = '';
    const combinedAddress = normalizeText(`${alamatRaw} ${wilayahGabungan}`);
    if (!alamatRaw) {
      isFictitious = true;
      fictitiousReason = 'Alamat jalan kosong — paket tidak dapat dikirim tanpa alamat tujuan';
    } else {
      for (const rx of FICTITIOUS_PATTERNS) {
        if (rx.test(alamatRaw)) {
          // Catatan: "(Alamat tidak lengkap)" bukan fiktif melainkan tidak lengkap
          if (/\(alamat\s+tidak\s+lengkap\)/i.test(alamatRaw)) {
            isIncomplete = true;
          } else {
            isFictitious = true;
            fictitiousReason = `Terdeteksi pola alamat tidak nyata / placeholder pada "${alamatRaw}"`;
          }
          break;
        }
      }
      if (!isFictitious) {
        const gib = detectGibberish(alamatRaw);
        if (gib.isGibberish) {
          isFictitious = true;
          fictitiousReason = gib.reason;
        }
      }
    }

    if (isFictitious && fictitiousReason) {
      checks.antiFictitious = {
        ok: false,
        severity: 'error',
        label: 'Anti-Alamat Fiktif',
        message: fictitiousReason,
      };
      issues.push({
        code: 'FICTITIOUS_ADDRESS',
        severity: 'error',
        field: 'alamat',
        title: 'Terindikasi alamat kosong atau fiktif',
        message: fictitiousReason,
        fixHint: 'Masukkan nama jalan/gang/perumahan nyata beserta nomor rumah atau gedung.',
      });
    } else {
      checks.antiFictitious = {
        ok: true,
        severity: 'ok',
        label: 'Anti-Alamat Fiktif',
        message: 'Tidak ditemukan indikasi alamat fiktif atau acak',
      };
    }

    // 4. Kelengkapan Detail Alamat Jalan (Nama Jalan + Nomor Rumah / Blok / RT-RW)
    const alamatCleanForDetail = alamatRaw.replace(/\(alamat\s+tidak\s+lengkap\)/gi, '').trim();
    const hasStreetKeyword = /\b(jl\.?|jalan|gg\.?|gang|komp\.?|komplek|perum\.?|perumahan|ruko|gedung|wisma|apartemen|apt\.?|cluster|kav\.?|kavling|blok|desa|dusun|kp\.?|kampung|menara|tower|mall|plaza|pasar|pergudangan)\b/i.test(alamatCleanForDetail);
    const hasHouseNumberOrBlock = /\b(no\.?\s*\d+|blok\s*[a-z0-9]+|kav\.?\s*[a-z0-9]+|lt\.?\s*\d+|lantai\s*\d+|suite\s*\d+|km\.?\s*\d+|rt\.?\s*\d+|rw\.?\s*\d+|unit\s*[a-z0-9]+|\d+[a-z]?)\b/i.test(alamatCleanForDetail);
    const wordCount = alamatCleanForDetail.split(/\s+/).filter(Boolean).length;

    if (!alamatCleanForDetail || alamatCleanForDetail.length < 8) {
      checks.streetDetail = {
        ok: false,
        severity: 'error',
        label: 'Detail Alamat Jalan',
        message: 'Detail alamat terlalu singkat (< 8 karakter)',
      };
      if (!isFictitious) {
        issues.push({
          code: 'SHORT_STREET',
          severity: 'error',
          field: 'alamat',
          title: 'Alamat jalan terlalu singkat',
          message: 'Alamat belum memuat detail nama jalan dan nomor rumah/bangunan yang cukup.',
          fixHint: 'Lengkapi minimal nama jalan/komplek, nomor rumah/blok, dan RT/RW atau patokan.',
        });
        isIncomplete = true;
      }
    } else if (/\(alamat\s+tidak\s+lengkap\)/i.test(alamatRaw) || (!hasHouseNumberOrBlock && wordCount < 5)) {
      checks.streetDetail = {
        ok: false,
        severity: hasHouseNumberOrBlock ? 'warning' : (/\(alamat\s+tidak\s+lengkap\)/i.test(alamatRaw) ? 'error' : 'warning'),
        label: 'Detail Alamat Jalan',
        message: 'Belum mencantumkan nomor rumah, blok, kavling, atau RT/RW',
      };
      issues.push({
        code: 'MISSING_HOUSE_NUMBER',
        severity: /\(alamat\s+tidak\s+lengkap\)/i.test(alamatRaw) ? 'error' : 'warning',
        field: 'alamat',
        title: 'Detail alamat belum lengkap (tanpa nomor rumah / blok)',
        message: 'Kurir membutuhkan nomor rumah, blok, atau RT/RW agar paket tidak salah antar atau tertahan.',
        fixHint: 'Contoh: Komplek Palem Asri Blok C2 No. 14, RT 03/RW 07',
      });
      if (/\(alamat\s+tidak\s+lengkap\)/i.test(alamatRaw)) {
        isIncomplete = true;
      } else {
        hasWarning = true;
      }
    } else if (!hasStreetKeyword && !hasHouseNumberOrBlock) {
      checks.streetDetail = {
        ok: false,
        severity: 'warning',
        label: 'Detail Alamat Jalan',
        message: 'Tambahkan patokan / nama jalan dan nomor rumah agar lebih presisi',
      };
      issues.push({
        code: 'VAGUE_STREET',
        severity: 'warning',
        field: 'alamat',
        title: 'Alamat kurang spesifik',
        message: 'Tidak terdeteksi nama jalan (Jl./Gg./Perum.) maupun nomor bangunan.',
        fixHint: 'Sertakan nama jalan dan nomor rumah/ruko atau patokan sekitar.',
      });
      hasWarning = true;
    } else {
      checks.streetDetail = {
        ok: true,
        severity: 'ok',
        label: 'Detail Alamat Jalan',
        message: 'Nama jalan & nomor/blok bangunan lengkap',
      };
    }

    // 5. Kelengkapan Wilayah Administratif (Kecamatan & Kota)
    const regionClean = wilayahHadPlaceholder ? '' : wilayahGabungan;
    const hasRegionText = Boolean(kecamatan || kota || (regionClean && regionClean.length >= 4));
    const hasBothDistrictAndCity = Boolean((kecamatan && kota) || (regionClean.includes(',') && regionClean.split(',').filter((p) => p.trim().length >= 3).length >= 2));

    if (!hasRegionText) {
      checks.region = {
        ok: false,
        severity: 'error',
        label: 'Kecamatan & Kota',
        message: 'Kecamatan dan Kota/Kabupaten wajib diisi',
      };
      issues.push({
        code: 'MISSING_REGION',
        severity: 'error',
        field: 'kecamatan',
        title: 'Kecamatan & Kota belum diisi',
        message: 'Data wilayah tujuan kosong sehingga routing hub kurir tidak dapat ditentukan.',
        fixHint: 'Pilih atau ketik Kecamatan dan Kota/Kabupaten tujuan.',
      });
      isIncomplete = true;
    } else if (!hasBothDistrictAndCity && !kecamatan && kota) {
      checks.region = {
        ok: false,
        severity: 'warning',
        label: 'Kecamatan & Kota',
        message: `Kecamatan untuk wilayah ${kota} belum dilengkapi`,
      };
      issues.push({
        code: 'MISSING_DISTRICT',
        severity: 'warning',
        field: 'kecamatan',
        title: 'Kecamatan belum diisi',
        message: `Anda baru mengisi "${kota}". Tambahkan Kecamatan agar tarif dan hub pengantaran akurat.`,
        fixHint: 'Lengkapi nama Kecamatan (mis. Tanah Abang, Rungkut, Sukajadi).',
      });
      hasWarning = true;
    } else {
      checks.region = {
        ok: true,
        severity: 'ok',
        label: 'Kecamatan & Kota',
        message: 'Wilayah kecamatan & kota teridentifikasi',
      };
    }

    // 6. Validasi Kode Pos (5 digit + Anti-Fiktif + Cross-Check Wilayah!)
    const extractedFromText = !kodepos ? extractPostalCodeFromText(`${alamatRaw} ${regionClean}`) : '';
    const effectiveKodepos = kodepos || extractedFromText;

    let matchedWilayah = null;
    if (kelurahan || kecamatan || kota) {
      const searchStr = `${kelurahan} ${kecamatan} ${kota}`.trim();
      const candidates = searchWilayah(searchStr, 4);
      if (candidates.length > 0) {
        // Cari yang paling cocok
        matchedWilayah = candidates.find(
          (w) =>
            (!kecamatan || w.kecamatan.toLowerCase().includes(kecamatan.toLowerCase()) || kecamatan.toLowerCase().includes(w.kecamatan.toLowerCase())) &&
            (!kota || w.kota.toLowerCase().includes(kota.toLowerCase()) || kota.toLowerCase().includes(w.kota.toLowerCase()))
        ) || candidates[0];
      }
    }

    // Cek landmark hints (seperti Komplek Palem Asri atau Jl. Rungkut Madya)
    const alamatLower = alamatRaw.toLowerCase();
    const postalMissingOrFake =
      !effectiveKodepos || !/^\d{5}$/.test(effectiveKodepos) || FAKE_POSTAL_CODES.has(effectiveKodepos) || effectiveKodepos.startsWith('0');

    for (const hint of LANDMARK_HINTS) {
      if (alamatLower.includes(hint.keyword)) {
        // Untuk landmark multi-lokasi (strictCorrection: false), hanya tawarkan saran saat kode pos kosong/tidak valid
        if (!hint.strictCorrection && !postalMissingOrFake) continue;
        if (hint.strictCorrection && !prefs.autoSuggestPostal) continue;

        const alreadySatisfied = hint.suggestions.some((s) => effectiveKodepos === s.kodepos);
        if (alreadySatisfied) continue;

        for (const s of hint.suggestions) {
          suggestions.push({
            label: `${s.kelurahan}, Kec. ${s.kecamatan}, ${s.kota}, ${s.provinsi} ${s.kodepos}`,
            ...s,
            strictCorrection: Boolean(hint.strictCorrection),
            confidence: 98.4,
          });
        }
      }
    }

    if (!effectiveKodepos) {
      checks.postalCode = {
        ok: false,
        severity: 'error',
        label: 'Kode Pos (5 Digit)',
        message: 'Kode pos kosong — wajib diisi sebelum paket dikirim',
      };
      issues.push({
        code: 'MISSING_POSTAL',
        severity: 'error',
        field: 'kodepos',
        title: 'Kode pos belum diisi',
        message: 'Kode pos 5 digit diperlukan untuk routing sortir otomatis dan mencegah paket nyasar.',
        fixHint: matchedWilayah
          ? `Saran kode pos untuk wilayah ini: ${matchedWilayah.kodepos} (${matchedWilayah.kecamatan}, ${matchedWilayah.kota}).`
          : 'Masukkan 5 digit kode pos resmi Indonesia (contoh: 11840, 40173, 60295).',
      });
      isIncomplete = true;
      if (matchedWilayah && !suggestions.some((s) => s.kodepos === matchedWilayah.kodepos)) {
        suggestions.push({
          label: `${matchedWilayah.kelurahan}, Kec. ${matchedWilayah.kecamatan}, ${matchedWilayah.kota}, ${matchedWilayah.provinsi} ${matchedWilayah.kodepos}`,
          ...matchedWilayah,
          reason: `Kode pos resmi untuk Kec. ${matchedWilayah.kecamatan}, ${matchedWilayah.kota}`,
          confidence: 96.5,
        });
      }
    } else if (!/^\d{5}$/.test(effectiveKodepos)) {
      checks.postalCode = {
        ok: false,
        severity: 'error',
        label: 'Kode Pos (5 Digit)',
        message: `Format kode pos "${effectiveKodepos}" harus tepat 5 angka`,
      };
      issues.push({
        code: 'INVALID_POSTAL_FORMAT',
        severity: 'error',
        field: 'kodepos',
        title: 'Format kode pos tidak valid',
        message: `Kode pos "${effectiveKodepos}" bukan 5 digit angka yang sah.`,
        fixHint: 'Masukkan tepat 5 digit angka tanpa huruf atau spasi (contoh: 60295).',
      });
      isIncomplete = true;
    } else if (FAKE_POSTAL_CODES.has(effectiveKodepos) || effectiveKodepos.startsWith('0')) {
      checks.postalCode = {
        ok: false,
        severity: 'error',
        label: 'Kode Pos (5 Digit)',
        message: `Kode pos "${effectiveKodepos}" terdeteksi fiktif / tidak terdaftar di Pos Indonesia`,
      };
      issues.push({
        code: 'FICTITIOUS_POSTAL',
        severity: 'error',
        field: 'kodepos',
        title: 'Kode pos fiktif / tidak terdaftar',
        message: `Kode pos "${effectiveKodepos}" tidak valid di wilayah Indonesia.`,
        fixHint: matchedWilayah
          ? `Gunakan kode pos resmi ${matchedWilayah.kodepos} (${matchedWilayah.kecamatan}, ${matchedWilayah.kota}).`
          : 'Periksa kembali 5 digit kode pos tujuan yang benar.',
      });
      isFictitious = true;
      if (matchedWilayah) {
        suggestions.push({
          label: `${matchedWilayah.kelurahan}, Kec. ${matchedWilayah.kecamatan}, ${matchedWilayah.kota}, ${matchedWilayah.provinsi} ${matchedWilayah.kodepos}`,
          ...matchedWilayah,
          reason: `Koreksi kode pos fiktif ke kode pos resmi ${matchedWilayah.kota}`,
          confidence: 97.2,
        });
      }
    } else {
      // Cross-check kode pos terhadap kota/wilayah
      const kotaLookup = lowerClean(kota || regionClean);
      let prefixMismatch = false;
      let expectedCityName = '';
      for (const [cityKey, prefixes] of Object.entries(CITY_POSTAL_PREFIX)) {
        if (kotaLookup.includes(cityKey)) {
          if (!prefixes.some((p) => effectiveKodepos.startsWith(p))) {
            prefixMismatch = true;
            expectedCityName = cityKey;
          }
          break;
        }
      }

      // Cek apakah ada kode pos yang lebih spesifik dari landmark koridor tunggal (mis. Rungkut Madya 60293 -> 60295)
      const landmarkCorrection = suggestions.find((s) => s.strictCorrection && s.kodepos !== effectiveKodepos);

      if (prefixMismatch) {
        const postalOwner = WILAYAH_ID.find((w) => w.kodepos === effectiveKodepos || (w.altKodepos || []).includes(effectiveKodepos));
        checks.postalCode = {
          ok: false,
          severity: 'error',
          label: 'Kode Pos (5 Digit)',
          message: `Kode pos ${effectiveKodepos} tidak cocok dengan wilayah ${kota || regionClean}${postalOwner ? ` (kode pos milik ${postalOwner.kota})` : ''}`,
        };
        issues.push({
          code: 'POSTAL_REGION_MISMATCH',
          severity: 'error',
          field: 'kodepos',
          title: 'Kode pos tidak sesuai dengan Kota / Kecamatan',
          message: `Kode pos ${effectiveKodepos} bukan merupakan kode pos wilayah ${kota || expectedCityName}. Paket berisiko salah sortir hub.`,
          fixHint: matchedWilayah
            ? `Ganti ke ${matchedWilayah.kodepos} (${matchedWilayah.kecamatan}, ${matchedWilayah.kota}).`
            : 'Sesuaikan kode pos dengan kecamatan/kota tujuan.',
        });
        isIncomplete = true;
        if (matchedWilayah && !suggestions.some((s) => s.kodepos === matchedWilayah.kodepos)) {
          suggestions.push({
            label: `${matchedWilayah.kelurahan}, Kec. ${matchedWilayah.kecamatan}, ${matchedWilayah.kota}, ${matchedWilayah.provinsi} ${matchedWilayah.kodepos}`,
            ...matchedWilayah,
            reason: `Sesuaikan kode pos agar cocok dengan ${matchedWilayah.kota}`,
            confidence: 98.1,
          });
        }
      } else if (landmarkCorrection) {
        checks.postalCode = {
          ok: true,
          severity: 'warning',
          label: 'Kode Pos (5 Digit)',
          message: `Kode pos ${effectiveKodepos} valid, namun disarankan ${landmarkCorrection.kodepos} (${landmarkCorrection.kelurahan})`,
        };
        issues.push({
          code: 'POSTAL_PRECISION_SUGGESTION',
          severity: 'warning',
          field: 'kodepos',
          title: 'Saran penyesuaian Kelurahan & Kode Pos resmi',
          message: landmarkCorrection.reason,
          fixHint: `Klik "Gunakan Saran Alamat" untuk memperbarui ke ${landmarkCorrection.kelurahan}, ${landmarkCorrection.kodepos}.`,
        });
        hasWarning = true;
      } else {
        checks.postalCode = {
          ok: true,
          severity: 'ok',
          label: 'Kode Pos (5 Digit)',
          message: `Kode pos ${effectiveKodepos} terverifikasi cocok dengan wilayah`,
        };
      }
    }

    // 7. Hitung skor kelengkapan (0-100) & status final
    let score = 100;
    if (!checks.recipientName.ok) score -= namaFake ? 30 : 18;
    if (!checks.phone.ok) score -= 18;
    if (!checks.antiFictitious.ok) score -= 55;
    if (!checks.streetDetail.ok) score -= checks.streetDetail.severity === 'error' ? 25 : 14;
    if (!checks.region.ok) score -= checks.region.severity === 'error' ? 25 : 12;
    if (!checks.postalCode.ok) score -= 28;
    else if (checks.postalCode.severity === 'warning') score -= 8;

    score = Math.max(0, Math.min(100, score));
    if (isFictitious) score = Math.min(score, 18);

    let status = 'valid';
    let statusLabel = 'Valid & Siap Kirim';
    let canShip = true;
    let estimatedRtsRisk = 2.4;

    if (isFictitious) {
      status = 'fictitious';
      statusLabel = 'Terindikasi Kosong / Fiktif';
      canShip = !prefs.blockFictitious;
      estimatedRtsRisk = 94.5;
    } else if (isIncomplete || issues.some((i) => i.severity === 'error')) {
      status = 'incomplete';
      statusLabel = !effectiveKodepos ? 'Kode Pos & Alamat Tidak Lengkap' : 'Data Alamat Tidak Lengkap';
      canShip = !prefs.requirePostalCode && !prefs.autoWarnIncomplete;
      estimatedRtsRisk = 64.2;
    } else if (hasWarning || issues.some((i) => i.severity === 'warning')) {
      status = 'warning';
      statusLabel = 'Perlu Dilengkapi';
      canShip = true;
      estimatedRtsRisk = 22.8;
    }

    return {
      status,
      statusLabel,
      canShip,
      score,
      estimatedRtsRisk,
      checks,
      issues,
      suggestions: suggestions.slice(0, 3),
      effectiveKodepos,
      matchedWilayah,
      prefs,
    };
  }

  /**
   * Parser CSV RFC-4180 sederhana yang aman untuk file CSV dengan tanda kutip & koma/titik-koma.
   */
  function parseCSV(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!clean) return { headers: [], rows: [] };

    // Deteksi delimiter otomatis (, atau ;)
    const firstLine = clean.split(/\r?\n/)[0] || '';
    const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';

    const records = [];
    let current = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const next = clean[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          current.push(field.trim());
          field = '';
        } else if (ch === '\r' && next === '\n') {
          current.push(field.trim());
          records.push(current);
          current = [];
          field = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          current.push(field.trim());
          records.push(current);
          current = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || current.length > 0) {
      current.push(field.trim());
      records.push(current);
    }

    const nonEmpty = records.filter((r) => r.some((cell) => cell.length > 0));
    if (nonEmpty.length === 0) return { headers: [], rows: [] };

    const headers = nonEmpty[0];
    const rows = nonEmpty.slice(1).map((cols, idx) => {
      const getCol = (names, fallbackIdx) => {
        for (const n of names) {
          const i = headers.findIndex((h) => h.toLowerCase().includes(n));
          if (i !== -1 && cols[i] !== undefined) return cols[i];
        }
        return cols[fallbackIdx] || '';
      };

      const label = getCol(['label'], 0) || 'Pelanggan';
      const nama = getCol(['nama', 'penerima', 'kontak'], 1);
      const hp = getCol(['hp', 'telepon', 'whatsapp', 'wa', 'phone'], 2);
      const alamat = getCol(['alamat', 'jalan', 'street'], 3);
      const kecamatan = getCol(['kecamatan', 'district'], 4);
      const kota = getCol(['kota', 'kabupaten', 'city'], 5);
      const kodepos = getCol(['kodepos', 'kode pos', 'postal', 'zip'], 6);
      const catatan = getCol(['catatan', 'note'], 7);
      const provinsi = getCol(['provinsi', 'province'], 8) || inferProvince(kota, kecamatan);

      return {
        rowNum: idx + 1,
        label,
        nama,
        hp,
        alamat,
        kelurahan: '',
        kecamatan,
        kota,
        provinsi,
        kodepos,
        catatan,
      };
    });

    return { headers, rows };
  }

  function inferProvince(kota, kecamatan) {
    const found = searchWilayah(`${kecamatan || ''} ${kota || ''}`, 1)[0];
    return found ? found.provinsi : '';
  }

  /**
   * Utility Modern Web Guidance:
   * 1. Fallback light-dismiss dialog jika browser belum mendukung `closedby="any"`.
   * 2. Sinkronisasi `aria-invalid` + `aria-describedby` + polite screen-reader announcer
   *    selaras dengan CSS `:user-invalid`.
   */
  let liveAnnouncer = null;
  let announceTimer = null;

  function ensureAnnouncer() {
    if (liveAnnouncer && document.body.contains(liveAnnouncer)) return liveAnnouncer;
    liveAnnouncer = document.createElement('div');
    liveAnnouncer.setAttribute('aria-live', 'polite');
    liveAnnouncer.setAttribute('role', 'status');
    liveAnnouncer.className = 'visually-hidden';
    document.body.appendChild(liveAnnouncer);
    return liveAnnouncer;
  }

  function announce(message) {
    const el = ensureAnnouncer();
    clearTimeout(announceTimer);
    el.textContent = '';
    announceTimer = setTimeout(() => {
      el.textContent = String(message || '');
    }, 120);
  }

  function initDialogLightDismiss(root = document) {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    root.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      if (dialog.dataset.ltLightDismissBound) return;
      dialog.dataset.ltLightDismissBound = '1';
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  function showToast(message, variant = 'default') {
    let host = document.getElementById('lt-toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'lt-toast-host';
      host.className = 'lt-toast-host';
      document.body.appendChild(host);
    }

    const iconMap = {
      success: 'check_circle',
      warning: 'warning',
      error: 'error',
      default: 'info',
    };

    const toast = document.createElement('div');
    toast.className = `lt-toast ${variant !== 'default' ? `lt-toast-${variant}` : ''}`;

    const iconSpan = document.createElement('span');
    iconSpan.className = 'material-symbols-outlined text-[18px] shrink-0 mt-0.5';
    iconSpan.setAttribute('aria-hidden', 'true');
    iconSpan.textContent = iconMap[variant] || 'info';

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    toast.append(iconSpan, textSpan);
    host.appendChild(toast);
    announce(message);

    setTimeout(() => {
      toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      setTimeout(() => toast.remove(), 240);
    }, 4200);
  }

  /**
   * Wire sidebar links agar navigasi antar halaman LogiTrack benar-benar berfungsi.
   */
  function wireSidebarNavigation() {
    const routes = {
      'dashboard': '../logitrack_dashboard_member/dashboard_member.html',
      'buat-pesanan': '../logitrack_buat_pesanan_langkah_1_2/buat_pesanan_1_2.html',
      'pesanan-saya': '../logitrack_pesanan_saya/pesanan_saya.html',
      'retur-klaim': '../logitrack_retur_klaim_1/retur_klaim_1.html',
      'buku-alamat': '../logitrack_buku_alamat/buku_alamat.html',
      'saldo-cod': '../logitrack_saldo_cod_1/saldo_cod_1.html',
      'laporan': '../logitrack_laporan/laporan.html',
      'pengaturan': '../logitrack_pengaturan_preferensi_pengiriman/pengaturan_preferensi.html',
    };
    document.querySelectorAll('aside nav a[data-path]').forEach((a) => {
      const path = a.getAttribute('data-path');
      if (routes[path]) {
        a.setAttribute('href', routes[path]);
      }
    });
  }

  function saveSelectedRecipient(recipient) {
    try {
      global.localStorage.setItem(STORAGE_KEYS.SELECTED_RECIPIENT, JSON.stringify(recipient));
    } catch {
      // ignore
    }
  }

  function loadSelectedRecipient() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEYS.SELECTED_RECIPIENT);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveActiveOrder(order) {
    try {
      global.localStorage.setItem(STORAGE_KEYS.ACTIVE_ORDER, JSON.stringify(order));
    } catch {
      // ignore
    }
  }

  function loadActiveOrder() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEYS.ACTIVE_ORDER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function generateSampleCsvContent(includeBroken = true) {
    const header = 'Label Alamat,Nama,Nomor HP,Alamat Jalan,Kecamatan,Kota,Kodepos,Catatan';
    const rows = [
      '"Pelanggan","Rian Hidayat","0811-2233-4455","Jl. Merpati No. 12 RT 02/RW 04","Sukajadi","Bandung","40162","Titip pos satpam"',
      '"Kantor","PT Maju Sentosa","0812-9988-XXXX","Jl. Sudirman Kav 25 Lt. 4","Tanah Abang","Jakarta Pusat","10220","Resepsionis lantai 1"',
      '"Rumah","Nurul Aini","0857-1122-3344","Jl. Melati Blok C2 No. 8","Gubeng","Surabaya","60281","Rumah pagar putih"',
      '"Rumah","Kevin Wijaya","0821-4455-6677","Komplek Palem Asri (Alamat tidak lengkap)","","","[Kodepos Kosong]","Hubungi sebelum antar"',
    ];
    if (includeBroken) {
      rows.push(
        '"Pelanggan","Dika Pratama","0813-5566-7788","asdfghjkl tanya warga sekitar","","Jakarta Barat","00000","-"',
        '"Toko","CV Sinar Abadi","0852-7788-9900","Jl. Rungkut Industri III No. 18","Rungkut","Surabaya","10110","Gudang belakang"'
      );
    }
    return [header, ...rows].join('\r\n');
  }

  global.LogiTrackAddressCheck = {
    STORAGE_KEYS,
    DEFAULT_PREFS,
    WILAYAH_ID,
    validateAddress,
    validatePhone,
    searchWilayah,
    parseCSV,
    getPrefs,
    savePrefs,
    saveSelectedRecipient,
    loadSelectedRecipient,
    saveActiveOrder,
    loadActiveOrder,
    generateSampleCsvContent,
    escapeHtml,
    announce,
    showToast,
    initDialogLightDismiss,
    wireSidebarNavigation,
  };
})(window);
