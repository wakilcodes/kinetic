import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import { useTerminal } from '../context/TerminalContext.jsx';
import { TradingViewDatafeed } from '../services/tradingViewDatafeed.js';
import {
  BarChart3,
  LineChart,
  AreaChart,
  Maximize2,
  Minimize2,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Activity,
  ChevronDown
} from 'lucide-react';

const POPULAR_SYMBOLS = [
  { symbol: 'XAUUSD', name: 'Gold / US Dollar', type: 'Commodity', precision: 2 },
  { symbol: 'XAGUSD', name: 'Silver / US Dollar', type: 'Commodity', precision: 2 },
  { symbol: 'BRENT', name: 'Brent Crude Oil', type: 'Commodity', precision: 2 },
  { symbol: 'EURUSD', name: 'EUR / USD', type: 'Forex', precision: 4 },
  { symbol: 'GBPUSD', name: 'GBP / USD', type: 'Forex', precision: 4 },
  { symbol: 'USDJPY', name: 'USD / JPY', type: 'Forex', precision: 2 },
  { symbol: 'USDINR', name: 'USD / INR', type: 'Forex', precision: 2 },
  { symbol: 'AUDUSD', name: 'AUD / USD', type: 'Forex', precision: 4 },
  { symbol: 'NIFTY50', name: 'NIFTY 50', type: 'Index', precision: 2 }
];

const TIMEFRAMES = [
  { label: '1m', resolution: '1' },
  { label: '5m', resolution: '5' },
  { label: '15m', resolution: '15' },
  { label: '30m', resolution: '30' },
  { label: '1H', resolution: '60' },
  { label: '4H', resolution: '240' },
  { label: '1D', resolution: '1D' }
];

