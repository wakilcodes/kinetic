import Parser from 'rss-parser';
import { cache } from '../utils/cache.js';

const parser = new Parser({
  timeout: 6000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) KineTic-Financial-Terminal/1.0'
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent', { keepArray: true }],
      ['media:thumbnail', 'mediaThumbnail', { keepArray: true }],
      ['enclosure', 'enclosure']
    ]
  }
});

// Curated high-resolution financial editorial topic posters (Financial Press / Reuters style)
const TOPIC_POSTERS = {
  banking: 'https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?auto=format&fit=crop&w=800&q=80',
  centralbank: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80',
  oil: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
  geopolitics: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80',
  tech: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
  stocks: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
  forex: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&w=800&q=80',
  ipo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
  economy: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80',
  gold: 'https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=800&q=80'
};

export function getPosterForStory(title = '', category = '', summary = '') {
  const t = (title + ' ' + category + ' ' + summary).toLowerCase();
  if (t.includes('gold') || t.includes('silver') || t.includes('precious metal')) return TOPIC_POSTERS.gold;
  if (t.includes('rbi') || t.includes('fed') || t.includes('rate') || t.includes('central bank') || t.includes('inflation') || t.includes('monetary policy')) return TOPIC_POSTERS.centralbank;
  if (t.includes('crude') || t.includes('oil') || t.includes('energy') || t.includes('tanker') || t.includes('brent') || t.includes('refinery')) return TOPIC_POSTERS.oil;
  if (t.includes('leak') || t.includes('cyber') || t.includes('hack') || t.includes('tech') || t.includes('security') || t.includes('data')) return TOPIC_POSTERS.tech;
  if (t.includes('sensex') || t.includes('nifty') || t.includes('shares') || t.includes('stock') || t.includes('crash') || t.includes('equities') || t.includes('rally')) return TOPIC_POSTERS.stocks;
  if (t.includes('ipo') || t.includes('listing') || t.includes('edlw') || t.includes('ambani') || t.includes('jio') || t.includes('public issue')) return TOPIC_POSTERS.ipo;
  if (t.includes('rupee') || t.includes('dollar') || t.includes('forex') || t.includes('currency') || t.includes('usdinr')) return TOPIC_POSTERS.forex;
  if (t.includes('war') || t.includes('conflict') || t.includes('trade') || t.includes('sanction') || t.includes('middle east') || t.includes('shipping')) return TOPIC_POSTERS.geopolitics;
  if (t.includes('bank') || t.includes('sbi') || t.includes('hdfc') || t.includes('lending') || t.includes('credit')) return TOPIC_POSTERS.banking;
  return TOPIC_POSTERS.economy;
}

function detectSentiment(title = '', summary = '') {
  const text = (title + ' ' + summary).toLowerCase();
  const bullishWords = ['surge', 'gain', 'jump', 'rally', 'record', 'growth', 'soar', 'oversubscribed', 'climb', 'profit', 'rise', 'strong'];
  const bearishWords = ['crash', 'drop', 'fall', 'slip', 'leak', 'probe', 'slump', 'plunge', 'loss', 'inflation', 'caution', 'deficit', 'hack'];

  let score = 0;
  bullishWords.forEach(w => { if (text.includes(w)) score++; });
  bearishWords.forEach(w => { if (text.includes(w)) score--; });

  if (score > 0) return 'bullish';
  if (score < 0) return 'bearish';
  return 'neutral';
}

function detectCategory(title = '', currentCat = '') {
  const text = title.toLowerCase();
  if (text.includes('rbi') || text.includes('fed') || text.includes('rate') || text.includes('monetary') || text.includes('shaktikanta')) return 'Central banks';
  if (text.includes('crude') || text.includes('oil') || text.includes('gold') || text.includes('commodity')) return 'Commodities';
  if (text.includes('rupee') || text.includes('dollar') || text.includes('forex') || text.includes('currency')) return 'Forex';
  if (text.includes('war') || text.includes('sanction') || text.includes('redirection') || text.includes('middle east') || text.includes('tariff')) return 'Geopolitics';
  if (text.includes('gst') || text.includes('ministry') || text.includes('govt') || text.includes('policy') || text.includes('pib')) return 'India government and policy';
  if (text.includes('ipo') || text.includes('earnings') || text.includes('quarter') || text.includes('q2') || text.includes('tata motors') || text.includes('profit')) return 'Company earnings';
  if (text.includes('sensex') || text.includes('nifty') || text.includes('shares') || text.includes('stocks') || text.includes('market')) return 'Stock markets';
  return currentCat || 'Global economy';
}

