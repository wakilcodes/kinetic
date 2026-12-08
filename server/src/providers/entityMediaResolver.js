// Authentic Corporate, Leader, and Institutional Media Resolver
// Zero AI-generated images; strictly uses authentic publisher photos,
// Wikimedia Commons / Wikipedia verified imagery, and official corporate websites/logos.

import { cache } from '../utils/cache.js';

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) KineTic-Terminal/1.0';

// Ordered priority matcher: Political Leaders -> Central Banks -> Companies -> Sectors/Institutions
const ENTITY_RULES = [
  // Political Leaders & Policymakers (authentic official portraits prioritized)
  { keywords: ['modi', 'pm modi', 'prime minister modi'], wiki: 'Narendra_Modi', credit: 'Wikimedia Commons / PMO India', type: 'photo' },
  { keywords: ['sitharaman', 'nirmala', 'finance minister'], wiki: 'Nirmala_Sitharaman', credit: 'Wikimedia Commons / Official', type: 'photo' },
  { keywords: ['shaktikanta das', 'rbi governor'], wiki: 'Shaktikanta_Das', credit: 'Wikimedia Commons / RBI', type: 'photo' },
  { keywords: ['sanjay malhotra'], wiki: 'Reserve_Bank_of_India', credit: 'Reserve Bank of India', type: 'logo' },
  { keywords: ['trump', 'donald trump'], wiki: 'Donald_Trump', credit: 'Official White House Portrait', type: 'photo' },
  { keywords: ['biden', 'joe biden'], wiki: 'Joe_Biden', credit: 'Official White House Portrait', type: 'photo' },
  { keywords: ['jerome powell', 'powell', 'fed chair'], wiki: 'Jerome_Powell', credit: 'Federal Reserve / Wikimedia', type: 'photo' },
  { keywords: ['christine lagarde', 'lagarde'], wiki: 'Christine_Lagarde', credit: 'ECB / Wikimedia', type: 'photo' },
  { keywords: ['xi jinping', 'president xi'], wiki: 'Xi_Jinping', credit: 'Wikimedia Commons', type: 'photo' },
  { keywords: ['putin', 'kremlin'], wiki: 'Vladimir_Putin', credit: 'Wikimedia Commons', type: 'photo' },
  { keywords: ['macron', 'french'], wiki: 'Emmanuel_Macron', credit: 'Wikimedia Commons', type: 'photo' },
  { keywords: ['keir starmer', 'starmer'], wiki: 'Keir_Starmer', credit: 'UK Government / Wikimedia', type: 'photo' },
  { keywords: ['friedrich merz', 'merz'], wiki: 'Friedrich_Merz', credit: 'Wikimedia Commons', type: 'photo' },

  // Major Indian Corporates & Industrial Groups
  { keywords: ['tata steel', 'tatasteel'], wiki: 'Tata_Steel', domain: 'tatasteel.com', credit: 'Tata Steel Facility / Official', type: 'photo' },
  { keywords: ['tata motors', 'tatamotors', 'jlr', 'jaguar land rover'], wiki: 'Tata_Motors', domain: 'tatamotors.com', credit: 'Tata Motors Official', type: 'photo' },
  { keywords: ['tcs', 'tata consultancy'], wiki: 'Tata_Consultancy_Services', domain: 'tcs.com', credit: 'TCS Official', type: 'logo' },
  { keywords: ['tata power'], wiki: 'Tata_Power', domain: 'tatapower.com', credit: 'Tata Power Official', type: 'logo' },
  { keywords: ['reliance', 'jio', 'ambani'], wiki: 'Reliance_Industries', domain: 'ril.com', credit: 'Reliance Industries Official', type: 'logo' },
  { keywords: ['state bank of india', 'sbi ', 'sbin'], wiki: 'State_Bank_of_India', domain: 'sbi.co.in', credit: 'SBI Corporate Centre', type: 'photo' },
  { keywords: ['hdfc bank', 'hdfcbank', 'hdfc'], wiki: 'HDFC_Bank', domain: 'hdfcbank.com', credit: 'HDFC Bank Official', type: 'photo' },
  { keywords: ['icici bank', 'icicibank', 'icici'], wiki: 'ICICI_Bank', domain: 'icicibank.com', credit: 'ICICI Bank Official', type: 'photo' },
  { keywords: ['infosys', 'infy'], wiki: 'Infosys', domain: 'infosys.com', credit: 'Infosys Campus', type: 'photo' },
  { keywords: ['wipro'], wiki: 'Wipro', domain: 'wipro.com', credit: 'Wipro Official', type: 'logo' },
  { keywords: ['adani'], wiki: 'Adani_Group', domain: 'adani.com', credit: 'Adani Group Official', type: 'logo' },
  { keywords: ['airtel', 'bharti airtel'], wiki: 'Bharti_Airtel', domain: 'airtel.in', credit: 'Bharti Airtel Official', type: 'logo' },
  { keywords: ['emudhra'], domain: 'emudhra.com', credit: 'eMudhra Official', type: 'logo' },
  { keywords: ['maruti suzuki', 'maruti'], wiki: 'Maruti_Suzuki', domain: 'marutisuzuki.com', credit: 'Maruti Suzuki Official', type: 'logo' },
  { keywords: ['mahindra'], wiki: 'Mahindra_%26_Mahindra', domain: 'mahindra.com', credit: 'Mahindra Official', type: 'logo' },
  { keywords: ['larsen & toubro', 'l&t'], wiki: 'Larsen_%26_Toubro', domain: 'larsentoubro.com', credit: 'L&T Official', type: 'logo' },
  { keywords: ['ongc'], wiki: 'Oil_and_Natural_Gas_Corporation', domain: 'ongcindia.com', credit: 'ONGC Official', type: 'logo' },
  { keywords: ['ntpc'], wiki: 'NTPC_Limited', domain: 'ntpc.co.in', credit: 'NTPC Official', type: 'logo' },
  { keywords: ['coal india'], wiki: 'Coal_India', domain: 'coalindia.in', credit: 'Coal India Official', type: 'logo' },
  { keywords: ['jsw steel', 'jsw'], wiki: 'JSW_Steel', domain: 'jsw.in', credit: 'JSW Steel Official', type: 'logo' },
  { keywords: ['bajaj'], wiki: 'Bajaj_Auto', domain: 'bajajauto.com', credit: 'Bajaj Official', type: 'logo' },
  { keywords: ['sun pharma'], wiki: 'Sun_Pharmaceutical', domain: 'sunpharma.com', credit: 'Sun Pharma Official', type: 'logo' },
  { keywords: ['zomato'], wiki: 'Zomato', domain: 'zomato.com', credit: 'Zomato Official', type: 'logo' },
  { keywords: ['paytm'], wiki: 'Paytm', domain: 'paytm.com', credit: 'Paytm Official', type: 'logo' },
  { keywords: ['itc '], wiki: 'ITC_Limited', domain: 'itcportal.com', credit: 'ITC Official', type: 'logo' },

  // Global Corporates
  { keywords: ['nvidia'], wiki: 'Nvidia', domain: 'nvidia.com', credit: 'NVIDIA Headquarters', type: 'photo' },
  { keywords: ['tesla'], wiki: 'Tesla,_Inc.', domain: 'tesla.com', credit: 'Tesla Official', type: 'logo' },
  { keywords: ['spacex'], wiki: 'SpaceX', domain: 'spacex.com', credit: 'SpaceX Starbase', type: 'photo' },
  { keywords: ['apple ', 'iphone'], wiki: 'Apple_Inc.', domain: 'apple.com', credit: 'Apple Park Official', type: 'photo' },
  { keywords: ['microsoft'], wiki: 'Microsoft', domain: 'microsoft.com', credit: 'Microsoft Official', type: 'logo' },
  { keywords: ['alphabet', 'google'], wiki: 'Google', domain: 'google.com', credit: 'Google Official', type: 'logo' },
  { keywords: ['amazon'], wiki: 'Amazon_(company)', domain: 'amazon.com', credit: 'Amazon Official', type: 'logo' },
  { keywords: ['meta ', 'facebook'], wiki: 'Meta_Platforms', domain: 'meta.com', credit: 'Meta Platforms', type: 'logo' },
  { keywords: ['ubs'], wiki: 'UBS', domain: 'ubs.com', credit: 'UBS Global Banking', type: 'logo' },
  { keywords: ['jpmorgan', 'jp morgan'], wiki: 'JPMorgan_Chase', domain: 'jpmorganchase.com', credit: 'JPMorgan Chase', type: 'photo' },
  { keywords: ['goldman sachs'], wiki: 'Goldman_Sachs', domain: 'goldmansachs.com', credit: 'Goldman Sachs', type: 'photo' },
  { keywords: ['united airlines', 'scott kirby'], wiki: 'United_Airlines', domain: 'united.com', credit: 'United Airlines', type: 'photo' },
  { keywords: ['boeing'], wiki: 'Boeing', domain: 'boeing.com', credit: 'Boeing Official', type: 'photo' },

  // Central Banks, Regulators & Exchanges
  { keywords: ['reserve bank of india', 'rbi', 'mpc'], wiki: 'Reserve_Bank_of_India', domain: 'rbi.org.in', credit: 'Reserve Bank of India', type: 'logo' },
  { keywords: ['federal reserve', 'fomc', 'treasury yield'], wiki: 'Federal_Reserve', domain: 'federalreserve.gov', credit: 'US Federal Reserve', type: 'logo' },
  { keywords: ['ecb', 'european central bank'], wiki: 'European_Central_Bank', domain: 'ecb.europa.eu', credit: 'European Central Bank', type: 'logo' },
  { keywords: ['bank of england', 'boe'], wiki: 'Bank_of_England', domain: 'bankofengland.co.uk', credit: 'Bank of England', type: 'photo' },
  { keywords: ['sebi'], wiki: 'Securities_and_Exchange_Board_of_India', domain: 'sebi.gov.in', credit: 'SEBI India', type: 'logo' },
  { keywords: ['bse', 'sensex'], wiki: 'Bombay_Stock_Exchange', domain: 'bseindia.com', credit: 'Bombay Stock Exchange', type: 'logo' },
  { keywords: ['nse', 'nifty'], wiki: 'National_Stock_Exchange_of_India', domain: 'nseindia.com', credit: 'NSE India', type: 'logo' },
  { keywords: ['gst', 'ministry of finance', 'pib', 'fiscal', 'budget'], wiki: 'Ministry_of_Finance_(India)', domain: 'finmin.nic.in', credit: 'Ministry of Finance India', type: 'photo' },

  // Commodities, Maritime, Geopolitics
  { keywords: ['gold', 'bullion'], wiki: 'Gold_bar', credit: 'Bullion Reserve / Wikimedia', type: 'photo' },
  { keywords: ['silver'], wiki: 'Silver', credit: 'Silver Bullion / Wikimedia', type: 'photo' },
  { keywords: ['opec', 'crude', 'oil', 'brent', 'tanker', 'hormuz', 'bab el-mandeb', 'refinery'], wiki: 'Strait_of_Hormuz', credit: 'Maritime Oil Corridor / Wikimedia', type: 'photo' },
  { keywords: ['rupee', 'usdinr', 'indian rupee'], wiki: 'Indian_rupee', credit: 'Indian Rupee Currency', type: 'photo' }
];

