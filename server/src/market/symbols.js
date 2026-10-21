/**
 * Centralized Market Symbols Configuration
 * Defines supported commodities, forex pairs, and indices with precision, asset types, and provider mappings.
 */

export const ASSET_TYPES = {
  COMMODITY: 'commodity',
  FOREX: 'forex',
  INDEX: 'index',
  CRYPTO: 'crypto'
};

export const SYMBOLS = {
  // Commodities (Gold, Silver, Oil)
  XAUUSD: {
    symbol: 'XAUUSD',
    name: 'Gold / US Dollar',
    assetType: ASSET_TYPES.COMMODITY,
    baseCurrency: 'XAU',
    quoteCurrency: 'USD',
    precision: 2,
    tickSize: 0.05,
    exchange: 'Spot Precious Metals',
    providerSymbols: {
      twelvedata: 'XAU/USD',
      binance: 'PAXGUSDT',
      finnhub: 'OANDA:XAU_USD',
      demo: 'XAUUSD'
    },
    defaultPrice: 2735.40,
    unit: 'troy oz'
  },
  XAGUSD: {
    symbol: 'XAGUSD',
    name: 'Silver / US Dollar',
    assetType: ASSET_TYPES.COMMODITY,
    baseCurrency: 'XAG',
    quoteCurrency: 'USD',
    precision: 2,
    tickSize: 0.01,
    exchange: 'Spot Precious Metals',
    providerSymbols: {
      twelvedata: 'XAG/USD',
      binance: 'XAGUSDT',
      finnhub: 'OANDA:XAG_USD',
      demo: 'XAGUSD'
    },
    defaultPrice: 32.45,
    unit: 'troy oz'
  },
  BRENT: {
    symbol: 'BRENT',
    name: 'Brent Crude Oil',
    assetType: ASSET_TYPES.COMMODITY,
    baseCurrency: 'BRENT',
    quoteCurrency: 'USD',
    precision: 2,
    tickSize: 0.01,
    exchange: 'ICE / Global Energy',
    providerSymbols: {
      twelvedata: 'BRENT',
      finnhub: 'USOIL',
      demo: 'BRENT'
    },
    defaultPrice: 74.20,
    unit: 'barrel'
  },

  // Major & Minor Forex Pairs
  EURUSD: {
    symbol: 'EURUSD',
    name: 'Euro / US Dollar',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'EUR',
    quoteCurrency: 'USD',
    precision: 4,
    tickSize: 0.0001,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'EUR/USD',
      binance: 'EURUSDT',
      finnhub: 'OANDA:EUR_USD',
      demo: 'EURUSD'
    },
    defaultPrice: 1.0842
  },
  GBPUSD: {
    symbol: 'GBPUSD',
    name: 'British Pound / US Dollar',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'GBP',
    quoteCurrency: 'USD',
    precision: 4,
    tickSize: 0.0001,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'GBP/USD',
      binance: 'GBPUSDT',
      finnhub: 'OANDA:GBP_USD',
      demo: 'GBPUSD'
    },
    defaultPrice: 1.2985
  },
  USDJPY: {
    symbol: 'USDJPY',
    name: 'US Dollar / Japanese Yen',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'USD',
    quoteCurrency: 'JPY',
    precision: 2,
    tickSize: 0.01,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'USD/JPY',
      finnhub: 'OANDA:USD_JPY',
      demo: 'USDJPY'
    },
    defaultPrice: 152.35
  },
  USDCHF: {
    symbol: 'USDCHF',
    name: 'US Dollar / Swiss Franc',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'USD',
    quoteCurrency: 'CHF',
    precision: 4,
    tickSize: 0.0001,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'USD/CHF',
      finnhub: 'OANDA:USD_CHF',
      demo: 'USDCHF'
    },
    defaultPrice: 0.8655
  },
  AUDUSD: {
    symbol: 'AUDUSD',
    name: 'Australian Dollar / US Dollar',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'AUD',
    quoteCurrency: 'USD',
    precision: 4,
    tickSize: 0.0001,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'AUD/USD',
      binance: 'AUDUSDT',
      finnhub: 'OANDA:AUD_USD',
      demo: 'AUDUSD'
    },
    defaultPrice: 0.6670
  },
  USDCAD: {
    symbol: 'USDCAD',
    name: 'US Dollar / Canadian Dollar',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'USD',
    quoteCurrency: 'CAD',
    precision: 4,
    tickSize: 0.0001,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'USD/CAD',
      finnhub: 'OANDA:USD_CAD',
      demo: 'USDCAD'
    },
    defaultPrice: 1.3840
  },
  NZDUSD: {
    symbol: 'NZDUSD',
    name: 'New Zealand Dollar / US Dollar',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'NZD',
    quoteCurrency: 'USD',
    precision: 4,
    tickSize: 0.0001,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'NZD/USD',
      finnhub: 'OANDA:NZD_USD',
      demo: 'NZDUSD'
    },
    defaultPrice: 0.6015
  },
  EURGBP: {
    symbol: 'EURGBP',
    name: 'Euro / British Pound',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'EUR',
    quoteCurrency: 'GBP',
    precision: 4,
    tickSize: 0.0001,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'EUR/GBP',
      finnhub: 'OANDA:EUR_GBP',
      demo: 'EURGBP'
    },
    defaultPrice: 0.8350
  },
  EURJPY: {
    symbol: 'EURJPY',
    name: 'Euro / Japanese Yen',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'EUR',
    quoteCurrency: 'JPY',
    precision: 2,
    tickSize: 0.01,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'EUR/JPY',
      finnhub: 'OANDA:EUR_JPY',
      demo: 'EURJPY'
    },
    defaultPrice: 165.18
  },
  GBPJPY: {
    symbol: 'GBPJPY',
    name: 'British Pound / Japanese Yen',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'GBP',
    quoteCurrency: 'JPY',
    precision: 2,
    tickSize: 0.01,
    exchange: 'Interbank FX',
    providerSymbols: {
      twelvedata: 'GBP/JPY',
      finnhub: 'OANDA:GBP_JPY',
      demo: 'GBPJPY'
    },
    defaultPrice: 197.82
  },
  USDINR: {
    symbol: 'USDINR',
    name: 'US Dollar / Indian Rupee',
    assetType: ASSET_TYPES.FOREX,
    baseCurrency: 'USD',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.0025,
    exchange: 'RBI / Interbank',
    providerSymbols: {
      twelvedata: 'USD/INR',
      finnhub: 'OANDA:USD_INR',
      demo: 'USDINR'
    },
    defaultPrice: 84.07
  },

  // Key Benchmarks
  NIFTY50: {
    symbol: 'NIFTY50',
    name: 'NIFTY 50 Index',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.05,
    exchange: 'NSE India',
    providerSymbols: {
      twelvedata: 'NIFTY 50',
      demo: 'NIFTY50'
    },
    defaultPrice: 24781.10
  },
  SENSEX: {
    symbol: 'SENSEX',
    name: 'S&P BSE SENSEX',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.05,
    exchange: 'BSE India',
    providerSymbols: {
      twelvedata: 'SENSEX',
      demo: 'SENSEX'
    },
    defaultPrice: 81151.27
  },
  BANKNIFTY: {
    symbol: 'BANKNIFTY',
    name: 'NIFTY Bank',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.05,
    exchange: 'NSE India',
    providerSymbols: {
      twelvedata: 'NIFTY BANK',
      demo: 'BANKNIFTY'
    },
    defaultPrice: 51820.40
  },
  NIFTYMIDCAP100: {
    symbol: 'NIFTYMIDCAP100',
    name: 'NIFTY Midcap 100',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.05,
    exchange: 'NSE India',
    providerSymbols: {
      demo: 'NIFTYMIDCAP100'
    },
    defaultPrice: 58940.15
  },
  NIFTYSMALLCAP100: {
    symbol: 'NIFTYSMALLCAP100',
    name: 'NIFTY Smallcap 100',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.05,
    exchange: 'NSE India',
    providerSymbols: {
      demo: 'NIFTYSMALLCAP100'
    },
    defaultPrice: 18487.30
  },
  INDIAVIX: {
    symbol: 'INDIAVIX',
    name: 'India VIX',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.01,
    exchange: 'NSE India',
    providerSymbols: {
      demo: 'INDIAVIX'
    },
    defaultPrice: 15.68
  },
  BSE200: {
    symbol: 'BSE200',
    name: 'BSE 200',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.05,
    exchange: 'BSE India',
    providerSymbols: {
      demo: 'BSE200'
    },
    defaultPrice: 10605.84
  },
  NIFTY500: {
    symbol: 'NIFTY500',
    name: 'NIFTY 500',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'INR',
    quoteCurrency: 'INR',
    precision: 2,
    tickSize: 0.05,
    exchange: 'NSE India',
    providerSymbols: {
      demo: 'NIFTY500'
    },
    defaultPrice: 23145.20
  },
  SPX: {
    symbol: 'SPX',
    name: 'S&P 500',
    assetType: ASSET_TYPES.INDEX,
    baseCurrency: 'USD',
    quoteCurrency: 'USD',
    precision: 2,
    tickSize: 0.05,
    exchange: 'Cboe / NYSE',
    providerSymbols: {
      twelvedata: 'SPX',
      demo: 'SPX'
    },
    defaultPrice: 5864.67
  }
};

const ALIASES = {
  GOLD: 'XAUUSD',
  GOLDMCX: 'XAUUSD',
  SILVER: 'XAGUSD',
  CRUDE: 'BRENT',
  OIL: 'BRENT',
  USOIL: 'BRENT',
  NIFTY: 'NIFTY50',
  BSE: 'SENSEX',
  SP500: 'SPX',
  SNP500: 'SPX',
  VIX: 'INDIAVIX',
  BANK: 'BANKNIFTY',
  MIDCAP: 'NIFTYMIDCAP100',
  SMALLCAP: 'NIFTYSMALLCAP100'
};

export function getSymbolInfo(symbol) {
  if (!symbol) return null;
  const upper = symbol.toUpperCase().replace('/', '').replace('_', '').replace(' ', '');
  const resolved = ALIASES[upper] || upper;
  return SYMBOLS[resolved] || null;
}

export function getAllSymbols() {
  return Object.values(SYMBOLS);
}