export default function InteractiveChart({ symbol, defaultSymbol = 'XAUUSD', height = 360 }) {
  const chartContainerRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const seriesRef = useRef(null);
  const volumeSeriesRef = useRef(null);
  const datafeedRef = useRef(null);
  const subscriberUidRef = useRef(null);

  const { socket, connectionStatus, dataMode } = useTerminal();

  const [selectedSymbol, setSelectedSymbol] = useState(symbol || defaultSymbol);
  const [resolution, setResolution] = useState('1'); // '1m'
  const [chartType, setChartType] = useState('candlestick'); // 'candlestick' | 'line' | 'area'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [liveQuote, setLiveQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sync external symbol prop changes (e.g. clicking scanner rows)
  useEffect(() => {
    if (symbol && symbol !== selectedSymbol) {
      setSelectedSymbol(symbol);
    }
  }, [symbol]);

  // Initialize or update datafeed with socket
  useEffect(() => {
    if (!datafeedRef.current) {
      datafeedRef.current = new TradingViewDatafeed(socket);
    } else {
      datafeedRef.current.setSocket(socket);
    }
  }, [socket]);

  // Clean, crisp Light Theme Chart Configuration
  const chartOptions = {
    layout: {
      background: { type: ColorType.Solid, color: '#ffffff' },
      textColor: '#334155',
      fontSize: 11,
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    },
    grid: {
      vertLines: { color: '#f1f5f9' },
      horzLines: { color: '#f1f5f9' }
    },
    rightPriceScale: {
      borderColor: '#e2e8f0',
      scaleMargins: { top: 0.12, bottom: 0.22 }
    },
    timeScale: {
      borderColor: '#e2e8f0',
      timeVisible: true,
      secondsVisible: false
    },
    crosshair: {
      vertLine: { color: '#0055aa', width: 1, style: 1 },
      horzLine: { color: '#0055aa', width: 1, style: 1 }
    }
  };

  // Build chart instance
  useEffect(() => {
    if (!chartContainerRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.remove();
      chartInstanceRef.current = null;
    }

    const chart = createChart(chartContainerRef.current, {
      ...chartOptions,
      width: chartContainerRef.current.clientWidth,
      height: isFullscreen ? window.innerHeight - 120 : height
    });

    // Add Volume Series at bottom
    const volumeSeries = chart.addHistogramSeries({
      color: '#cbd5e1',
      priceFormat: { type: 'volume' },
      priceScaleId: '', // Overlay scale
      scaleMargins: { top: 0.8, bottom: 0 }
    });
    volumeSeriesRef.current = volumeSeries;

    // Add Main Price Series based on chartType
    let series;
    if (chartType === 'candlestick') {
      series = chart.addCandlestickSeries({
        upColor: '#16a34a',
        downColor: '#dc2626',
        borderVisible: false,
        wickUpColor: '#16a34a',
        wickDownColor: '#dc2626'
      });
    } else if (chartType === 'line') {
      series = chart.addLineSeries({
        color: '#0055aa',
        lineWidth: 2
      });
    } else {
      series = chart.addAreaSeries({
        topColor: 'rgba(0, 85, 170, 0.4)',
        bottomColor: 'rgba(0, 85, 170, 0.02)',
        lineColor: '#0055aa',
        lineWidth: 2
      });
    }
    seriesRef.current = series;
    chartInstanceRef.current = chart;

    // Load initial historical bars and subscribe to realtime stream
    loadBarsAndSubscribe();

    const handleResize = () => {
      if (chartContainerRef.current && chartInstanceRef.current) {
        chartInstanceRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: isFullscreen ? window.innerHeight - 120 : height
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (subscriberUidRef.current && datafeedRef.current) {
        datafeedRef.current.unsubscribeBars(subscriberUidRef.current);
      }
      if (chartInstanceRef.current) {
        chartInstanceRef.current.remove();
        chartInstanceRef.current = null;
      }
    };
  }, [selectedSymbol, resolution, chartType, isFullscreen]);

  // Load history bars and wire real-time bar updater
  const loadBarsAndSubscribe = () => {
    setIsLoading(true);

    const symbolInfo = {
      name: selectedSymbol,
      ticker: selectedSymbol
    };

    const uid = `${selectedSymbol}_${resolution}_${Date.now()}`;
    subscriberUidRef.current = uid;

    datafeedRef.current.resolveSymbol(selectedSymbol, (resolvedInfo) => {
      datafeedRef.current.getBars(
        resolvedInfo,
        resolution,
        { countBack: 150 },
        (bars, meta) => {
          setIsLoading(false);
          if (bars && bars.length > 0 && seriesRef.current) {
            // Set historical data
            if (chartType === 'candlestick') {
              seriesRef.current.setData(bars);
            } else {
              seriesRef.current.setData(bars.map(b => ({ time: b.time, value: b.close })));
            }

            // Set volume data
            if (volumeSeriesRef.current) {
              volumeSeriesRef.current.setData(bars.map(b => ({
                time: b.time,
                value: b.volume || 10,
                color: b.close >= b.open ? 'rgba(22, 163, 74, 0.35)' : 'rgba(220, 38, 38, 0.35)'
              })));
            }

            if (chartInstanceRef.current) {
              chartInstanceRef.current.timeScale().fitContent();
            }

            // Set initial quote banner from last bar
            const lastBar = bars[bars.length - 1];
            setLiveQuote(prev => ({
              ...prev,
              last: lastBar.close,
              open: bars[0].open,
              high: Math.max(...bars.map(b => b.high)),
              low: Math.min(...bars.map(b => b.low)),
              change: lastBar.close - bars[0].open,
              changePercent: ((lastBar.close - bars[0].open) / bars[0].open) * 100
            }));
          }

          // Subscribe to live incoming ticks/bars (DOES NOT reload chart!)
          datafeedRef.current.subscribeBars(
            resolvedInfo,
            resolution,
            (realtimeBar) => {
              if (seriesRef.current) {
                // Real-time zero-reload candle tick update
                if (chartType === 'candlestick') {
                  seriesRef.current.update(realtimeBar);
                } else {
                  seriesRef.current.update({ time: realtimeBar.time, value: realtimeBar.close });
                }

                if (volumeSeriesRef.current) {
                  volumeSeriesRef.current.update({
                    time: realtimeBar.time,
                    value: realtimeBar.volume || 1,
                    color: realtimeBar.close >= realtimeBar.open ? 'rgba(22, 163, 74, 0.45)' : 'rgba(220, 38, 38, 0.45)'
                  });
                }
              }

              // Update banner stats in realtime
              setLiveQuote(prev => ({
                ...prev,
                last: realtimeBar.close,
                high: Math.max(prev?.high || realtimeBar.close, realtimeBar.high),
                low: Math.min(prev?.low || realtimeBar.close, realtimeBar.low)
              }));
            },
            uid,
            () => { /* reset cache needed */ }
          );
        },
        (error) => {
          setIsLoading(false);
          console.warn('[InteractiveChart] History load error:', error);
        }
      );
    }, (err) => {
      setIsLoading(false);
    });
  };

  // Also listen directly to raw socket tick for rapid quote display
  useEffect(() => {
    if (!socket) return;

    const handleTick = (tick) => {
      if (tick && tick.symbol === selectedSymbol) {
        setLiveQuote(tick);
      }
    };

    socket.on('market.tick', handleTick);
    return () => socket.off('market.tick', handleTick);
  }, [socket, selectedSymbol]);

  const currentSymMeta = POPULAR_SYMBOLS.find(s => s.symbol === selectedSymbol) || {
    symbol: selectedSymbol,
    name: selectedSymbol,
    type: 'Market',
    precision: 2
  };

  const isUp = (liveQuote?.change ?? 0) >= 0;

  return (
    <div style={{
      border: '1px solid #e2e8f0',
      borderRadius: '4px',
      overflow: 'hidden',
      backgroundColor: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
      position: isFullscreen ? 'fixed' : 'relative',
      top: isFullscreen ? 0 : 'auto',
      left: isFullscreen ? 0 : 'auto',
      width: isFullscreen ? '100vw' : '100%',
      height: isFullscreen ? '100vh' : 'auto',
      zIndex: isFullscreen ? 9999 : 'auto'
    }}>
      {/* 1. Real-time Instrument & Price Header */}
      <div style={{
        padding: '12px 18px',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        backgroundColor: '#f8fafc'
      }}>
        {/* Symbol Selector & Live Ticker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          {/* Symbol Select dropdown */}
          <div style={{ position: 'relative' }}>
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                fontSize: '15px',
                color: '#0f172a',
                padding: '5px 28px 5px 10px',
                borderRadius: '4px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                cursor: 'pointer',
                appearance: 'none',
                outline: 'none'
              }}
            >
              <optgroup label="Commodities & Metals">
                <option value="XAUUSD">GOLD / USD (XAUUSD)</option>
                <option value="XAGUSD">SILVER / USD (XAGUSD)</option>
                <option value="BRENT">BRENT CRUDE OIL</option>
              </optgroup>
              <optgroup label="Forex Major Pairs">
                <option value="EURUSD">EUR / USD (Euro)</option>
                <option value="GBPUSD">GBP / USD (Pound)</option>
                <option value="USDJPY">USD / JPY (Yen)</option>
                <option value="USDINR">USD / INR (Rupee)</option>
                <option value="AUDUSD">AUD / USD (Aussie)</option>
                <option value="USDCHF">USD / CHF (Swiss)</option>
                <option value="USDCAD">USD / CAD (Loonie)</option>
              </optgroup>
              <optgroup label="Indices">
                <option value="NIFTY50">NIFTY 50 (India)</option>
                <option value="SENSEX">SENSEX (BSE India)</option>
              </optgroup>
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: '8px', top: '10px', pointerEvents: 'none', color: '#64748b' }} />
          </div>

          {/* Asset Type Badge */}
          <span style={{
            fontSize: '10px',
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: '#e2e8f0',
            color: '#475569',
            textTransform: 'uppercase'
          }}>
            {currentSymMeta.type}
          </span>

          {/* Live Price Display */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '20px',
              fontWeight: 900,
              color: '#0f172a',
              letterSpacing: '-0.5px'
            }}>
              {liveQuote?.last !== undefined ? (
                liveQuote.last.toLocaleString(undefined, {
                  minimumFractionDigits: currentSymMeta.precision,
                  maximumFractionDigits: currentSymMeta.precision
                })
              ) : (
                'Loading...'
              )}
            </span>

            {liveQuote?.change !== undefined && (
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                fontWeight: 800,
                color: isUp ? '#16a34a' : '#dc2626',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px'
              }}>
                {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {isUp ? '+' : ''}{liveQuote.change.toFixed(currentSymMeta.precision)} ({isUp ? '+' : ''}{liveQuote.changePercent.toFixed(2)}%)
              </span>
            )}
          </div>

          {/* Bid / Ask Strip */}
          {liveQuote?.bid && liveQuote?.ask && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: '#64748b',
              paddingLeft: '10px',
              borderLeft: '1px solid #cbd5e1'
            }}>
              <span>BID: <strong style={{ color: '#0f172a' }}>{liveQuote.bid}</strong></span>
              <span>ASK: <strong style={{ color: '#0f172a' }}>{liveQuote.ask}</strong></span>
            </div>
          )}

          {/* Live Streaming Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '6px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#16a34a',
              boxShadow: '0 0 8px #16a34a'
            }} />
            <span style={{ fontSize: '10px', fontWeight: 800, color: '#16a34a', letterSpacing: '0.5px' }}>
              {dataMode === 'LIVE' ? 'LIVE STREAM' : 'DEMO REALTIME'}
            </span>
          </div>
        </div>

        {/* 2. Chart Controls: Timeframes, Chart Types & Fullscreen */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Timeframe buttons */}
          <div style={{
            display: 'flex',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '4px',
            padding: '2px'
          }}>
            {TIMEFRAMES.map(tf => (
              <button
                key={tf.resolution}
                onClick={() => setResolution(tf.resolution)}
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 8px',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  backgroundColor: resolution === tf.resolution ? '#000000' : 'transparent',
                  color: resolution === tf.resolution ? '#ffffff' : '#64748b',
                  transition: 'all 0.15s ease'
                }}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Chart Type Toggle */}
          <div style={{
            display: 'flex',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '4px',
            padding: '2px'
          }}>
            <button
              onClick={() => setChartType('candlestick')}
              style={{
                fontSize: '11px',
                padding: '4px 6px',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
                backgroundColor: chartType === 'candlestick' ? '#000000' : 'transparent',
                color: chartType === 'candlestick' ? '#ffffff' : '#64748b'
              }}
              title="Candlestick Chart"
            >
              <BarChart3 size={13} />
            </button>
            <button
              onClick={() => setChartType('line')}
              style={{
                fontSize: '11px',
                padding: '4px 6px',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
                backgroundColor: chartType === 'line' ? '#000000' : 'transparent',
                color: chartType === 'line' ? '#ffffff' : '#64748b'
              }}
              title="Line Chart"
            >
              <LineChart size={13} />
            </button>
            <button
              onClick={() => setChartType('area')}
              style={{
                fontSize: '11px',
                padding: '4px 6px',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
                backgroundColor: chartType === 'area' ? '#000000' : 'transparent',
                color: chartType === 'area' ? '#ffffff' : '#64748b'
              }}
              title="Area Chart"
            >
              <AreaChart size={13} />
            </button>
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            style={{
              padding: '5px 8px',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '4px',
              cursor: 'pointer',
              color: '#334155',
              display: 'flex',
              alignItems: 'center'
            }}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Chart'}
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div style={{ position: 'relative', width: '100%', flex: 1, minHeight: isFullscreen ? 'calc(100vh - 120px)' : `${height}px` }}>
        {isLoading && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.75)',
            zIndex: 10,
            gap: '8px',
            fontSize: '12px',
            fontWeight: 700,
            color: '#0055aa'
          }}>
            <RefreshCw size={16} className="animate-spin" />
            <span>Loading Real-time Chart Data ({selectedSymbol})...</span>
          </div>
        )}
        <div ref={chartContainerRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
