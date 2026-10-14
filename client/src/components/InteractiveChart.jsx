import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import { useTerminal } from '../context/TerminalContext.jsx';
import { BarChart3, LineChart, TrendingUp, TrendingDown, Maximize2 } from 'lucide-react';

export default function InteractiveChart({ symbol = 'NIFTY50' }) {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const { theme, marketQuotes } = useTerminal();

  const [chartType, setChartType] = useState('candlestick'); // 'candlestick' | 'line'
  const [timeRange, setTimeRange] = useState('1M'); // '1D', '5D', '1M', '6M', '1Y'

  const instrument = marketQuotes.find(m => m.symbol === symbol) || marketQuotes[0];

  // Generate realistic OHLC historical bar series anchored around instrument's actual price
  const generateChartData = (basePrice, days = 30) => {
    const data = [];
    let current = basePrice * 0.95;
    const now = new Date();
    
    for (let i = days; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const volatility = basePrice * 0.008;
      const change = (Math.random() - 0.48) * volatility;
      const open = current;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * volatility * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * 0.5;
      
      data.push({
        time: dateStr,
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        value: parseFloat(close.toFixed(2))
      });

      current = close;
    }

    // Set last close to current price
    if (data.length > 0 && basePrice) {
      data[data.length - 1].close = basePrice;
      data[data.length - 1].value = basePrice;
    }

    return data;
  };

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Clean up old chart
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const isDark = theme === 'dark';
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#141923' : '#ffffff' },
        textColor: isDark ? '#94a3b8' : '#334155',
        fontSize: 11,
        fontFamily: 'var(--font-sans)'
      },
      grid: {
        vertLines: { color: isDark ? '#1f293d' : '#f1f5f9' },
        horzLines: { color: isDark ? '#1f293d' : '#f1f5f9' }
      },
      rightPriceScale: {
        borderColor: isDark ? '#242e42' : '#cbd5e1',
        scaleMargins: { top: 0.1, bottom: 0.1 }
      },
      timeScale: {
        borderColor: isDark ? '#242e42' : '#cbd5e1',
        timeVisible: true,
        secondsVisible: false
      },
      crosshair: {
        vertLine: { color: '#38bdf8', width: 1, style: 1 },
        horzLine: { color: '#38bdf8', width: 1, style: 1 }
      },
      width: chartContainerRef.current.clientWidth,
      height: 280
    });

    const daysCount = timeRange === '1D' ? 5 : timeRange === '5D' ? 10 : timeRange === '1M' ? 30 : timeRange === '6M' ? 120 : 250;
    const data = generateChartData(instrument?.price || 100, daysCount);

    if (chartType === 'candlestick') {
      const candlestickSeries = chart.addCandlestickSeries({
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderVisible: false,
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444'
      });
      candlestickSeries.setData(data);
      seriesRef.current = candlestickSeries;
    } else {
      const lineSeries = chart.addLineSeries({
        color: '#2563eb',
        lineWidth: 2
      });
      lineSeries.setData(data.map(d => ({ time: d.time, value: d.close })));
      seriesRef.current = lineSeries;
    }

    chart.timeScale().fitContent();
    chartRef.current = chart;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [theme, chartType, timeRange, symbol, instrument?.price]);

  const isUp = (instrument?.change || 0) >= 0;

  return (
    <div className="panel-card" style={{ height: '100%' }}>
      {/* Chart Header Bar */}
      <div className="panel-header" style={{ flexWrap: 'wrap', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 800, fontSize: '13px', color: 'var(--text-primary)' }}>
            {instrument?.symbol}
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            {instrument?.name} ({instrument?.exchange})
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '13px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginLeft: '4px'
          }}>
            {instrument?.price?.toLocaleString(undefined, {
              minimumFractionDigits: instrument?.category === 'Forex' ? 4 : 2
            })}
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            fontWeight: 600,
            color: isUp ? 'var(--color-green)' : 'var(--color-red)'
          }}>
            {isUp ? '+' : ''}{instrument?.change} ({isUp ? '+' : ''}{instrument?.changePercent?.toFixed(2)}%)
          </span>
        </div>

        {/* Controls: Type and Timeframe */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {/* Timeframe */}
          <div style={{ display: 'flex', gap: '2px' }}>
            {['1D', '5D', '1M', '6M', '1Y'].map(t => (
              <button
                key={t}
                onClick={() => setTimeRange(t)}
                style={{
                  fontSize: '10px',
                  padding: '1px 5px',
                  backgroundColor: timeRange === t ? 'var(--accent-primary)' : 'transparent',
                  color: timeRange === t ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Line vs Candle */}
          <div style={{ display: 'flex', gap: '2px', marginLeft: '4px' }}>
            <button
              onClick={() => setChartType('candlestick')}
              style={{
                fontSize: '10px',
                padding: '2px 4px',
                backgroundColor: chartType === 'candlestick' ? 'var(--bg-table-selected)' : 'transparent'
              }}
              title="Candlestick Chart"
            >
              <BarChart3 size={12} />
            </button>
            <button
              onClick={() => setChartType('line')}
              style={{
                fontSize: '10px',
                padding: '2px 4px',
                backgroundColor: chartType === 'line' ? 'var(--bg-table-selected)' : 'transparent'
              }}
              title="Line Chart"
            >
              <LineChart size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div style={{ position: 'relative', width: '100%', minHeight: '280px', flex: 1 }}>
        <div ref={chartContainerRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
