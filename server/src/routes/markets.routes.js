import { Router } from 'express';
import { marketDataService } from '../market/marketDataService.js';
import { getAllSymbols, getSymbolInfo } from '../market/symbols.js';

const router = Router();

// GET all active market quotes
router.get('/', async (req, res, next) => {
  try {
    const quotes = marketDataService.getAllQuotes();
    res.json(quotes);
  } catch (err) {
    next(err);
  }
});

// GET all supported symbols metadata
router.get('/symbols', (req, res) => {
  res.json(getAllSymbols());
});

// GET latest quote for a single symbol
router.get('/quote/:symbol', (req, res) => {
  const symbol = req.params.symbol;
  const quote = marketDataService.getQuote(symbol);
  if (!quote) {
    return res.status(404).json({ error: `Symbol '${symbol}' not found` });
  }
  res.json(quote);
});

// GET historical OHLC bars for TradingView Datafeed
router.get('/history', async (req, res, next) => {
  try {
    const { symbol = 'XAUUSD', resolution = '1m', limit = 120 } = req.query;
    const bars = await marketDataService.getHistoricalBars(symbol, resolution, parseInt(limit, 10) || 120);
    res.json(bars);
  } catch (err) {
    next(err);
  }
});

export default router;