// Clean editorial fallbacks mapped by category (never a generic candlestick chart!)
const CLEAN_SECTOR_WIKI = {
  'Central banks': 'Federal_Reserve_Building',
  'India government and policy': 'Sansad_Bhavan',
  'Geopolitics': 'United_Nations_headquarters',
  'Company earnings': 'Bombay_Stock_Exchange',
  'Commodities': 'Port_of_Rotterdam',
  'Forex': 'Foreign_exchange_market',
  'Stock markets': 'National_Stock_Exchange_of_India',
  'Global economy': 'International_Monetary_Fund'
};

/**
 * Fetch authentic image from Wikipedia REST API (cached 24h)
 */
async function fetchWikiImage(wikiTitle) {
  if (!wikiTitle) return null;
  const cacheKey = `wiki_img_${wikiTitle}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  try {
    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`,
      { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(3500) }
    );
    if (summaryRes.ok) {
      const data = await summaryRes.json();
      const src = data.thumbnail?.source || data.originalimage?.source;
      if (src) {
        cache.set(cacheKey, src, 86400);
        return src;
      }
    }

    // Fallback to media-list for organizations/facilities without lead thumbnail
    const mediaRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(wikiTitle)}`,
      { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(3500) }
    );
    if (mediaRes.ok) {
      const mediaData = await mediaRes.json();
      const candidate = mediaData.items?.find(
        i => i.type === 'image' && i.srcset?.[0]?.src && !i.title?.toLowerCase().includes('commons-logo')
      );
      if (candidate) {
        const raw = candidate.srcset[candidate.srcset.length - 1]?.src || candidate.srcset[0]?.src;
        const url = raw.startsWith('//') ? `https:${raw}` : raw;
        cache.set(cacheKey, url, 86400);
        return url;
      }
    }
  } catch {
    // Graceful skip
  }

  cache.set(cacheKey, null, 3600);
  return null;
}

/**
 * Extract og:image / twitter:image from publisher HTML page
 */
async function fetchArticleOgImage(articleUrl) {
  if (!articleUrl || !articleUrl.startsWith('http')) return null;
  // Skip encrypted Google News wrapper links since Google returns JS/bot interstitials
  if (articleUrl.includes('news.google.com')) return null;

  const cacheKey = `og_img_${articleUrl}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  try {
    const res = await fetch(articleUrl, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(3500)
    });
    if (!res.ok) {
      cache.set(cacheKey, null, 1800);
      return null;
    }

    const html = (await res.text()).slice(0, 60000);
    const ogMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i);

    if (ogMatch && ogMatch[1]) {
      const imgUrl = ogMatch[1].trim();
      if (isValidNewsImageUrl(imgUrl)) {
        cache.set(cacheKey, imgUrl, 3600);
        return imgUrl;
      }
    }
  } catch {
    // timeout or blocked
  }

  cache.set(cacheKey, null, 1800);
  return null;
}

