
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Menu, X, Sparkles, Search, Upload, Trash2, Image as ImageIcon,
  Video, Palette, Clock3, Coins, TrendingUp, Trophy, Gamepad2,
  RefreshCw, ExternalLink, CalendarDays, CircleDollarSign,
  Play, Pause, Settings2, Cloud, AlertCircle
} from 'lucide-react';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/estedad/400.css';
import '@fontsource/estedad/700.css';
import '@fontsource/lalezar/400.css';
import '@fontsource/noto-naskh-arabic/400.css';
import './style.css';
import { browser } from 'wxt/browser';

type League = {
  id: string;
  name: string;
  short: string;
  url: string;
  victoryId?: number;
};

type Match = {
  id: string;
  home: string;
  away: string;
  homeLogo?: string;
  awayLogo?: string;
  homeScore?: string;
  awayScore?: string;
  status: string;
  date: string;
  league: string;
  live: boolean;
};

type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  date?: string;
  image?: string;
};

type IranRate = { id: string; name?: { fa?: string; en?: string }; price: number; unit: string; updated_utc?: string; stale?: boolean };
type FinanceState = { items: IranRate[]; error?: string };
const FINANCE_CACHE_KEY = 'safizade-iran-rates-cache-v3';

// API keys are configured here in source code, not in the Settings menu.
// Paste your Arzhaam key between the quotes.
const ARZHAAM_API_KEY = 'arz_live_4e8ddff0ec530a7c79553ed62ea6c989';
// Optional: paste your VictoryAPI key here if you use the Iranian football league.
const VICTORY_API_KEY = 'AFS1+lLGW+qcHJr/6B6npNUIOW2ywVRQdwZufssDgYbYT+bWolt8SCc9uuTaSK9o+g==';

const LEAGUES: League[] = [
  { id: 'eng.1', name: 'Premier League (England)', short: 'EPL', url: 'https://www.espn.com/soccer/league/_/name/eng.1', victoryId: 39 },
  { id: 'uefa.champions', name: 'Champions League', short: 'UCL', url: 'https://www.espn.com/soccer/league/_/name/uefa.champions', victoryId: 2 },
  { id: 'esp.1', name: 'La Liga (Spain)', short: 'ESP', url: 'https://www.espn.com/soccer/league/_/name/esp.1', victoryId: 140 },
  { id: 'ger.1', name: 'Bundesliga', short: 'GER', url: 'https://www.espn.com/soccer/league/_/name/ger.1', victoryId: 78 },
  { id: 'ita.1', name: 'Serie A', short: 'ITA', url: 'https://www.espn.com/soccer/league/_/name/ita.1', victoryId: 135 },
  { id: 'fra.1', name: 'Ligue 1', short: 'FRA', url: 'https://www.espn.com/soccer/league/_/name/fra.1', victoryId: 61 },
  { id: 'irn.1', name: 'Persian Gulf Pro League', short: 'IRN', url: 'https://www.victoryapi.ir/', victoryId: 290 },
];

