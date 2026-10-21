import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import { useTerminal } from '../context/TerminalContext.jsx';
import { BarChart3, LineChart } from 'lucide-react';

export default function InteractiveChart({ symbol = 'NIFTY50' }) {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const { theme, marketQuotes } = useTerminal();

  const [chartType, setChartType] = useState('candlestick');
  const [timeRange, setTimeRange] = useState('1M');

  const instrument = marketQuotes.find(m => m.symbol === symbol) || marketQuotes[0];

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

    if (data.length > 0 && basePrice) {
      data[data.length - 1].close = basePrice;
      data[data.length - 1].value = basePrice;
    }

    return data;
  };

  useEffect(() => {
    if (!chartContainerRef.current) return;

    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const isDark = theme === 'dark';
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#101216' : '#ffffff' },
        textColor: isDark ? '#94a3b8' : '#334155',
        fontSize: 11,
        fontFamily: 'var(--font-sans)'
      },
      grid: {
        vertLines: { color: isDark ? '#1a1d24' : '#f0f2f5' },
        horzLines: { color: isDark ? '#1a1d24' : '#f0f2f5' }
      },
      rightPriceScale: {
        borderColor: isDark ? '#2a2d36' : '#e2e8f0',
        scaleMargins: { top: 0.1, bottom: 0.1 }
      },
      timeScale: {
        borderColor: isDark ? '#2a2d36' : '#e2e8f0',
        timeVisible: true,
        secondsVisible: false
      },
      crosshair: {
        vertLine: { color: '#0055aa', width: 1, style: 1 },
        horzLine: { color: '#0055aa', width: 1, style: 1 }
      },
      width: chartContainerRef.current.clientWidth,
      height: 280
    });

    const daysCount = timeRange === '1D' ? 5 : timeRange === '5D' ? 10 : timeRange === '1M' ? 30 : timeRange === '6M' ? 120 : 250;
    const data = generateChartData(instrument?.price || 100, daysCount);

    if (chartType === 'candlestick') {
      const candlestickSeries = chart.addCandlestickSeries({
        upColor: '#00873c',
        downColor: '#d32f2f',
        borderVisible: false,
        wickUpColor: '#00873c',
        wickDownColor: '#d32f2f'
      });
      candlestickSeries.setData(data);
      seriesRef.current = candlestickSeries;
    } else {
      const lineSeries = chart.addLineSeries({
        color: '#0055aa',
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
    <div style={{
      border: '1px solid var(--border-subtle)',
      borderRadius: '4px',
      overflow: 'hidden',
      backgroundColor: 'var(--bg-surface)',
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header Bar */}
      <div style={{
        padding: '10px 16px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        backgroundColor: 'var(--bg-surface-alt)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontWeight: 900, fontSize: '15px', color: 'var(--text-primary)' }}>
            {instrument?.symbol}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {instrument?.name} ({instrument?.exchange})
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '15px',
            fontWeight: 800,
            color: 'var(--text-primary)',
            marginLeft: '6px'
          }}>
            {instrument?.price?.toLocaleString(undefined, {
              minimumFractionDigits: instrument?.category === 'Forex' ? 4 : 2
            })}
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            fontWeight: 700,
            color: isUp ? 'var(--color-green)' : 'var(--color-red)'
          }}>
            {isUp ? '▲' : '▼'} {instrument?.change} ({Math.abs(instrument?.changePercent || 0).toFixed(2)}%)
          </span>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ display: 'flex', gap: '2px' }}>
            {['1D', '5D', '1M', '6M', '1Y'].map(t => (
              <button
                key={t}
                onClick={() => setTimeRange(t)}
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '2px',
                  backgroundColor: timeRange === t ? '#000000' : 'transparent',
                  color: timeRange === t ? '#ffffff' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer'
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '2px', marginLeft: '6px' }}>
            <button
              onClick={() => setChartType('candlestick')}
              style={{
                fontSize: '11px',
                padding: '3px 6px',
                borderRadius: '2px',
                backgroundColor: chartType === 'candlestick' ? 'var(--bg-surface)' : 'transparent',
                border: '1px solid var(--border-subtle)',
                cursor: 'pointer'
              }}
              title="Candlestick Chart"
            >
              <BarChart3 size={13} />
            </button>
            <button
              onClick={() => setChartType('line')}
              style={{
                fontSize: '11px',
                padding: '3px 6px',
                borderRadius: '2px',
                backgroundColor: chartType === 'line' ? 'var(--bg-surface)' : 'transparent',
                border: '1px solid var(--border-subtle)',
                cursor: 'pointer'
              }}
              title="Line Chart"
            >
              <LineChart size={13} />
            </button>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', width: '100%', minHeight: '280px', flex: 1 }}>
        <div ref={chartContainerRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