/**
 * Filter out broken pixels, generic placeholders, or known repetitive candlestick stock photos
 */
export function isValidNewsImageUrl(url = '') {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) return false;
  const lower = url.toLowerCase();
  const blockedPatterns = [
    '1x1',
    'pixel',
    'spacer',
    'photo-1611974789855-9c2a0a7236a3', // generic candlestick chart
    'default-image',
    'no-image',
    'placeholder'
  ];
  return !blockedPatterns.some(pat => lower.includes(pat));
}

/**
 * Match article text against companies, political leaders, and institutions
 */
export function matchEntityRule(title = '', summary = '') {
  const haystack = ` ${title} ${summary} `.toLowerCase();
  for (const rule of ENTITY_RULES) {
    if (rule.keywords.some(kw => haystack.includes(kw))) {
      return rule;
    }
  }
  return null;
}

/**
 * Extract raw RSS media URL properly (supporting rss-parser .$ attribute maps)
 */
export function extractRawRssImage(item) {
  const candidates = [];

  if (item.enclosure?.url) candidates.push(item.enclosure.url);
  if (item.mediaContent && Array.isArray(item.mediaContent)) {
    for (const mc of item.mediaContent) {
      if (mc?.$?.url) candidates.push(mc.$.url);
      if (mc?.url) candidates.push(mc.url);
    }
  }
  if (item.mediaThumbnail && Array.isArray(item.mediaThumbnail)) {
    for (const mt of item.mediaThumbnail) {
      if (mt?.$?.url) candidates.push(mt.$.url);
      if (mt?.url) candidates.push(mt.url);
    }
  }

  const content = item['content:encoded'] || item.content || item.description || '';
  const imgMatch = content.match(/<img[^>]+src=["'](https?:\/\/[^"'>]+)["']/i);
  if (imgMatch && imgMatch[1]) {
    candidates.push(imgMatch[1]);
  }

  return candidates.find(isValidNewsImageUrl) || null;
}