function detectRelatedInstruments(title = '') {
  const text = title.toLowerCase();
  const instruments = [];
  if (text.includes('nifty') || text.includes('market') || text.includes('stock')) instruments.push('NIFTY 50');
  if (text.includes('sensex') || text.includes('bse')) instruments.push('SENSEX');
  if (text.includes('bank') || text.includes('sbi') || text.includes('hdfc') || text.includes('rbi')) instruments.push('BANK NIFTY');
  if (text.includes('rupee') || text.includes('usdinr') || text.includes('forex') || text.includes('dollar')) instruments.push('USD/INR');
  if (text.includes('oil') || text.includes('crude') || text.includes('energy') || text.includes('brent')) instruments.push('BRENT CRUDE');
  if (text.includes('gold') || text.includes('silver')) instruments.push('GOLD');
  if (instruments.length === 0) instruments.push('NIFTY 50');
  return instruments;
}

const STATIC_NEWS_FEED = [
  {
    id: 'news-001',
    title: 'State Bank of India Confirms Data Leak Investigation After 3,897 Customer Records Flagged on Dark Web',
    publisher: 'Google News / PTI',
    publishedAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://sbi.co.in',
    country: 'IN',
    category: 'Central banks',
    impact: 'high',
    sentiment: 'bearish',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
    summary: 'India’s largest public lender SBI initiated a comprehensive cybersecurity audit after digital intelligence monitors detected encrypted database dumps on illicit forums, assuring core customer banking balances remain secure.',
    relatedInstruments: ['SBIN', 'BANK NIFTY', 'NIFTY 50'],
    relatedSectors: ['Public Banking', 'Cybersecurity', 'Financial Technology'],
    bookmarked: false
  },
  {
    id: 'news-002',
    title: 'Eight Web Security Keys of eMudhra Firm Used by Govt and PSUs Leaked: Cert-In Issues Advisory',
    publisher: 'Google News / TechCircle',
    publishedAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://emudhra.com',
    country: 'IN',
    category: 'India government and policy',
    impact: 'high',
    sentiment: 'bearish',
    imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    summary: 'India’s cyber emergency response agency CERT-In asked digital signature provider eMudhra and public undertakings to immediately revoke vulnerable administrative access credentials following unauthorized network probes.',
    relatedInstruments: ['EMUDHRA', 'NIFTY IT'],
    relatedSectors: ['Digital Identity', 'Public Sector', 'IT Services'],
    bookmarked: false
  },
  {
    id: 'news-003',
    title: 'RBI MPC Minutes Signal Tight Stance as Food Volatility Clouds Path to Sustainable 4% Inflation Target',
    publisher: 'Financial Express / RBI Communique',
    publishedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://rbi.org.in',
    country: 'IN',
    category: 'Central banks',
    impact: 'high',
    sentiment: 'neutral',
    imageUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80',
    summary: 'Reserve Bank of India Governor Shaktikanta Das and MPC members emphasized that recurring supply chain disruptions in agricultural perishables warrant continued vigilance before commencing any interest rate easing cycle.',
    relatedInstruments: ['BANK NIFTY', 'USD/INR', 'NIFTY 50'],
    relatedSectors: ['Banking', 'Consumer Staples', 'Housing Finance'],
    bookmarked: true
  },
  {
    id: 'news-004',
    title: 'Ambani’s Jio Infocomm IPO Demand Explodes as Anchor Book Oversubscribed Within Hours of Opening',
    publisher: 'Google News / Reuters',
    publishedAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://reuters.com',
    country: 'IN',
    category: 'Company earnings',
    impact: 'high',
    sentiment: 'bullish',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    summary: 'Sovereign wealth funds and global institutional allocators rushed to bid for the landmark telecom listing, cementing Reliance Industries’ telecommunications and 5G enterprise infrastructure expansion plans.',
    relatedInstruments: ['RELIANCE', 'NIFTY 50', 'SENSEX'],
    relatedSectors: ['Telecommunications', 'Digital Services', 'Conglomerates'],
    bookmarked: false
  },
  {
    id: 'news-005',
    title: 'Middle East Energy Corridor: Tanker Traffic Around Bab el-Mandeb Sees Extended Redirection via Cape of Good Hope',
    publisher: 'Maritime Executive / Lloyd’s Intelligence',
    publishedAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://maritime-executive.com',
    country: 'Global',
    category: 'Geopolitics',
    impact: 'high',
    sentiment: 'bearish',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
    summary: 'Containerized freight rates between Mundra/Nhava Sheva and European hubs stay elevated near $3,400/FEU as shipping conglomerates reroute around Southern Africa, lengthening transit times by two weeks.',
    relatedInstruments: ['BRENT CRUDE', 'USD/INR'],
    relatedSectors: ['Shipping', 'Refineries', 'Textile Exporters', 'Insurance'],
    bookmarked: true
  },
  {
    id: 'news-006',
    title: 'India Gross GST Revenue Collections Surge 8.9% YoY to ₹1.73 Lakh Crore for September',
    publisher: 'Press Information Bureau (PIB)',
    publishedAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://pib.gov.in',
    country: 'IN',
    category: 'India government and policy',
    impact: 'medium',
    sentiment: 'bullish',
    imageUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80',
    summary: 'Ministry of Finance reports robust pre-festive manufacturing and retail durables dispatch, showing resilient household consumption and strict digital invoice audit trail compliance across all states.',
    relatedInstruments: ['NIFTY 50', 'SENSEX'],
    relatedSectors: ['Automotive', 'FMCG', 'Consumer Durables'],
    bookmarked: false
  },
  {
    id: 'news-007',
    title: 'US Federal Reserve Speakers Push Back on Aggressive 50bps Follow-Up Cuts; Treasury Yields Consolidate at 4.08%',
    publisher: 'Financial Wire / Federal Reserve Speeches',
    publishedAt: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://federalreserve.gov',
    country: 'US',
    category: 'Central banks',
    impact: 'high',
    sentiment: 'neutral',
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    summary: 'Federal Reserve governors stress that future interest rate recalibrations will remain strictly data-dependent, anchoring the terminal fed funds rate projection above 3.25% through late 2025.',
    relatedInstruments: ['EUR/USD', 'GOLD', 'USD/JPY'],
    relatedSectors: ['Global Sovereign Debt', 'Foreign Exchange', 'Gold'],
    bookmarked: false
  },
  {
    id: 'news-008',
    title: 'Tata Motors Reports 18% Surge in EV Deliveries; JLR Order Book Remains Solid at 152,000 Units',
    publisher: 'BSE Corporate Announcement',
    publishedAt: new Date(Date.now() - 210 * 60 * 1000).toISOString(),
    ingestedAt: new Date().toISOString(),
    url: 'https://bseindia.com',
    country: 'IN',
    category: 'Company earnings',
    impact: 'medium',
    sentiment: 'bullish',
    imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    summary: 'Automotive wholesale shipments were bolstered by strong retail traction in new Curvv EV models and Defender luxury SUV backorders in North American and European dealership networks.',
    relatedInstruments: ['TATAMOTORS', 'NIFTY AUTO'],
    relatedSectors: ['Automotive', 'Electric Mobility', 'Battery Tech'],
    bookmarked: false
  }
];

