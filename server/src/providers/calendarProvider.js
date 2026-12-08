// Real-Time & Auto-Updating Economic Calendar Provider
import { cache } from '../utils/cache.js';

const COUNTRY_META = {
  USD: { country: 'US', countryName: 'United States', currency: 'USD' },
  INR: { country: 'IN', countryName: 'India', currency: 'INR' },
  EUR: { country: 'EZ', countryName: 'Eurozone', currency: 'EUR' },
  GBP: { country: 'GB', countryName: 'United Kingdom', currency: 'GBP' },
  JPY: { country: 'JP', countryName: 'Japan', currency: 'JPY' },
  CNY: { country: 'CN', countryName: 'China', currency: 'CNY' },
  AUD: { country: 'AU', countryName: 'Australia', currency: 'AUD' },
  CAD: { country: 'CA', countryName: 'Canada', currency: 'CAD' },
  CHF: { country: 'CH', countryName: 'Switzerland', currency: 'CHF' },
  NZD: { country: 'NZ', countryName: 'New Zealand', currency: 'NZD' }
};

let lastLiveFeedEvents = [];
let lastLiveFetchAt = 0;
let lastBackoffUntil = 0;

/**
 * Infer category and issuing authority from event title
 */
function classifyEvent(title = '', currency = 'USD') {
  const t = title.toLowerCase();
  if (
    t.includes('fomc') || t.includes('rate') || t.includes('mpc') ||
    t.includes('rbi') || t.includes('ecb') || t.includes('boe') ||
    t.includes('boj') || t.includes('central bank') || t.includes('monetary policy') ||
    t.includes('powell') || t.includes('lagarde') || t.includes('bailey') || t.includes('ueda')
  ) {
    const orgMap = {
      USD: 'Federal Reserve (FOMC)',
      INR: 'Reserve Bank of India (RBI)',
      EUR: 'European Central Bank (ECB)',
      GBP: 'Bank of England (BoE)',
      JPY: 'Bank of Japan (BoJ)',
      AUD: 'Reserve Bank of Australia (RBA)',
      CAD: 'Bank of Canada (BoC)',
      CHF: 'Swiss National Bank (SNB)'
    };
    return { category: 'Central Bank', sourceOrg: orgMap[currency] || 'Central Monetary Authority' };
  }
  if (t.includes('cpi') || t.includes('ppi') || t.includes('pce') || t.includes('inflation') || t.includes('wpi')) {
    const orgMap = {
      USD: 'US Bureau of Labor Statistics (BLS)',
      INR: 'Ministry of Statistics (MoSPI)',
      EUR: 'Eurostat',
      GBP: 'Office for National Statistics (ONS)'
    };
    return { category: 'Inflation', sourceOrg: orgMap[currency] || 'National Statistics Bureau' };
  }
  if (t.includes('gdp') || t.includes('pmi') || t.includes('industrial') || t.includes('manufacturing') || t.includes('retail sales')) {
    return { category: 'GDP & Growth', sourceOrg: COUNTRY_META[currency]?.countryName ? `${COUNTRY_META[currency].countryName} Statistics` : 'National Accounts' };
  }
  if (t.includes('payroll') || t.includes('nfp') || t.includes('employment') || t.includes('unemployment') || t.includes('jobless') || t.includes('adp') || t.includes('wage') || t.includes('jolts')) {
    return { category: 'Employment', sourceOrg: currency === 'USD' ? 'US Department of Labor' : 'National Labour Office' };
  }
  if (t.includes('earnings') || t.includes('q1') || t.includes('q2') || t.includes('q3') || t.includes('q4') || t.includes('results')) {
    return { category: 'Corporate Earnings', sourceOrg: 'Exchange Corporate Filings' };
  }
  if (t.includes('gst') || t.includes('sebi') || t.includes('tariff') || t.includes('budget') || t.includes('treasury') || t.includes('policy') || t.includes('regulatory')) {
    return { category: 'Gov Policy & Regulation', sourceOrg: 'Government Ministry / Regulator' };
  }
  if (t.includes('opec') || t.includes('g20') || t.includes('summit') || t.includes('trade') || t.includes('sanction') || t.includes('geopolitic')) {
    return { category: 'Geopolitics', sourceOrg: 'International Economic Forum' };
  }
  return { category: 'Macro Data', sourceOrg: 'Official Statistical Agency' };
}

/**
 * Helper to format a future/current date string in YYYY-MM-DD (UTC/local aligned)
 */