const WALLPAPER_DB = 'safizade-media-db';
const WALLPAPER_STORE = 'background';
const GLASS_KEY = 'safizade-glass-v2';
const DEFAULT_GLASS = true;
const FONT_KEY = 'safizade-font-v1';
const NEWS_FEEDS = [
  { name: 'زومیت', url: 'https://www.zoomit.ir/feed/' },
  { name: 'دیجیاتو', url: 'https://digiato.com/feed/' },
  { name: 'زومجی', url: 'https://www.zoomg.ir/feed/' },
  { name: 'گیمفا', url: 'https://gamefa.com/feed/' },
  { name: 'ورزش۳', url: 'https://www.varzesh3.com/rss/allnews' },
];

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(WALLPAPER_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(WALLPAPER_STORE)) {
        db.createObjectStore(WALLPAPER_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveMedia(file: File): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(WALLPAPER_STORE, 'readwrite');
    transaction.objectStore(WALLPAPER_STORE).put(
      { blob: file, type: file.type, name: file.name },
      'wallpaper'
    );
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function readMedia(): Promise<Blob | null> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const request = db.transaction(WALLPAPER_STORE, 'readonly')
      .objectStore(WALLPAPER_STORE).get('wallpaper');
    request.onsuccess = () => {
      db.close();
      resolve(request.result?.blob || null);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

async function deleteMedia(): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(WALLPAPER_STORE, 'readwrite');
    transaction.objectStore(WALLPAPER_STORE).delete('wallpaper');
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

function formatNumber(value: number, digits = 2): string {
  return new Intl.NumberFormat('fa-IR', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

function formatIranDate(date: Date): string {
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'Asia/Tehran',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

function formatIranTime(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tehran',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function matchFromEvent(event: any, league: League): Match {
  const competition = event.competitions?.[0];
  const competitors = competition?.competitors || [];
  const home = competitors.find((team: any) => team.homeAway === 'home') || competitors[0];
  const away = competitors.find((team: any) => team.homeAway === 'away') || competitors[1];
  const state = competition?.status || event.status || {};
  const statusType = state.type || {};
  const statusName = statusType.shortDetail || statusType.detail || 'برنامه‌ریزی‌شده';

  return {
    id: String(event.id),
    home: home?.team?.displayName || 'تیم میزبان',
    away: away?.team?.displayName || 'تیم مهمان',
    homeLogo: home?.team?.logo,
    awayLogo: away?.team?.logo,
    homeScore: home?.score,
    awayScore: away?.score,
    status: statusName,
    date: event.date || competition?.date || '',
    league: league.name,
    live: statusType.state === 'in',
  };
}

async function fetchLeague(league: League): Promise<Match[]> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${league.id}/scoreboard`;
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`خطا در دریافت ${league.name}`);
  const data = await response.json();
  return (data.events || []).map((event: any) => matchFromEvent(event, league));
}

function normalizeIranRates(rawRates: any[], meta: any): IranRate[] {
  const ids: Record<string, string> = {
    usd: 'usd', eur: 'eur', aed: 'aed', try: 'try',
    gold_18: 'gold-18k', coin_emami: 'coin-emami',
  };
  const labels: Record<string, string> = {
    usd: 'دلار آمریکا', eur: 'یورو', aed: 'درهم امارات', try: 'لیر ترکیه',
    gold_18: 'طلای ۱۸ عیار · هر گرم', coin_emami: 'سکه امامی',
  };
  return rawRates.flatMap((raw: any) => {
    const id = ids[String(raw?.assetId || '')];
    const price = Number(raw?.price);
    if (!id || !Number.isFinite(price) || price <= 0) return [];
    return [{
      id,
      name: { fa: labels[String(raw.assetId)] },
      price,
      unit: 'IRT', // Arzhaam returns all domestic market prices in toman.
      updated_utc: raw.updatedAt || new Date().toISOString(),
      stale: String(meta?.source || '').toLowerCase() === 'stale',
    }];
  });
}


async function fetchFinance(): Promise<FinanceState> {
  const cachedRaw = localStorage.getItem(FINANCE_CACHE_KEY);
  let cached: IranRate[] = [];

  try {
    cached = cachedRaw ? JSON.parse(cachedRaw).items || [] : [];
  } catch {
    cached = [];
  }

  try {
    const result = await browser.runtime.sendMessage({
      type: 'SAFIZADE_FETCH_ARZHAAM_RATES',
    });

    if (!result?.ok) {
      throw new Error(result?.error || 'پاسخ ناموفق از Background');
    }

    const data = result.data;
    const items = normalizeIranRates(
      Array.isArray(data?.rates) ? data.rates : [],
      data?.meta
    );

    if (!items.length) {
      throw new Error('Arzhaam هیچ قیمت معتبری برنگرداند.');
    }

    localStorage.setItem(
      FINANCE_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), items })
    );

    return {
      items,
      error:
        String(data.meta?.source || '').toLowerCase() === 'stale'
          ? 'منبع اصلی موقتاً در دسترس نیست؛ نرخ‌های ذخیره‌شده توسط سرویس نمایش داده می‌شوند.'
          : undefined,
    };
  } catch (error) {
    if (cached.length) {
      return {
        items: cached.map(item => ({ ...item, stale: true })),
        error: `اتصال به Arzhaam ناموفق بود: ${
          error instanceof Error ? error.message : String(error)
        }`,
      };
    }

    throw error;
  }
}


function victoryMatchFromFixture(item: any): Match | null {
  const fixture = item?.fixture || {};
  const league = item?.league || {};
  const teams = item?.teams || {};
  const home = teams.home || {};
  const away = teams.away || {};
  const leagueInfo = LEAGUES.find(entry => entry.victoryId === Number(league.id));
  if (!leagueInfo || !home.name || !away.name) return null;
  const statusCode = String(fixture.status?.short || 'NS');
  const live = ['1H', 'HT', '2H', 'ET', 'P', 'LIVE', 'INT'].includes(statusCode);
  const status = live ? 'زنده' : (fixture.status?.long || statusCode);
  return {
    id: String(fixture.id), home: home.name, away: away.name,
    homeLogo: home.logo, awayLogo: away.logo,
    homeScore: item.goals?.home == null ? undefined : String(item.goals.home),
    awayScore: item.goals?.away == null ? undefined : String(item.goals.away),
    status, date: fixture.date || '', league: leagueInfo.name, live,
  };
}

async function fetchVictoryMatches(apiKey: string): Promise<Match[]> {
  const today = new Date();
  const dates = [-1, 0, 1].map(offset => {
    const date = new Date(today);
    date.setDate(date.getDate() + offset);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
  const batches = await Promise.all(dates.map(async date => {
    const response = await fetch(`https://api.v1.victoryapi.ir/fixtures?date=${date}&pageSize=250`, {
      cache: 'no-store', headers: { 'x-vapi-key': apiKey, Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`VictoryAPI HTTP ${response.status}`);
    const data = await response.json();
    if (Array.isArray(data.errors) && data.errors.length) throw new Error(data.errors.join(', '));
    return Array.isArray(data.response) ? data.response : [];
  }));
  return batches.flat().map(victoryMatchFromFixture).filter((match): match is Match => Boolean(match));
}

function App() {
  const [now, setNow] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);
  const [themePreset, setThemePreset] = useState(() => localStorage.getItem('safizade-theme') || 'glass');
  const wallpaperPresets = [
    { id: 'aurora', name: 'شفق قطبی', url: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1800&q=85' },
    { id: 'mountain', name: 'کوهستان', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1800&q=85' },
    { id: 'ocean', name: 'اقیانوس', url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1800&q=85' },
    { id: 'night', name: 'آسمان شب', url: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c4ee?w=1800&q=85' },
    { id: 'forest', name: 'جنگل', url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1800&q=85' },
    { id: 'minimal', name: 'مینیمال', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1800&q=85' },
  ];
  const [presetWallpaper, setPresetWallpaper] = useState(() => localStorage.getItem('safizade-wallpaper-preset') || '');

  const [glass, setGlass] = useState(() => {
    try {
      return localStorage.getItem(GLASS_KEY) !== 'false';
    } catch {
      return DEFAULT_GLASS;
    }
  });

  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video' | ''>('');
  const [mediaError, setMediaError] = useState('');
  const [mediaLoading, setMediaLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [finance, setFinance] = useState<FinanceState>({ items: [] });
  const [financeLoading, setFinanceLoading] = useState(true);
  const [financeError, setFinanceError] = useState('');

  const [matches, setMatches] = useState<Match[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(true);
  const [matchesError, setMatchesError] = useState('');
  const [selectedLeague, setSelectedLeague] = useState('all');
  const [lastSportsUpdate, setLastSportsUpdate] = useState<Date | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState('');
  const [lastNewsUpdate, setLastNewsUpdate] = useState<Date | null>(null);
  const [selectedFont, setSelectedFont] = useState(() => {
    try { const saved = localStorage.getItem(FONT_KEY) || 'vazirmatn'; return saved === 'minecraft' ? 'vazirmatn' : saved; } catch { return 'vazirmatn'; }
  });

  const [customFont, setCustomFont] = useState<{name: string; data: string; format: string} | null>(() => {
    try { const raw = localStorage.getItem('safizade-custom-font-v1'); return raw ? JSON.parse(raw) : null; } catch { return null; }
  });
  const [clockSize, setClockSize] = useState(() => Number(localStorage.getItem('safizade-clock-size') || 170));
  const [searchTextSize, setSearchTextSize] = useState(() => Number(localStorage.getItem('safizade-search-text-size') || 14));
  const [newsTextSize, setNewsTextSize] = useState(() => Number(localStorage.getItem('safizade-news-text-size') || 14));
  const [clockTextOpacity, setClockTextOpacity] = useState(() => Number(localStorage.getItem('safizade-clock-text-opacity') || 100));
  const [searchTextOpacity, setSearchTextOpacity] = useState(() => Number(localStorage.getItem('safizade-search-text-opacity') || 100));
  const [newsTextOpacity, setNewsTextOpacity] = useState(() => Number(localStorage.getItem('safizade-news-text-opacity') || 100));
  const [searchEngine, setSearchEngine] = useState(() => localStorage.getItem('safizade-search-engine') || 'google');
  const [newsLayout, setNewsLayout] = useState(() => localStorage.getItem('safizade-news-layout') || 'grid');
  const [sportsLayout, setSportsLayout] = useState(() => localStorage.getItem('safizade-sports-layout') || 'grid');
  const [videoPaused, setVideoPaused] = useState(false);
  const [clockWeight, setClockWeight] = useState(() => Number(localStorage.getItem('safizade-clock-weight') || 800));
  const [clockShadow, setClockShadow] = useState(() => localStorage.getItem('safizade-clock-shadow') !== 'false');
  const [searchShadow, setSearchShadow] = useState(() => localStorage.getItem('safizade-search-shadow') !== 'false');
  const [newsShadow, setNewsShadow] = useState(() => localStorage.getItem('safizade-news-shadow') !== 'false');
  const [clockOpacity, setClockOpacity] = useState(() => Number(localStorage.getItem('safizade-clock-opacity') || 100));
  const [searchOpacity, setSearchOpacity] = useState(() => Number(localStorage.getItem('safizade-search-opacity') || 82));
  const [newsOpacity, setNewsOpacity] = useState(() => Number(localStorage.getItem('safizade-news-opacity') || 72));
  const [clockColor, setClockColor] = useState(() => localStorage.getItem('safizade-clock-color') || '#ffffff');
  const [searchColor, setSearchColor] = useState(() => localStorage.getItem('safizade-search-color') || '#ffffff');
  const [newsColor, setNewsColor] = useState(() => localStorage.getItem('safizade-news-color') || '#ffffff');
  const [searchFontColor, setSearchFontColor] = useState(() => localStorage.getItem('safizade-search-font-color') || '#ffffff');
  const [newsFontColor, setNewsFontColor] = useState(() => localStorage.getItem('safizade-news-font-color') || '#ffffff');
  const [hiddenWidgets, setHiddenWidgets] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('safizade-hidden-widgets') || '[]'); } catch { return []; }
  });
  const [widgetOrder, setWidgetOrder] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('safizade-widget-order') || '[]'); } catch { return []; }
  });
  const [draggingWidget, setDraggingWidget] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('safizade-theme', themePreset);
    setGlass(themePreset === 'glass' || themePreset === 'frosted');
  }, [themePreset]);

  useEffect(() => {
    if (presetWallpaper) localStorage.setItem('safizade-wallpaper-preset', presetWallpaper);
    else localStorage.removeItem('safizade-wallpaper-preset');
  }, [presetWallpaper]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(GLASS_KEY, String(glass));
    } catch {
      // Ignore unavailable local storage.
    }
  }, [glass]);

  useEffect(() => {
    let active = true;
    let objectUrl = '';

    async function loadSavedMedia() {
      try {
        const blob = await readMedia();
        if (!active || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setMediaUrl(objectUrl);
        setMediaType(blob.type.startsWith('video/') ? 'video' : 'image');
      } catch {
        if (active) setMediaError('بارگذاری پس‌زمینه ذخیره‌شده ناموفق بود.');
      } finally {
        if (active) setMediaLoading(false);
      }
    }

    loadSavedMedia();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  async function handleMediaChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setMediaError('');
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setMediaError('فقط فایل عکس یا ویدئو قابل انتخاب است.');
      event.target.value = '';
      return;
    }

    if (file.size > 120 * 1024 * 1024) {
      setMediaError('حجم فایل باید کمتر از ۱۲۰ مگابایت باشد.');
      event.target.value = '';
      return;
    }

    try {
      await saveMedia(file);
      const nextUrl = URL.createObjectURL(file);
      setMediaUrl(oldUrl => {
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        return nextUrl;
      });
      setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
    } catch {
      setMediaError('ذخیره فایل ناموفق بود. فضای ذخیره‌سازی مرورگر را بررسی کن.');
    }

    event.target.value = '';
  }

  async function removeMedia() {
    try {
      await deleteMedia();
      setMediaUrl(oldUrl => {
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        return '';
      });
      setMediaType('');
      setMediaError('');
    } catch {
      setMediaError('حذف پس‌زمینه انجام نشد.');
    }
  }

  async function refreshFinance() {
    setFinanceLoading(true);
    setFinanceError('');
    try {
      const data = await fetchFinance();
      setFinance(data);
      if (data.error) setFinanceError(data.error);
      if (!data.items.length) {
        setFinanceError('اطلاعات مالی در حال حاضر در دسترس نیست.');
      }
   } catch (error) {
  setFinanceError(
    `دریافت قیمت ناموفق بود: ${
      error instanceof Error ? error.message : String(error)
    }`
  );
    } finally {
      setFinanceLoading(false);
    }
  }

  async function refreshMatches() {
    const activeVictoryKey = VICTORY_API_KEY.trim() === 'PASTE_VICTORY_API_KEY_HERE' ? '' : VICTORY_API_KEY.trim();
    setMatchesLoading(true);
    setMatchesError('');
    try {
      let successful: Match[] = [];
      if (activeVictoryKey) {
        successful = await fetchVictoryMatches(activeVictoryKey);
      } else {
        // Public fallback for international leagues. Iranian league needs a VictoryAPI key.
        const internationalLeagues = LEAGUES.filter(league => league.id !== 'irn.1');
        const results = await Promise.allSettled(internationalLeagues.map(fetchLeague));
        successful = results.flatMap(result => result.status === 'fulfilled' ? result.value : []);
        const failedCount = results.filter(result => result.status === 'rejected').length;
        if (failedCount === internationalLeagues.length) throw new Error('Public football sources unavailable');
        setMatchesError('برای نمایش لیگ برتر ایران، کلید VictoryAPI را در ابتدای فایل main.tsx وارد کن.');
      }
      successful.sort((a, b) => {
        if (a.live !== b.live) return a.live ? -1 : 1;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });
      setMatches(successful);
      setLastSportsUpdate(new Date());
      if (activeVictoryKey && !successful.length) setMatchesError('از VictoryAPI مسابقه‌ای برای امروز و فردا دریافت نشد.');
    } catch (error) {
      setMatchesError(activeVictoryKey
        ? 'اتصال به VictoryAPI ناموفق بود؛ کلید API و دسترسی اشتراک را بررسی کن.'
        : 'اتصال به منبع فوتبال برقرار نشد. برای فعال‌کردن منبع ایرانی، کلید VictoryAPI را در ابتدای فایل main.tsx وارد کن.');
    } finally {
      setMatchesLoading(false);
    }
  }

  async function refreshNews() {
    setNewsLoading(true);
    setNewsError('');
    const results = await Promise.allSettled(NEWS_FEEDS.map(async feed => {
      const response = await fetch(feed.url, { cache: 'no-store' });
      if (!response.ok) throw new Error(`RSS ${feed.name} unavailable`);
      const xmlText = await response.text();
      const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
      if (xml.querySelector('parsererror')) throw new Error(`RSS ${feed.name} invalid`);
      return Array.from(xml.querySelectorAll('item')).slice(0, 8).map((item, index) => ({
        id: item.querySelector('guid')?.textContent?.trim() || item.querySelector('link')?.textContent?.trim() || `${feed.name}-${index}`,
        title: item.querySelector('title')?.textContent?.trim() || 'خبر بدون عنوان',
        link: item.querySelector('link')?.textContent?.trim() || 'https://www.google.com/',
        source: feed.name,
        date: item.querySelector('pubDate')?.textContent?.trim() || undefined,
        image: item.querySelector('enclosure')?.getAttribute('url')
          || item.querySelector('media\\:content, content')?.getAttribute('url')
          || item.querySelector('description')?.textContent?.match(/<img[^>]+src=[\"']([^\"']+)/i)?.[1]
          || item.querySelector('content\\:encoded')?.textContent?.match(/<img[^>]+src=[\"']([^\"']+)/i)?.[1],
      }));
    }));
    const loaded = results.flatMap(result => result.status === 'fulfilled' ? result.value : []);
    const unique = Array.from(new Map(loaded.map(item => [item.link, item])).values());
    unique.sort((a, b) => (Date.parse(b.date || '') || 0) - (Date.parse(a.date || '') || 0));
    setNews(unique.slice(0, 4));
    if (!unique.length) setNewsError('فعلاً دریافت خبر ممکن نشد؛ لینک مستقیم منابع همچنان در دسترس است.');
    setLastNewsUpdate(new Date());
    setNewsLoading(false);
  }

  useEffect(() => {
    try { localStorage.setItem(FONT_KEY, selectedFont); } catch { /* ignore */ }
  }, [selectedFont]);
  useEffect(() => {
    try {
      if (customFont) localStorage.setItem('safizade-custom-font-v1', JSON.stringify(customFont));
      else localStorage.removeItem('safizade-custom-font-v1');
    } catch { setMediaError('ذخیره فونت انجام نشد؛ حجم فایل فونت را کمتر از ۲ مگابایت انتخاب کن.'); }
  }, [customFont]);
  useEffect(() => {
    const values: Record<string, string> = {
      'safizade-clock-size': String(clockSize), 'safizade-search-text-size': String(searchTextSize),
      'safizade-news-text-size': String(newsTextSize), 'safizade-clock-text-opacity': String(clockTextOpacity),
      'safizade-search-text-opacity': String(searchTextOpacity), 'safizade-news-text-opacity': String(newsTextOpacity),
      'safizade-search-engine': searchEngine, 'safizade-news-layout': newsLayout, 'safizade-sports-layout': sportsLayout,
      'safizade-clock-weight': String(clockWeight),
      'safizade-clock-shadow': String(clockShadow), 'safizade-search-shadow': String(searchShadow),
      'safizade-news-shadow': String(newsShadow), 'safizade-clock-opacity': String(clockOpacity),
      'safizade-search-opacity': String(searchOpacity), 'safizade-news-opacity': String(newsOpacity),
      'safizade-clock-color': clockColor, 'safizade-search-color': searchColor, 'safizade-news-color': newsColor,
      'safizade-search-font-color': searchFontColor, 'safizade-news-font-color': newsFontColor,
      'safizade-hidden-widgets': JSON.stringify(hiddenWidgets), 'safizade-widget-order': JSON.stringify(widgetOrder)
    };
    Object.entries(values).forEach(([key, value]) => localStorage.setItem(key, value));
  }, [clockWeight, clockShadow, searchShadow, newsShadow, clockOpacity, searchOpacity, newsOpacity, clockColor, searchColor, newsColor, searchFontColor, newsFontColor, hiddenWidgets, widgetOrder, clockSize, searchTextSize, newsTextSize, clockTextOpacity, searchTextOpacity, newsTextOpacity, searchEngine, newsLayout, sportsLayout]);

  function toggleWidget(id: string) {
    setHiddenWidgets(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }
  function moveWidget(id: string, target: string) {
    if (id === target) return;
    setWidgetOrder(current => {
      const base = current.length ? [...current] : ['finance', 'sports', 'news', 'games'];
      const from = base.indexOf(id), to = base.indexOf(target);
      if (from < 0 || to < 0) return base;
      base.splice(from, 1); base.splice(to, 0, id);
      return base;
    });
  }
  function widgetDragProps(id: string) {
    return {
      draggable: true,
      onDragStart: (event: React.DragEvent<HTMLElement>) => {
        setDraggingWidget(id);
        event.dataTransfer.effectAllowed = 'move';
      },
      onDragOver: (event: React.DragEvent<HTMLElement>) => event.preventDefault(),
      onDrop: (event: React.DragEvent<HTMLElement>) => {
        event.preventDefault();
        if (draggingWidget) moveWidget(draggingWidget, id);
        setDraggingWidget(null);
      },
      onDragEnd: () => setDraggingWidget(null),
    };
  }
  const widgetIds = ['finance', 'sports', 'news', 'games'];
  const orderedWidgetIds = widgetOrder.length === widgetIds.length ? widgetOrder : widgetIds;

  useEffect(() => {
    refreshFinance();
    refreshMatches();
    refreshNews();

    const newsTimer = window.setInterval(refreshNews, 60 * 60 * 1000);
    const financeTimer = window.setInterval(refreshFinance, 2 * 60 * 1000);
    const sportsTimer = window.setInterval(refreshMatches, 20 * 60 * 1000);

    return () => {
      window.clearInterval(newsTimer);
      window.clearInterval(financeTimer);
      window.clearInterval(sportsTimer);
    };
  }, []);

  const visibleMatches = useMemo(() => {
    if (selectedLeague === 'all') return matches.slice(0, 12);
    return matches.filter(match => {
      const league = LEAGUES.find(item => item.id === selectedLeague);
      return league?.name === match.league;
    }).slice(0, 12);
  }, [matches, selectedLeague]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!search.trim()) return;
    const engines: Record<string, string> = { google: 'https://www.google.com/search?q=', bing: 'https://www.bing.com/search?q=', duckduckgo: 'https://duckduckgo.com/?q=' };
    window.location.href = `${engines[searchEngine] || engines.google}${encodeURIComponent(search.trim())}`;
  }

  const rateLabels: Record<string, string> = { usd: 'دلار آزاد', eur: 'یورو', aed: 'درهم امارات', try: 'لیر ترکیه', 'gold-18k': 'طلای ۱۸ عیار · هر گرم', 'coin-emami': 'سکه امامی' };
  const iranRates = finance.items;
  const toman = (value: number) => `${formatNumber(value, 0)} تومان`;

  return (
    <main className={`app-shell theme-${themePreset} font-${selectedFont === 'custom' ? 'custom' : selectedFont} ${glass ? 'glass-theme' : 'solid-theme'} ${mediaUrl ? 'has-media' : 'no-media'}  ${hiddenWidgets.map(id => `hide-${id}`).join(' ')} ${clockShadow ? 'clock-shadow-on' : 'clock-shadow-off'} ${searchShadow ? 'search-shadow-on' : 'search-shadow-off'} ${newsShadow ? 'news-shadow-on' : 'news-shadow-off'}`}
      style={{ '--custom-font-family': customFont ? 'SafizadeCustom' : 'Vazirmatn', '--clock-size': `${clockSize}px`, '--search-font-color': searchFontColor, '--news-font-color': newsFontColor, '--clock-text-opacity': clockTextOpacity / 100, '--search-text-size': `${searchTextSize}px`, '--search-text-opacity': searchTextOpacity / 100, '--news-text-size': `${newsTextSize}px`, '--news-text-opacity': newsTextOpacity / 100, '--clock-opacity': clockOpacity / 100, '--search-opacity': searchOpacity / 100, '--news-opacity': newsOpacity / 100, '--clock-color': clockColor, '--search-color': searchColor, '--news-color': newsColor, '--clock-weight': clockWeight } as React.CSSProperties}>
      {customFont && <style>{`@font-face{font-family:SafizadeCustom;src:url("${customFont.data}") format("${customFont.format === 'ttf' ? 'truetype' : customFont.format === 'otf' ? 'opentype' : customFont.format}");font-display:swap}.font-custom{font-family:SafizadeCustom,Vazirmatn,sans-serif}.font-custom .clock{font-family:SafizadeCustom,Vazirmatn,sans-serif}`}</style>}
      {!mediaUrl && presetWallpaper && (
        <div className="wallpaper-image preset-wallpaper" style={{ backgroundImage: `url("${wallpaperPresets.find(item => item.id === presetWallpaper)?.url || ''}")` }} />
      )}

      {mediaUrl && mediaType === 'image' && (
        <div className="wallpaper-image" style={{ backgroundImage: `url("${mediaUrl}")` }} />
      )}

      {mediaUrl && mediaType === 'video' && (
        <video
          className="wallpaper-video"
          src={mediaUrl}
          autoPlay
          muted
          loop
          playsInline
          onPlay={() => setVideoPaused(false)}
        />
      )}

      <div className="background-overlay" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark"><Sparkles size={19} /></span>
          <span>SAFI</span>
          <span className="brand-subtitle"> WIGHET</span>
        </div>

        <div className="top-actions">
          {mediaType === 'video' && (
            <button
              className="icon-button"
              type="button"
              onClick={() => {
                const video = document.querySelector<HTMLVideoElement>('.wallpaper-video');
                if (!video) return;
                if (video.paused) video.play();
                else video.pause();
                setVideoPaused(video.paused);
              }}
              aria-label="توقف یا پخش ویدئو"
            >
              {videoPaused ? <Play size={19} /> : <Pause size={19} />}
            </button>
          )}
          <button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="تنظیمات">
            <Menu size={22} />
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="date-line" dir="rtl">
          <CalendarDays size={15} />
          <span>{formatIranDate(now)}</span>
        </div>

        <div className="clock" dir="ltr" style={{ fontWeight: clockWeight }}>{formatIranTime(now)}</div>
        <div className="clock-footnote">IRAN · TEHRAN</div>

        <form className="search-box" onSubmit={handleSearch}>
          <Search size={20} />
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="جست‌وجو در وب..."
            dir="rtl"
            aria-label="جست‌وجو"
          />
          <button type="submit">جست‌وجو</button>
        </form>
      </section>

      <section className="dashboard" dir="rtl">
        <div className="section-heading">
          <div>
            <span className="section-kicker">DASHBOARD</span>
            <h2>نمای کلی</h2>
          </div>
          <span className="live-indicator"><i /> به‌روزرسانی خودکار</span>
        </div>

        <div className="finance-grid widget-sortable" {...widgetDragProps("finance")} style={{ order: orderedWidgetIds.indexOf("finance") }}>
          <article className="glass-card finance-card gold-card">
            <div className="card-topline">
              <div className="card-icon gold-icon"><Coins size={20} /></div>
              <span className="card-label">بازار طلا و ارز ایران</span>
              <span className="card-unit">IRAN · TOMAN</span>
            </div>
            <div className="currency-list iran-market-list">
              {iranRates.map(item => (
                <div className="currency-row" key={item.id}>
                  <span className="currency-name">{rateLabels[item.id] || item.name?.fa || item.id}</span>
                  <strong>{toman(item.price)}</strong>
                  <small className="iran-rate-time">{item.stale ? 'داده قدیمی' : item.updated_utc ? new Date(item.updated_utc + 'Z').toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tehran' }) : 'زمان نامشخص'}</small>
                </div>
              ))}
            </div>
            <div className="finance-caption">قیمت‌های بازار آزاد ایران · واحد همه قیمت‌ها تومان</div>
          
          </article>
        </div>

        {financeError && <p className="inline-error"><AlertCircle size={14} />{financeError}</p>}

        <div className="section-heading sports-heading widget-sortable" {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}>
          <div>
            <span className="section-kicker">LIVE & FIXTURES</span>
            <h2><Trophy size={22} /> فوتبال</h2>
          </div>
          <button className="refresh-button" onClick={refreshMatches} disabled={matchesLoading}>
            <RefreshCw size={15} className={matchesLoading ? 'spinning' : ''} />
            بروزرسانی
          </button>
        </div>

        <div className="widget-variant-row widget-sortable" {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}><span>نمایش مسابقات</span><select className="font-select" value={sportsLayout} onChange={event => setSportsLayout(event.target.value)}><option value="grid">کارت‌های شبکه‌ای</option><option value="compact">فهرست فشرده</option></select></div>
        <div className="league-tabs widget-sortable" {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}>
          <button className={selectedLeague === 'all' ? 'active' : ''} onClick={() => setSelectedLeague('all')}>همه</button>
          {LEAGUES.map(league => (
            <button
              key={league.id}
              className={selectedLeague === league.id ? 'active' : ''}
              onClick={() => setSelectedLeague(league.id)}
            >
              {league.name}
            </button>
          ))}
        </div>

        {matchesError && <p className="inline-error widget-sortable" {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}><AlertCircle size={14} />{matchesError}</p>}

        {matchesLoading && !matches.length ? (
          <div className="empty-state widget-sortable" {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}><RefreshCw className="spinning" size={22} /> در حال دریافت مسابقات...</div>
        ) : visibleMatches.length ? (
          <div className={`matches-grid widget-sortable ${sportsLayout === "compact" ? "matches-compact" : ""}`} {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}>
            {visibleMatches.map(match => (
              <article className="glass-card match-card" key={match.id}>
                <div className="match-meta">
                  <span>{match.league}</span>
                  <span className={match.live ? 'match-live' : 'match-status'}>
                    {match.live ? '● زنده' : match.status}
                  </span>
                </div>
                <div className="match-teams">
                  <div className="team">
                    {match.homeLogo && <img src={match.homeLogo} alt="" />}
                    <span>{match.home}</span>
                  </div>
                  <div className="match-score">
                    {match.homeScore !== undefined && match.awayScore !== undefined
                      ? `${match.homeScore} - ${match.awayScore}`
                      : '— : —'}
                  </div>
                  <div className="team">
                    {match.awayLogo && <img src={match.awayLogo} alt="" />}
                    <span>{match.away}</span>
                  </div>
                </div>
                <div className="match-date">
                  {match.date
                    ? new Intl.DateTimeFormat('fa-IR', {
                        timeZone: 'Europe/Berlin',
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      }).format(new Date(match.date))
                    : 'زمان نامشخص'}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state widget-sortable" {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}>در حال حاضر مسابقه‌ای برای نمایش پیدا نشد.</div>
        )}

        {lastSportsUpdate && (
          <div className="data-footnote widget-sortable" {...widgetDragProps("sports")} style={{ order: orderedWidgetIds.indexOf("sports") }}>آخرین بررسی مسابقات: {lastSportsUpdate.toLocaleTimeString('fa-IR')}</div>
        )}

        <div className="section-heading news-heading widget-sortable" {...widgetDragProps("news")} style={{ order: orderedWidgetIds.indexOf("news") }}>
          <div>
            <span className="section-kicker">PERSIAN SOURCES</span>
            <h2><TrendingUp size={22} /> تازه‌های فناوری و بازی ایران</h2>
          </div>
          <button className="refresh-button" onClick={refreshNews} disabled={newsLoading}>
            <RefreshCw size={15} className={newsLoading ? 'spinning' : ''} />
            بروزرسانی
          </button>
        </div>

        {newsError && <p className="inline-error widget-sortable" {...widgetDragProps("news")} style={{ order: orderedWidgetIds.indexOf("news") }}><AlertCircle size={14} />{newsError}</p>}
        {newsLoading && !news.length ? (
          <div className="empty-state widget-sortable" {...widgetDragProps("news")} style={{ order: orderedWidgetIds.indexOf("news") }}><RefreshCw className="spinning" size={20} /> در حال دریافت خبرهای فارسی...</div>
        ) : news.length ? (
          <div className={`news-grid widget-sortable ${newsLayout === "compact" ? "news-compact" : ""}`} {...widgetDragProps("news")} style={{ order: orderedWidgetIds.indexOf("news") }}>
            {news.slice(0, 4).map(item => (
              <a className="glass-card news-card" href={item.link} target="_blank" rel="noreferrer" key={item.id}>
                {item.image && <img className="news-image" src={item.image} alt="" loading="lazy" onError={event => { event.currentTarget.style.display = 'none'; }} />}
                <span className="news-source">{item.source}</span>
                <strong>{item.title}</strong>
                <small>{item.date && !Number.isNaN(Date.parse(item.date)) ? new Date(item.date).toLocaleDateString('fa-IR') : 'آخرین خبر'}</small>
              </a>
            ))}
          </div>
        ) : null}

        {lastNewsUpdate && <div className="data-footnote">آخرین بررسی خبرها: {lastNewsUpdate.toLocaleTimeString('fa-IR')} · بررسی خودکار هر یک ساعت</div>}

        <div className="section-heading games-heading widget-sortable" {...widgetDragProps("games")} style={{ order: orderedWidgetIds.indexOf("games") }}>
          <div>
            <span className="section-kicker">DISCOVER</span>
            <h2><Gamepad2 size={22} /> دنیای بازی</h2>
          </div>
        </div>

        <div className="games-grid widget-sortable" {...widgetDragProps("games")} style={{ order: orderedWidgetIds.indexOf("games") }}>
          <a className="glass-card game-card" href="https://www.varzesh3.com/" target="_blank" rel="noreferrer">
            <span className="game-icon"><Trophy size={24} /></span>
            <span><strong>ورزش۳</strong><small>اخبار و نتایج ورزشی ایران</small></span>
            <ExternalLink size={15} />
          </a>
          <a className="glass-card game-card" href="https://www.zoomg.ir/" target="_blank" rel="noreferrer">
            <span className="game-icon"><Gamepad2 size={24} /></span>
            <span><strong>زومجی</strong><small>اخبار، نقد و معرفی بازی</small></span>
            <ExternalLink size={15} />
          </a>
          <a className="glass-card game-card" href="https://gamefa.com/" target="_blank" rel="noreferrer">
            <span className="game-icon"><Trophy size={24} /></span>
            <span><strong>گیمفا</strong><small>اخبار و بررسی بازی‌ها</small></span>
            <ExternalLink size={15} />
          </a>
          <a className="glass-card game-card" href="https://vigiato.net/" target="_blank" rel="noreferrer">
            <span className="game-icon"><Sparkles size={24} /></span>
            <span><strong>ویجیاتو</strong><small>دنیای بازی و سرگرمی</small></span>
            <ExternalLink size={15} />
          </a>
          <a className="glass-card game-card" href="https://cafebazaar.ir/category-game" target="_blank" rel="noreferrer">
            <span className="game-icon"><Gamepad2 size={24} /></span>
            <span><strong>کافه‌بازار</strong><small>بازی‌های اندرویدی</small></span>
            <ExternalLink size={15} />
          </a>
          <a className="glass-card game-card" href="https://myket.ir/category/game" target="_blank" rel="noreferrer">
            <span className="game-icon"><Play size={24} /></span>
            <span><strong>مایکت</strong><small>دانلود بازی موبایل</small></span>
            <ExternalLink size={15} />
          </a>
        </div>

        <div className="footer-note widget-sortable" {...widgetDragProps("games")} style={{ order: orderedWidgetIds.indexOf("games") }}>
          <Cloud size={14} />
          اطلاعات مالی و ورزشی با اتصال اینترنت به‌روزرسانی می‌شوند.
        </div>
      </section>

      {menuOpen && (
        <>
          <div className="menu-overlay" onClick={() => setMenuOpen(false)} />
          <aside className="side-menu" dir="rtl">
            <div className="menu-header">
              <div>
                <span className="menu-eyebrow">SAFIZADE WORKSPACE</span>
                <h2>تنظیمات</h2>
              </div>
              <button className="close-button" onClick={() => setMenuOpen(false)} aria-label="بستن">
                <X size={21} />
              </button>
            </div>

            <details className="menu-section settings-group" open>
              <summary><Palette size={18} /> تم و ظاهر</summary>
              <div className="theme-options">
                {[
                  { id: 'dark', title: 'Dark', hint: 'تیره و ساده' },
                  { id: 'light', title: 'Light', hint: 'روشن و مینیمال' },
                  { id: 'glass', title: 'Simple Glass', hint: 'شیشه‌ای ساده' },
                  { id: 'frosted', title: 'Frosted Glass', hint: 'شیشه یخی و مات' },
                ].map(item => <button type="button" key={item.id} className={`theme-option ${themePreset === item.id ? 'active' : ''}`} onClick={() => setThemePreset(item.id)}>
                  <span className={`theme-swatch swatch-${item.id}`} />
                  <span><strong>{item.title}</strong><small>{item.hint}</small></span>
                  {themePreset === item.id && <span className="theme-check">✓</span>}
                </button>)}
              </div>
            </details>

            <details className="menu-section settings-group">
              <summary><span>Aa</span> فونت‌ها</summary>
              <label className="font-setting-label" htmlFor="font-choice">فونت نوشته‌های داشبورد</label>
              <select id="font-choice" className="font-select" value={selectedFont === 'minecraft' ? 'vazirmatn' : selectedFont} onChange={event => setSelectedFont(event.target.value)}>
                <option value="vazirmatn">وزیرمتن</option>
                <option value="estedad">استعداد</option>
                <option value="lalezar">لاله‌زار</option>
                <option value="naskh">نسخ</option>
                {customFont && <option value="custom">فونت دلخواه — {customFont.name}</option>}
              </select>
              <label className="upload-button font-upload">
                <Upload size={16} /> بارگذاری فونت دلخواه (TTF / OTF / WOFF / WOFF2)
                <input type="file" accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2" onChange={event => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const ext = file.name.split('.').pop()?.toLowerCase() || '';
                  if (!['ttf','otf','woff','woff2'].includes(ext)) { setMediaError('فرمت فونت پشتیبانی نمی‌شود.'); event.target.value = ''; return; }
                  if (file.size > 2 * 1024 * 1024) { setMediaError('حجم فونت باید کمتر از ۲ مگابایت باشد.'); event.target.value = ''; return; }
                  const reader = new FileReader();
                  reader.onload = () => { setCustomFont({ name: file.name.replace(/\.[^.]+$/, ''), data: String(reader.result), format: ext }); setSelectedFont('custom'); };
                  reader.onerror = () => setMediaError('خواندن فایل فونت ناموفق بود.');
                  reader.readAsDataURL(file);
                  event.target.value = '';
                }} />
              </label>
              {customFont && <button className="remove-wallpaper" onClick={() => { setCustomFont(null); if (selectedFont === 'custom') setSelectedFont('vazirmatn'); }}>حذف فونت دلخواه · {customFont.name}</button>}
              <p className="wallpaper-help">فونت انتخاب‌شده ذخیره می‌شود.</p>
            </details>

            <details className="menu-section settings-group">
              <summary><Clock3 size={18} /> ساعت</summary>
              <label className="font-setting-label">اندازه ساعت: {clockSize}px</label>
              <input className="range-setting" type="range" min="90" max="260" value={clockSize} onChange={event => setClockSize(Number(event.target.value))} />
              <label className="setting-row"><span><strong>سایه ساعت</strong><small>نمایش سایه ملایم</small></span><input type="checkbox" checked={clockShadow} onChange={event => setClockShadow(event.target.checked)} /></label>
            </details>

            <details className="menu-section settings-group">
              <summary><Search size={18} /> جست‌وجو</summary>
              <label className="font-setting-label">موتور جست‌وجو</label>
              <select className="font-select" value={searchEngine} onChange={event => setSearchEngine(event.target.value)}><option value="google">Google</option><option value="bing">Bing</option><option value="duckduckgo">DuckDuckGo</option></select>
            </details>

            <details className="menu-section settings-group">
              <summary><TrendingUp size={18} /> اخبار</summary>
              <label className="font-setting-label">چیدمان خبرها</label>
              <select className="font-select" value={newsLayout} onChange={event => setNewsLayout(event.target.value)}><option value="grid">کارت تصویری</option><option value="compact">فهرست فشرده</option></select>
            </details>

            <details className="menu-section settings-group">
              <summary><Settings2 size={18} /> مدیریت بخش‌ها</summary>
              <p className="wallpaper-help">بخش‌هایی را که لازم نداری مخفی کن. برای جابه‌جایی، کارت‌ها را با ماوس بکش.</p>
              {['finance','sports','news','games'].map((id) => <label className="setting-row" key={id}><span><strong>{{finance:'بازار مالی',sports:'فوتبال و ورزش',news:'اخبار',games:'بازی‌ها'}[id]}</strong></span><input type="checkbox" checked={!hiddenWidgets.includes(id)} onChange={() => toggleWidget(id)} /></label>)}
            </details>

            <details className="menu-section settings-group">
              <summary><ImageIcon size={18} /> پس‌زمینه‌ها</summary>
              <div className="wallpaper-preview">
                {mediaUrl ? (mediaType === 'video' ? <video src={mediaUrl} muted loop autoPlay playsInline /> : <img src={mediaUrl} alt="پس‌زمینه انتخاب‌شده" />)
                  : presetWallpaper ? <img src={wallpaperPresets.find(item => item.id === presetWallpaper)?.url} alt="پیش‌نمایش والپیپر" />
                  : <div className="wallpaper-placeholder"><ImageIcon size={29} /><span>یک والپیپر انتخاب کن</span></div>}
              </div>
              <div className="wallpaper-presets">
                {wallpaperPresets.map(item => <button type="button" key={item.id} className={`wallpaper-choice ${presetWallpaper === item.id ? 'active' : ''}`} onClick={() => { setPresetWallpaper(item.id); if (mediaUrl) removeMedia(); }}>
                  <img src={item.url} alt="" loading="lazy" /><span>{item.name}</span>
                </button>)}
              </div>
              <button type="button" className="upload-button" onClick={() => document.getElementById('custom-wallpaper-upload')?.click()}><Upload size={17} /> انتخاب عکس یا ویدئوی دلخواه</button>
              <input id="custom-wallpaper-upload" className="hidden-file-input" type="file" accept="image/*,video/*" onChange={event => { setPresetWallpaper(''); handleMediaChange(event); }} />
              <p className="wallpaper-help">برای پس‌زمینه شخصی می‌توانی عکس یا ویدئوی خودت را بارگذاری کنی.</p>
              {(mediaUrl || presetWallpaper) && <button className="remove-wallpaper" onClick={() => { setPresetWallpaper(''); if (mediaUrl) removeMedia(); }}>حذف پس‌زمینه</button>}
              {mediaError && <p className="wallpaper-error">{mediaError}</p>}
            </details>

            <details className="menu-section settings-group">
              <summary><Clock3 size={18} /> تاریخ و منطقه زمانی</summary>
              <div className="setting-info"><strong>منطقه زمانی ایران</strong><small>Asia/Tehran · تاریخ هجری شمسی · اعداد ساعت انگلیسی</small></div>
            </details>

            <div className="menu-footer">
              <Settings2 size={15} />
              <span> SAFI </span>
            </div>
          </aside>
        </>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