const RSS_FEEDS = [
  { url: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-IN&gl=IN&ceid=IN:en', defaultPublisher: 'Google News / India Business' },
  { url: 'https://www.livemint.com/rss/markets', defaultPublisher: 'Livemint Markets' }
];

let cachedArticles = [...STATIC_NEWS_FEED];
let lastPollTimestamp = 0;

/**
 * Extract image URL from raw RSS item
 */
function extractImageFromItem(item, title, category, summary) {
  // 1. Enclosure check
  if (item.enclosure && item.enclosure.url && item.enclosure.url.startsWith('http')) {
    return item.enclosure.url;
  }
  // 2. Media content check
  if (item.mediaContent && item.mediaContent.length > 0 && item.mediaContent[0].url) {
    return item.mediaContent[0].url;
  }
  // 3. Media thumbnail check
  if (item.mediaThumbnail && item.mediaThumbnail.length > 0 && item.mediaThumbnail[0].url) {
    return item.mediaThumbnail[0].url;
  }
  // 4. Regex inside content/description
  const content = item.content || item['content:encoded'] || item.description || '';
  const match = content.match(/<img[^>]+src=["'](https?:\/\/[^"'>]+)["']/i);
  if (match && match[1]) {
    return match[1];
  }
  // 5. Intelligent topic-matched editorial poster
  return getPosterForStory(title, category, summary);
}

/**
 * Fetch and merge live RSS feeds with deduplication
 */
export async function getNewsArticles(category = 'all', forceRefresh = false) {
  const cacheKey = `news_feed_${category}`;
  if (!forceRefresh && cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  // Poll live RSS feeds if 30s elapsed
  if (Date.now() - lastPollTimestamp > 30000 || forceRefresh) {
    lastPollTimestamp = Date.now();
    for (const feed of RSS_FEEDS) {
      try {
        const feedData = await parser.parseURL(feed.url);
        if (feedData && feedData.items) {
          const parsed = feedData.items.slice(0, 10).map((item, idx) => {
            const rawTitle = item.title || 'Market Update';
            // Clean title: "Headline - Source"
            let title = rawTitle;
            let publisher = item.source || feed.defaultPublisher;
            if (rawTitle.includes(' - ')) {
              const parts = rawTitle.split(' - ');
              publisher = parts.pop().trim();
              title = parts.join(' - ').trim();
            }

            const summary = item.contentSnippet?.replace(/\s+/g, ' ').trim() ||
              item.content?.replace(/<[^>]+>/g, '').slice(0, 200).trim() ||
              `Real-time financial intelligence reporting on ${title}. Ongoing market scrutiny continues across key benchmark indices.`;

            const cat = detectCategory(title, 'Stock markets');
            const poster = extractImageFromItem(item, title, cat, summary);

            return {
              id: item.guid || `rss-${Buffer.from(title).toString('base64').slice(0, 16)}`,
              title,
              publisher: publisher || feed.defaultPublisher,
              publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
              ingestedAt: new Date().toISOString(),
              url: item.link || '#',
              country: 'IN',
              category: cat,
              impact: title.toLowerCase().includes('leak') || title.toLowerCase().includes('rbi') || title.toLowerCase().includes('crash') ? 'high' : 'medium',
              sentiment: detectSentiment(title, summary),
              imageUrl: poster,
              summary,
              relatedInstruments: detectRelatedInstruments(title),
              relatedSectors: ['Financial Markets', 'Equities'],
              bookmarked: false
            };
          });

          // Merge into cachedArticles with deduplication
          const existingTitles = new Set(cachedArticles.map(a => a.title.toLowerCase().trim()));
          for (const item of parsed) {
            if (!existingTitles.has(item.title.toLowerCase().trim())) {
              cachedArticles.unshift(item);
              existingTitles.add(item.title.toLowerCase().trim());
            }
          }
        }
      } catch (feedErr) {
        // Continue with static and cached
      }
    }
  }

  let result = [...cachedArticles];
  if (category && category.toLowerCase() !== 'all') {
    result = result.filter(a =>
      a.category.toLowerCase().includes(category.toLowerCase()) ||
      a.title.toLowerCase().includes(category.toLowerCase())
    );
  }

  cache.set(cacheKey, result, 45);
  return result;
}

/**
 * Background news poller that detects brand-new articles and triggers real-time WebSocket push
 */
export function startNewsPoller(onNewArticle) {
  setInterval(async () => {
    try {
      const knownCount = cachedArticles.length;
      const latest = await getNewsArticles('all', true);
      if (latest.length > knownCount && onNewArticle) {
        // Find newly ingested items
        const newItems = latest.slice(0, latest.length - knownCount);
        newItems.forEach(item => {
          onNewArticle(item);
        });
      }
    } catch (e) {
      // background error handled
    }
  }, 25000);
}