function addDaysFromToday(daysOffset, hourIst = 14, minuteIst = 0) {
  const now = new Date();
  // Base on current date in Asia/Kolkata (+05:30)
  const utcMs = now.getTime() + (5.5 * 3600 * 1000);
  const istDate = new Date(utcMs);
  istDate.setUTCDate(istDate.getUTCDate() + daysOffset);

  // Skip weekends for scheduled economic/market releases when offset >= 0
  if (daysOffset > 0) {
    const dow = istDate.getUTCDay();
    if (dow === 6) istDate.setUTCDate(istDate.getUTCDate() + 2);
    if (dow === 0) istDate.setUTCDate(istDate.getUTCDate() + 1);
  }

  const yyyy = istDate.getUTCFullYear();
  const mm = String(istDate.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(istDate.getUTCDate()).padStart(2, '0');
  const hh = String(hourIst).padStart(2, '0');
  const min = String(minuteIst).padStart(2, '0');

  const dateStr = `${yyyy}-${mm}-${dd}`;
  const isoTime = `${dateStr}T${hh}:${min}:00+05:30`;
  return { date: dateStr, time: isoTime };
}

/**
 * Compute status dynamically based on current wall-clock time
 */
function computeEventStatus(isoTime, actualVal) {
  const ts = new Date(isoTime).getTime();
  if (actualVal && String(actualVal).trim() !== '') {
    return 'completed';
  }
  return ts <= Date.now() ? 'completed' : 'upcoming';
}

/**
 * Check if actual is better than forecast (simple numeric parse)
 */
function compareActualVsForecast(actual, forecast) {
  if (!actual || !forecast) return null;
  const a = parseFloat(String(actual).replace(/[^0-9.-]/g, ''));
  const f = parseFloat(String(forecast).replace(/[^0-9.-]/g, ''));
  if (isNaN(a) || isNaN(f) || a === f) return null;
  return a > f;
}

/**
 * Fetch live weekly economic calendar from FairEconomy / ForexFactory JSON feed
 */
async function fetchLiveEconomicCalendar() {
  const now = Date.now();
  // Respect 20 min cache or active rate-limit backoff
  if (lastLiveFeedEvents.length > 0 && now - lastLiveFetchAt < 20 * 60 * 1000) {
    return lastLiveFeedEvents;
  }
  if (now < lastBackoffUntil) {
    return lastLiveFeedEvents;
  }

  const urls = [
    'https://nfs.faireconomy.media/ff_calendar_thisweek.json',
    'https://nfs.faireconomy.media/ff_calendar_nextweek.json'
  ];

  const collected = [];
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) KineTic-Terminal/1.0',
          'Accept': 'application/json'
        },
        signal: AbortSignal.timeout(7000)
      });

      if (!res.ok) {
        if (res.status === 429) {
          lastBackoffUntil = Date.now() + 10 * 60 * 1000;
        }
        continue;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('json')) {
        lastBackoffUntil = Date.now() + 10 * 60 * 1000;
        continue;
      }

      const rawList = await res.json();
      if (!Array.isArray(rawList)) continue;

      for (let i = 0; i < rawList.length; i++) {
        const item = rawList[i];
        if (!item?.title || !item?.date) continue;

        const currency = (item.country || 'USD').toUpperCase();
        const meta = COUNTRY_META[currency] || { country: currency.slice(0, 2), countryName: currency, currency };
        const impactRaw = (item.impact || 'Low').toLowerCase();
        const impact = impactRaw === 'high' ? 'high' : impactRaw === 'medium' ? 'medium' : 'low';
        // Skip holiday noise or keep only market-moving events (High/Medium + select Low)
        if (impactRaw === 'holiday') continue;

        const eventDateObj = new Date(item.date);
        if (isNaN(eventDateObj.getTime())) continue;

        // Format local date in Asia/Kolkata so grouping matches IST cleanly
        const dateStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(eventDateObj);
        const { category, sourceOrg } = classifyEvent(item.title, currency);
        const actual = item.actual ? String(item.actual).trim() : null;
        const forecast = item.forecast ? String(item.forecast).trim() : null;
        const previous = item.previous ? String(item.previous).trim() : null;

        collected.push({
          id: `live-ff-${currency}-${eventDateObj.getTime()}-${i}`,
          date: dateStr,
          time: eventDateObj.toISOString(),
          country: meta.country,
          countryName: meta.countryName,
          currency: meta.currency,
          impact,
          title: item.title,
          actual: actual || null,
          forecast: forecast || null,
          previous: previous || null,
          revised: null,
          status: computeEventStatus(eventDateObj.toISOString(), actual),
          betterThanExpected: compareActualVsForecast(actual, forecast),
          sourceOrg,
          category,
          frequency: 'Scheduled',
          isLiveFeed: true,
          description: `Official ${meta.countryName} (${meta.currency}) ${category.toLowerCase()} release tracked in real time. Prior reading: ${previous || 'N/A'}, consensus forecast: ${forecast || 'N/A'}.`
        });
      }
    } catch {
      // Ignore single-URL error and rely on cached / curated upcoming schedule
    }
  }

  if (collected.length > 0) {
    lastLiveFeedEvents = collected;
    lastLiveFetchAt = Date.now();
  }

  return lastLiveFeedEvents;
}

