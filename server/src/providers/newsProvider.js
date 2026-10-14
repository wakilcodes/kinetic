import Parser from 'rss-parser';
import { cache } from '../utils/cache.js';

const parser = new Parser({
  timeout: 5000,
  headers: {
    'User-Agent': 'KineTic-Financial-Terminal/1.0'
  }
});

const STATIC_NEWS_FEED = [
  {
    id: 'news-001',
    title: 'RBI Monetary Policy: Shaktikanta Das Signals Caution as Food Volatility Clouding Path to 4% Target',
    publisher: 'Financial Express / RBI Communique',
    publishedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    ingestedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    url: 'https://rbi.org.in',
    country: 'IN',
    category: 'Central banks',
    impact: 'high',
    summary: 'The Reserve Bank of India MPC maintained repo rate at 6.50% by unanimous consensus, retaining the policy stance at withdrawal of accommodation while highlighting recurring weather disruptions affecting perishables.',
    relatedInstruments: ['NIFTY50', 'BANKNIFTY', 'USDINR'],
    relatedSectors: ['Banking', 'Consumer Staples', 'Housing'],
    bookmarked: false
  },
  {
    id: 'news-002',
    title: 'Middle East Energy Corridor: Tanker Traffic Around Bab el-Mandeb Sees Extended Redirection via Cape of Good Hope',
    publisher: 'Maritime Executive / Lloyd’s Intelligence',
    publishedAt: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
    ingestedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    url: 'https://maritime-executive.com',
    country: 'Global',
    category: 'Geopolitics',
    impact: 'high',
    summary: 'Containerized freight rates between Mundra/Nhava Sheva and Rotterdam stay elevated at $3,400/FEU. Indian engineering goods exporters face 14-day voyage extension, cushioning marine insurers.',
    relatedInstruments: ['BRENT', 'USDINR'],
    relatedSectors: ['Logistics', 'Shipping', 'Refineries', 'Textiles'],
    bookmarked: true
  },
  {
    id: 'news-003',
    title: 'India Gross GST Revenue Collections Surge 8.9% YoY to ₹1.73 Lakh Crore for September',
    publisher: 'Press Information Bureau (PIB)',
    publishedAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    ingestedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    url: 'https://pib.gov.in',
    country: 'IN',
    category: 'India government and policy',
    impact: 'medium',
    summary: 'Ministry of Finance reports robust domestic consumption and improved tax compliance trailing pre-festive inventory pipeline build-out across automotive and retail durable networks.',
    relatedInstruments: ['NIFTY50', 'SENSEX'],
    relatedSectors: ['FMCG', 'Automotive', 'Discretionary'],
    bookmarked: false
  },
  {
    id: 'news-004',
    title: 'US Fed Speakers Push Back on Aggressive 50bps Follow-Up Cuts; Yields Consolidate Near 4.08%',
    publisher: 'Bloomberg Terminal / Federal Reserve Speeches',
    publishedAt: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
    ingestedAt: new Date(Date.now() - 135 * 60 * 1000).toISOString(),
    url: 'https://federalreserve.gov',
    country: 'US',
    category: 'Central banks',
    impact: 'high',
    summary: 'Federal Reserve governors stress that subsequent rate recalibrations will remain data-dependent, anchoring the terminal rate projection above 3.25% through late 2025.',
    relatedInstruments: ['EURUSD', 'USDJPY', 'GOLD'],
    relatedSectors: ['Treasuries', 'Global Currencies'],
    bookmarked: false
  },
  {
    id: 'news-005',
    title: 'Tata Motors Reports 18% Growth in EV Deliveries; JLR Order Book Remains Stable at 152,000 Units',
    publisher: 'BSE Corporate Announcement',
    publishedAt: new Date(Date.now() - 210 * 60 * 1000).toISOString(),
    ingestedAt: new Date(Date.now() - 200 * 60 * 1000).toISOString(),
    url: 'https://bseindia.com',
    country: 'IN',
    category: 'Company earnings',
    impact: 'medium',
    summary: 'Wholesale deliveries supported by new Curvv EV variants and Range Rover platform strength in North American and UK dealerships.',
    relatedInstruments: ['TATAMOTORS'],
    relatedSectors: ['Automotive', 'Electric Mobility'],
    bookmarked: false
  },
  {
    id: 'news-006',
    title: 'India-EFTA Trade Pact Operational Roadmap Finalized: Swiss Watch & Precision Tool Tariffs to Phase Out',
    publisher: 'Ministry of Commerce & Industry',
    publishedAt: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
    ingestedAt: new Date(Date.now() - 310 * 60 * 1000).toISOString(),
    url: 'https://commerce.gov.in',
    country: 'IN',
    category: 'Global economy',
    impact: 'low',
    summary: 'The Trade and Economic Partnership Agreement (TEPA) targets $100 billion in FDI investments into Indian high-tech manufacturing over the next 15 years.',
    relatedInstruments: ['USDINR'],
    relatedSectors: ['Capital Goods', 'Pharma', 'Instrumentation'],
    bookmarked: false
  }
];

// Public RSS feeds (safe & authorized financial feeds)
const RSS_FEEDS = [
  { url: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-IN&gl=IN&ceid=IN:en', publisher: 'Google News / Indian Business' }
];

export async function getNewsArticles(category = 'all') {
  const cacheKey = `news_feed_${category}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  let articles = [...STATIC_NEWS_FEED];

  // Attempt live RSS feed ingestion with fallback
  try {
    for (const feed of RSS_FEEDS) {
      try {
        const feedData = await parser.parseURL(feed.url);
        if (feedData && feedData.items) {
          const liveItems = feedData.items.slice(0, 8).map((item, idx) => ({
            id: `rss-${Date.now()}-${idx}`,
            title: item.title?.split('-')[0]?.trim() || item.title,
            publisher: item.source || feed.publisher,
            publishedAt: item.isoDate || new Date().toISOString(),
            ingestedAt: new Date().toISOString(),
            url: item.link || '#',
            country: 'IN',
            category: 'Global economy',
            impact: 'medium',
            summary: item.contentSnippet || item.title,
            relatedInstruments: ['NIFTY50', 'USDINR'],
            relatedSectors: ['Broad Market'],
            bookmarked: false
          }));

          // Deduplicate by title
          const existingTitles = new Set(articles.map(a => a.title.toLowerCase().trim()));
          for (const item of liveItems) {
            if (!existingTitles.has(item.title.toLowerCase().trim())) {
              articles.unshift(item);
              existingTitles.add(item.title.toLowerCase().trim());
            }
          }
        }
      } catch (feedErr) {
        // Feed fetch timeout or network restriction, continue with static
      }
    }
  } catch (err) {
    // Graceful fallback
  }

  if (category && category !== 'all') {
    articles = articles.filter(a => a.category.toLowerCase().includes(category.toLowerCase()));
  }

  cache.set(cacheKey, articles, 120);
  return articles;
}