/**
 * Full image resolution pipeline for any news item:
 * 1. Direct RSS media image (editorial photograph from publisher)
 * 2. Entity match (company photo/logo or political leader portrait via Wikipedia/official website)
 * 3. Publisher page og:image scrape (for non-Google links)
 * 4. Official corporate logo via company domain
 * 5. Category institutional landmark via Wikimedia Commons
 */
export async function resolveAuthenticNewsImage({ item = null, title = '', summary = '', category = '', articleUrl = '', publisher = '' }) {
  // 1. Direct RSS editorial image
  if (item) {
    const rssImg = extractRawRssImage(item);
    if (rssImg) {
      return {
        imageUrl: rssImg,
        imageType: 'photo',
        imageCredit: publisher || 'News Wire'
      };
    }
  }

  // 2. Check entity match (specific company, leader, central bank)
  const entity = matchEntityRule(title, summary);
  if (entity) {
    if (entity.wiki) {
      const wikiImg = await fetchWikiImage(entity.wiki);
      if (wikiImg) {
        const isSvgLogo = wikiImg.toLowerCase().includes('.svg') || entity.type === 'logo';
        return {
          imageUrl: wikiImg,
          imageType: isSvgLogo ? 'logo' : 'photo',
          imageCredit: entity.credit
        };
      }
    }
    if (entity.domain) {
      return {
        imageUrl: `https://www.google.com/s2/favicons?domain=${entity.domain}&sz=256`,
        imageType: 'logo',
        imageCredit: `${entity.credit} Logo`
      };
    }
  }

  // 3. Try publisher og:image if direct publisher URL
  const ogImg = await fetchArticleOgImage(articleUrl);
  if (ogImg) {
    return {
      imageUrl: ogImg,
      imageType: 'photo',
      imageCredit: publisher || 'Official Publisher'
    };
  }

  // 4. Institutional category landmark via Wikimedia Commons
  const wikiSector = CLEAN_SECTOR_WIKI[category] || 'Bombay_Stock_Exchange';
  const sectorImg = await fetchWikiImage(wikiSector);
  if (sectorImg) {
    return {
      imageUrl: sectorImg,
      imageType: sectorImg.toLowerCase().includes('.svg') ? 'logo' : 'photo',
      imageCredit: 'Wikimedia Commons / Institutional Archive'
    };
  }

  // 5. Final clean non-empty fallback (publisher logo if URL domain exists)
  try {
    if (articleUrl && articleUrl.startsWith('http') && !articleUrl.includes('news.google.com')) {
      const domain = new URL(articleUrl).hostname;
      return {
        imageUrl: `https://www.google.com/s2/favicons?domain=${domain}&sz=256`,
        imageType: 'logo',
        imageCredit: domain
      };
    }
  } catch {
    // ignore URL parse error
  }

  return {
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/BSE_logo.svg/330px-BSE_logo.svg.png',
    imageType: 'logo',
    imageCredit: 'Market Archive'
  };
}