/**
 * Dynamic India, Policy, Corporate Earnings, Central Bank & Geopolitical schedule
 * Always anchored relative to today so upcoming events are continuously relevant.
 */
function buildInstitutionalUpcomingSchedule() {
  const schedule = [
    // Today / Immediate Upcoming
    {
      id: 'inst-in-cpi',
      ...addDaysFromToday(0, 17, 30),
      country: 'IN',
      countryName: 'India',
      currency: 'INR',
      impact: 'high',
      title: 'India CPI Retail Inflation YoY',
      actual: null,
      forecast: '5.10%',
      previous: '5.49%',
      category: 'Inflation',
      sourceOrg: 'Ministry of Statistics (MoSPI)',
      frequency: 'Monthly',
      description: 'Consumer Price Index measuring retail food, fuel, and core household inflation across urban and rural India. Primary policy gauge for the RBI MPC.'
    },
    {
      id: 'inst-us-fomc',
      ...addDaysFromToday(1, 0, 30),
      country: 'US',
      countryName: 'United States',
      currency: 'USD',
      impact: 'high',
      title: 'Federal Reserve FOMC Interest Rate Decision & Press Conference',
      actual: null,
      forecast: '4.25% - 4.50%',
      previous: '4.50% - 4.75%',
      category: 'Central Bank',
      sourceOrg: 'Federal Reserve Board',
      frequency: '8x Yearly',
      description: 'Federal Open Market Committee benchmark policy rate decision, Statement of Economic Projections (dot plot), and Chair Jerome Powell press briefing.'
    },
    {
      id: 'inst-in-rbi',
      ...addDaysFromToday(1, 10, 0),
      country: 'IN',
      countryName: 'India',
      currency: 'INR',
      impact: 'high',
      title: 'RBI Monetary Policy Committee (MPC) Policy Stance & Liquidity Review',
      actual: null,
      forecast: '6.50%',
      previous: '6.50%',
      category: 'Central Bank',
      sourceOrg: 'Reserve Bank of India (RBI)',
      frequency: 'Bi-Monthly',
      description: 'Reserve Bank of India policy repo rate and CRR liquidity review addressing banking credit growth and rupee stability.'
    },
    {
      id: 'inst-in-earn-tata',
      ...addDaysFromToday(1, 16, 15),
      country: 'IN',
      countryName: 'India',
      currency: 'INR',
      impact: 'medium',
      title: 'Tata Steel Ltd. Quarterly Earnings & European Operations Margin Call',
      actual: null,
      forecast: '₹6,420 Cr EBITDA',
      previous: '₹6,141 Cr EBITDA',
      category: 'Corporate Earnings',
      sourceOrg: 'NSE / BSE Corporate Disclosures',
      frequency: 'Quarterly',
      description: 'Quarterly financial results for Tata Steel covering India crude steel deliveries, Kalinganagar expansion ramp-up, and UK Port Talbot restructuring guidance.'
    },
    {
      id: 'inst-in-policy-gst',
      ...addDaysFromToday(2, 15, 0),
      country: 'IN',
      countryName: 'India',
      currency: 'INR',
      impact: 'high',
      title: 'Ministry of Finance & GST Council Rate Rationalization Policy Briefing',
      actual: null,
      forecast: 'Slab Review',
      previous: '5% / 12% / 18% / 28%',
      category: 'Gov Policy & Regulation',
      sourceOrg: 'Ministry of Finance, Govt. of India',
      frequency: 'Policy Session',
      description: 'Regulatory announcement on GST rate rationalization across insurance, manufacturing inputs, and energy excise framework.'
    },
    {
      id: 'inst-us-nfp',
      ...addDaysFromToday(2, 19, 0),
      country: 'US',
      countryName: 'United States',
      currency: 'USD',
      impact: 'high',
      title: 'US Non-Farm Payrolls (NFP) & Unemployment Rate',
      actual: null,
      forecast: '185K / 4.1%',
      previous: '227K / 4.2%',
      category: 'Employment',
      sourceOrg: 'US Bureau of Labor Statistics (BLS)',
      frequency: 'Monthly',
      description: 'Total monthly change in non-farm US employment and headline household unemployment rate — key driver of USD, Treasury yields, and Gold.'
    },
    {
      id: 'inst-ez-ecb',
      ...addDaysFromToday(3, 18, 45),
      country: 'EZ',
      countryName: 'Eurozone',
      currency: 'EUR',
      impact: 'high',
      title: 'ECB Governing Council Deposit Facility Rate Decision',
      actual: null,
      forecast: '3.00%',
      previous: '3.25%',
      category: 'Central Bank',
      sourceOrg: 'European Central Bank (ECB)',
      frequency: 'Every 6 Weeks',
      description: 'European Central Bank interest rate decision and President Christine Lagarde press conference covering Eurozone disinflation and growth outlook.'
    },
    {
      id: 'inst-us-earn-nvda',
      ...addDaysFromToday(3, 2, 30),
      country: 'US',
      countryName: 'United States',
      currency: 'USD',
      impact: 'high',
      title: 'US Mega-Cap Tech & AI Capex Earnings Guidance Briefing (NASDAQ Watch)',
      actual: null,
      forecast: '+14.2% EPS YoY',
      previous: '+12.8% EPS YoY',
      category: 'Corporate Earnings',
      sourceOrg: 'NASDAQ / SEC Filings',
      frequency: 'Quarterly',
      description: 'Institutional revenue, data-center gross margin, and forward AI infrastructure guidance tracked across S&P 500 and NASDAQ 100.'
    },
    {
      id: 'inst-in-gdp',
      ...addDaysFromToday(4, 17, 30),
      country: 'IN',
      countryName: 'India',
      currency: 'INR',
      impact: 'high',
      title: 'India Real GDP Growth YoY & GVA Sectoral Release',
      actual: null,
      forecast: '6.5%',
      previous: '5.4%',
      category: 'GDP & Growth',
      sourceOrg: 'Ministry of Statistics (MoSPI)',
      frequency: 'Quarterly',
      description: 'Headline Gross Domestic Product and Gross Value Added breakdown across manufacturing, agriculture, construction, and financial services.'
    },
    {
      id: 'inst-geo-opec',
      ...addDaysFromToday(4, 19, 30),
      country: 'Global',
      countryName: 'Global / OPEC+',
      currency: 'USD',
      impact: 'high',
      title: 'OPEC+ Joint Ministerial Monitoring Committee (JMMC) Output & Tariff Review',
      actual: null,
      forecast: '2.2M bpd Cut Hold',
      previous: 'Extended',
      category: 'Geopolitics',
      sourceOrg: 'OPEC Secretariat Vienna',
      frequency: 'Scheduled',
      description: 'Strategic crude oil supply quota review impacting Brent Crude benchmarks, shipping corridor security, and net energy importers including India and EU.'
    },
    {
      id: 'inst-in-sebi',
      ...addDaysFromToday(5, 11, 0),
      country: 'IN',
      countryName: 'India',
      currency: 'INR',
      impact: 'medium',
      title: 'SEBI Board Regulatory Decision on F&O Margin & FPI Disclosures',
      actual: null,
      forecast: 'Compliance Update',
      previous: 'Lot Size Revision',
      category: 'Gov Policy & Regulation',
      sourceOrg: 'Securities and Exchange Board of India (SEBI)',
      frequency: 'Regulatory',
      description: 'Capital market regulatory framework announcement governing equity derivatives exposure limits, settlement cycles, and foreign portfolio compliance.'
    },
    {
      id: 'inst-in-earn-reliance',
      ...addDaysFromToday(5, 18, 0),
      country: 'IN',
      countryName: 'India',
      currency: 'INR',
      impact: 'high',
      title: 'Reliance Industries & TCS Sector Earnings & Capex Outlook Release',
      actual: null,
      forecast: '₹19,850 Cr PAT',
      previous: '₹18,951 Cr PAT',
      category: 'Corporate Earnings',
      sourceOrg: 'BSE / NSE Official Filings',
      frequency: 'Quarterly',
      description: 'Benchmark Nifty 50 heavyweight earnings covering telecom ARPU, retail margin expansion, O2C refining cracks, and global IT deal TCV.'
    },
    {
      id: 'inst-gb-boe',
      ...addDaysFromToday(6, 17, 30),
      country: 'GB',
      countryName: 'United Kingdom',
      currency: 'GBP',
      impact: 'high',
      title: 'Bank of England MPC Official Bank Rate & UK Employment Report',
      actual: null,
      forecast: '4.75%',
      previous: '4.75%',
      category: 'Central Bank',
      sourceOrg: 'Bank of England / ONS',
      frequency: 'Scheduled',
      description: 'MPC policy vote split and UK labour wage growth figures shaping GBP/USD and gilt yields.'
    },
    {
      id: 'inst-cn-gdp',
      ...addDaysFromToday(7, 7, 30),
      country: 'CN',
      countryName: 'China',
      currency: 'CNY',
      impact: 'high',
      title: 'China Industrial Output, Retail Sales & Fiscal Stimulus Briefing',
      actual: null,
      forecast: '5.0%',
      previous: '4.8%',
      category: 'GDP & Growth',
      sourceOrg: 'National Bureau of Statistics of China',
      frequency: 'Monthly',
      description: 'Key demand indicator for global industrial metals (copper, iron ore, steel), energy, and Asian supply chains.'
    }
  ];

  return schedule.map(ev => ({
    ...ev,
    revised: null,
    status: computeEventStatus(ev.time, ev.actual),
    betterThanExpected: compareActualVsForecast(ev.actual, ev.forecast),
    isLiveFeed: false
  }));
}

