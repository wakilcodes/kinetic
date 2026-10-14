// Modular Economic Calendar Data Provider
import { cache } from '../utils/cache.js';

const CALENDAR_DATA = [
  {
    id: 'cal-in-001',
    date: '2026-10-14',
    time: '2026-10-14T10:00:00+05:30',
    country: 'IN',
    countryName: 'India',
    currency: 'INR',
    impact: 'high',
    title: 'RBI Monetary Policy Committee Repo Rate Decision',
    actual: '6.50%',
    forecast: '6.50%',
    previous: '6.50%',
    revised: null,
    status: 'completed',
    betterThanExpected: null,
    sourceOrg: 'Reserve Bank of India (RBI)',
    category: 'Central Bank',
    frequency: 'Bi-Monthly',
    description: 'The benchmark repo rate decided by the RBI Monetary Policy Committee. Direct determinant of domestic borrowing costs, banking liquidity, and sovereign yield curve.',
    details: 'The Monetary Policy Committee unanimously voted to keep the policy repo rate unchanged at 6.50%, maintaining the stance of withdrawal of accommodation to ensure inflation aligns with the 4% target.',
    history: [
      { date: '2026-08', value: 6.50 },
      { date: '2026-06', value: 6.50 },
      { date: '2026-04', value: 6.50 },
      { date: '2026-02', value: 6.50 },
      { date: '2025-12', value: 6.50 }
    ]
  },
  {
    id: 'cal-in-002',
    date: '2026-10-14',
    time: '2026-10-14T17:30:00+05:30',
    country: 'IN',
    countryName: 'India',
    currency: 'INR',
    impact: 'high',
    title: 'India CPI Inflation YoY (September)',
    actual: null,
    forecast: '5.20%',
    previous: '3.65%',
    revised: null,
    status: 'upcoming',
    betterThanExpected: null,
    sourceOrg: 'Ministry of Statistics and Programme Implementation (MoSPI)',
    category: 'Inflation',
    frequency: 'Monthly',
    description: 'Measures changes in consumer retail prices across food, fuel, housing, and manufactured goods. Primary anchor for RBI policy decisions.',
    details: 'Elevated vegetable and pulse prices are expected to push headline retail inflation back above the RBI medium-term target of 4.0%, primarily driven by erratic monsoon dispersion.',
    history: [
      { date: '2026-08', value: 3.65 },
      { date: '2026-07', value: 3.54 },
      { date: '2026-06', value: 5.08 },
      { date: '2026-05', value: 4.75 }
    ]
  },
  {
    id: 'cal-us-001',
    date: '2026-10-14',
    time: '2026-10-14T18:00:00+05:30',
    country: 'US',
    countryName: 'United States',
    currency: 'USD',
    impact: 'high',
    title: 'US Producer Price Index (PPI) MoM',
    actual: null,
    forecast: '0.1%',
    previous: '0.2%',
    revised: null,
    status: 'upcoming',
    betterThanExpected: null,
    sourceOrg: 'US Bureau of Labor Statistics (BLS)',
    category: 'Inflation',
    frequency: 'Monthly',
    description: 'Measures wholesale price inflation at the producer level, an early leading indicator of consumer price pressures.',
    details: 'Consensus expects a mild 0.1% month-on-month advance in final demand wholesale goods and services.',
    history: [
      { date: '2026-08', value: 0.2 },
      { date: '2026-07', value: 0.1 },
      { date: '2026-06', value: 0.2 }
    ]
  },
  {
    id: 'cal-ez-001',
    date: '2026-10-14',
    time: '2026-10-14T14:30:00+05:30',
    country: 'EZ',
    countryName: 'Eurozone',
    currency: 'EUR',
    impact: 'medium',
    title: 'Eurozone Industrial Production MoM',
    actual: '1.8%',
    forecast: '1.7%',
    previous: '-0.3%',
    revised: '-0.5%',
    status: 'completed',
    betterThanExpected: true,
    sourceOrg: 'Eurostat',
    category: 'Growth',
    frequency: 'Monthly',
    description: 'Measures output of European industrial factories, mines, and utilities.',
    details: 'Output rebounded across German capital equipment and French automotive manufacturing after two consecutive contracting quarters.',
    history: [
      { date: '2026-08', value: 1.8 },
      { date: '2026-07', value: -0.5 },
      { date: '2026-06', value: 0.0 }
    ]
  },
  {
    id: 'cal-gb-001',
    date: '2026-10-15',
    time: '2026-10-15T11:30:00+05:30',
    country: 'GB',
    countryName: 'United Kingdom',
    currency: 'GBP',
    impact: 'medium',
    title: 'UK Manufacturing Production MoM',
    actual: null,
    forecast: '0.3%',
    previous: '-1.0%',
    revised: null,
    status: 'upcoming',
    betterThanExpected: null,
    sourceOrg: 'Office for National Statistics (ONS)',
    category: 'Growth',
    frequency: 'Monthly',
    description: 'Tracks manufacturing sub-sector gross output in the UK economy.',
    details: 'Forecast projects recovery following seasonal maintenance shutdowns in aerospace and pharmaceutical plants.',
    history: [
      { date: '2026-08', value: -1.0 },
      { date: '2026-07', value: 0.4 }
    ]
  },
  {
    id: 'cal-us-002',
    date: '2026-10-15',
    time: '2026-10-15T18:00:00+05:30',
    country: 'US',
    countryName: 'United States',
    currency: 'USD',
    impact: 'high',
    title: 'US Retail Sales Advance MoM',
    actual: null,
    forecast: '0.3%',
    previous: '0.1%',
    revised: null,
    status: 'upcoming',
    betterThanExpected: null,
    sourceOrg: 'US Census Bureau',
    category: 'Consumer',
    frequency: 'Monthly',
    description: 'Primary gauge of US consumer spending, which accounts for approximately 68% of total US GDP.',
    details: 'Expected to demonstrate resilient household spending on electronics and auto sales ahead of holiday buildup.',
    history: [
      { date: '2026-08', value: 0.1 },
      { date: '2026-07', value: 1.0 }
    ]
  },
  {
    id: 'cal-in-003',
    date: '2026-10-16',
    time: '2026-10-16T12:00:00+05:30',
    country: 'IN',
    countryName: 'India',
    currency: 'INR',
    impact: 'medium',
    title: 'India WPI Inflation YoY (September)',
    actual: null,
    forecast: '1.90%',
    previous: '1.31%',
    revised: null,
    status: 'upcoming',
    betterThanExpected: null,
    sourceOrg: 'Ministry of Commerce and Industry',
    category: 'Inflation',
    frequency: 'Monthly',
    description: 'Wholesale Price Index measuring inflation in bulk commodities at factory gate level.',
    details: 'Anticipated uptick owing to firm crude oil prices and base effects in primary food articles.',
    history: [
      { date: '2026-08', value: 1.31 },
      { date: '2026-07', value: 2.04 }
    ]
  },
  {
    id: 'cal-cn-001',
    date: '2026-10-18',
    time: '2026-10-18T07:30:00+05:30',
    country: 'CN',
    countryName: 'China',
    currency: 'CNY',
    impact: 'high',
    title: 'China Q3 GDP Growth YoY',
    actual: null,
    forecast: '4.6%',
    previous: '4.7%',
    revised: null,
    status: 'upcoming',
    betterThanExpected: null,
    sourceOrg: 'National Bureau of Statistics of China',
    category: 'Growth',
    frequency: 'Quarterly',
    description: 'Gross Domestic Product growth of the second-largest global economy and primary driver of metal & energy consumption.',
    details: 'Crucial health check following the recent PBOC stimulus barrage and property sector relief measures.',
    history: [
      { date: '2026-Q2', value: 4.7 },
      { date: '2026-Q1', value: 5.3 }
    ]
  }
];

export async function getCalendarEvents(filters = {}) {
  const cacheKey = `calendar_${JSON.stringify(filters)}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  let result = [...CALENDAR_DATA];

  if (filters.currency && filters.currency !== 'ALL') {
    result = result.filter(e => e.currency === filters.currency);
  }
  if (filters.impact) {
    result = result.filter(e => e.impact === filters.impact);
  }
  if (filters.category) {
    result = result.filter(e => e.category.toLowerCase() === filters.category.toLowerCase());
  }

  cache.set(cacheKey, result, 60);
  return result;
}
