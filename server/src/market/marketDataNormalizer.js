import { getSymbolInfo } from './symbols.js';

/**
 * Normalizes raw tick / quote data from any market data provider
 * into a single unified schema across the entire application.
 */
export function normalizeTick(rawTick, source = 'provider') {
  if (!rawTick || !rawTick.symbol) return null;

  const info = getSymbolInfo(rawTick.symbol);
  const precision = info?.precision ?? 2;

  const last = parseFloat(rawTick.last ?? rawTick.price ?? rawTick.close ?? 0);
  const bid = rawTick.bid ? parseFloat(rawTick.bid) : parseFloat((last - (info?.tickSize || 0.01)).toFixed(precision));
  const ask = rawTick.ask ? parseFloat(rawTick.ask) : parseFloat((last + (info?.tickSize || 0.01)).toFixed(precision));

  const change = rawTick.change !== undefined ? parseFloat(rawTick.change) : 0;
  const changePercent = rawTick.changePercent !== undefined ? parseFloat(rawTick.changePercent) : 0;

  return {
    symbol: info?.symbol || rawTick.symbol.toUpperCase(),
    displayName: info?.name || rawTick.symbol,
    assetType: info?.assetType || 'market',
    timestamp: rawTick.timestamp || Date.now(),
    bid: parseFloat(bid.toFixed(precision)),
    ask: parseFloat(ask.toFixed(precision)),
    last: parseFloat(last.toFixed(precision)),
    open: rawTick.open ? parseFloat(parseFloat(rawTick.open).toFixed(precision)) : last,
    high: rawTick.high ? parseFloat(parseFloat(rawTick.high).toFixed(precision)) : last,
    low: rawTick.low ? parseFloat(parseFloat(rawTick.low).toFixed(precision)) : last,
    change: parseFloat(change.toFixed(precision)),
    changePercent: parseFloat(changePercent.toFixed(2)),
    volume: rawTick.volume ? parseFloat(rawTick.volume) : null,
    source: source,
    isRealTime: source !== 'demo'
  };
}

/**
 * Normalizes OHLC historical bars
 */
export function normalizeBar(rawBar, symbol) {
  const info = getSymbolInfo(symbol);
  const precision = info?.precision ?? 2;

  // Handles time as UNIX timestamp in seconds, milliseconds, or ISO string
  let timeVal = rawBar.time ?? rawBar.timestamp ?? rawBar.datetime;
  if (typeof timeVal === 'string') {
    timeVal = Math.floor(new Date(timeVal).getTime() / 1000);
  } else if (timeVal > 1000000000000) {
    timeVal = Math.floor(timeVal / 1000); // convert ms to seconds for TradingView Lightweight Charts
  }

  return {
    time: timeVal,
    open: parseFloat(parseFloat(rawBar.open).toFixed(precision)),
    high: parseFloat(parseFloat(rawBar.high).toFixed(precision)),
    low: parseFloat(parseFloat(rawBar.low).toFixed(precision)),
    close: parseFloat(parseFloat(rawBar.close).toFixed(precision)),
    volume: rawBar.volume ? parseFloat(rawBar.volume) : 0
  };
}