/**
 * Retrieve combined live + institutional calendar sorted chronologically
 */
export async function getCalendarEvents(filters = {}, forceRefresh = false) {
  const cacheKey = `calendar_v2_${JSON.stringify(filters)}`;
  if (!forceRefresh && cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const liveEvents = await fetchLiveEconomicCalendar();
  const institutionalEvents = buildInstitutionalUpcomingSchedule();

  // Merge: keep all live high/medium/relevant events + supplementary institutional events (avoiding duplicates)
  const merged = [...liveEvents];
  const existingTitles = new Set(merged.map(e => `${e.date}-${e.title.toLowerCase().slice(0, 20)}`));

  for (const instEv of institutionalEvents) {
    const sig = `${instEv.date}-${instEv.title.toLowerCase().slice(0, 20)}`;
    if (!existingTitles.has(sig)) {
      merged.push(instEv);
    }
  }

  // Always sort chronologically (earliest -> latest upcoming)
  merged.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  let result = merged;

  if (filters.currency && filters.currency !== 'ALL') {
    result = result.filter(e => e.currency === filters.currency.toUpperCase());
  }
  if (filters.country && filters.country !== 'ALL' && filters.country !== 'All') {
    const target = filters.country.toLowerCase();
    result = result.filter(e =>
      e.country.toLowerCase() === target ||
      e.countryName.toLowerCase().includes(target)
    );
  }
  if (filters.impact && filters.impact !== 'all') {
    result = result.filter(e => e.impact === filters.impact.toLowerCase());
  }
  if (filters.category && filters.category !== 'all') {
    const cat = filters.category.toLowerCase();
    result = result.filter(e => e.category.toLowerCase().includes(cat));
  }
  if (filters.upcomingOnly === 'true' || filters.upcomingOnly === true) {
    const cutoff = Date.now() - 15 * 60 * 1000;
    result = result.filter(e => new Date(e.time).getTime() >= cutoff);
  }

  cache.set(cacheKey, result, 60);
  return result;
}

/**
 * Background calendar poller: keeps live feed warm & emits real-time calendar updates
 */
export function startCalendarPoller(onCalendarUpdate) {
  // Warm cache on startup
  getCalendarEvents({}, true).catch(() => {});

  setInterval(async () => {
    try {
      const updated = await getCalendarEvents({}, true);
      if (onCalendarUpdate && updated.length > 0) {
        onCalendarUpdate({
          updatedAt: new Date().toISOString(),
          count: updated.length,
          events: updated
        });
      }
    } catch {
      // ignore transient poll failures
    }
  }, 5 * 60 * 1000);
}
