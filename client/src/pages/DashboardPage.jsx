import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import EconomicCalendarTable from '../components/EconomicCalendarTable.jsx';
import NewsWireTable from '../components/NewsWireTable.jsx';
import InteractiveChart from '../components/InteractiveChart.jsx';
import MarketScannerTable from '../components/MarketScannerTable.jsx';
import IndiaMacroSnapshot from '../components/IndiaMacroSnapshot.jsx';
import {
  CalendarDays,
  Newspaper,
  TrendingUp,
  Globe,
  Sliders,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { calendarEvents, newsFeed, dataMode } = useTerminal();
  const navigate = useNavigate();

  const [activeChartSymbol, setActiveChartSymbol] = useState('NIFTY50');
  const [visiblePanels, setVisiblePanels] = useState({
    calendar: true,
    news: true,
    chart: true,
    scanner: true,
    macro: true,
    geopolitics: true
  });
  const [showPanelConfig, setShowPanelConfig] = useState(false);

  const togglePanel = (key) => {
    setVisiblePanels(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Dashboard Control Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '6px',
        padding: '3px 4px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 800, fontSize: '13px', color: 'var(--text-primary)' }}>
            INSTITUTIONAL OVERVIEW
          </span>
          <span style={{
            fontSize: '10px',
            padding: '1px 5px',
            backgroundColor: dataMode === 'LIVE' ? 'rgba(34,197,94,0.15)' : 'rgba(168,85,247,0.15)',
            color: dataMode === 'LIVE' ? 'var(--color-green)' : '#9333ea',
            border: '1px solid currentColor',
            borderRadius: '2px',
            fontWeight: 700
          }}>
            {dataMode === 'LIVE' ? '● LIVE INGESTION' : '● VERIFIED SAMPLE DATA'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            onClick={() => setShowPanelConfig(!showPanelConfig)}
            style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <Sliders size={11} />
            <span>Panels ({Object.values(visiblePanels).filter(Boolean).length}/6)</span>
          </button>
        </div>
      </div>

      {/* Config Drawer if open */}
      {showPanelConfig && (
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-sm)',
          padding: '6px 10px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11px'
        }}>
          <span style={{ fontWeight: 700, color: 'var(--text-muted)' }}>TOGGLE PANELS:</span>
          {Object.entries(visiblePanels).map(([key, val]) => (
            <button
              key={key}
              onClick={() => togglePanel(key)}
              style={{
                fontSize: '10px',
                padding: '2px 6px',
                backgroundColor: val ? 'var(--bg-table-selected)' : 'var(--bg-surface)',
                color: val ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: val ? 700 : 400
              }}
            >
              {val ? <Eye size={10} /> : <EyeOff size={10} />}
              <span style={{ textTransform: 'capitalize' }}>{key}</span>
            </button>
          ))}
        </div>
      )}

      {/* Top Section: India Macro Cockpit */}
      {visiblePanels.macro && <IndiaMacroSnapshot />}

      {/* Main Grid: 2 Columns */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))',
        gap: '8px',
        alignItems: 'start'
      }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* Economic Calendar Panel */}
          {visiblePanels.calendar && (
            <div className="panel-card">
              <div className="panel-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CalendarDays size={13} style={{ color: 'var(--accent-primary)' }} />
                  <span>TODAY’S ECONOMIC CALENDAR RELEASES</span>
                </div>
                <button
                  onClick={() => navigate('/calendar')}
                  style={{ fontSize: '10px', border: 'none', background: 'transparent', color: 'var(--accent-primary)' }}
                >
                  Full Calendar &rarr;
                </button>
              </div>
              <div className="panel-content" style={{ padding: '4px' }}>
                <EconomicCalendarTable limit={6} hideFilters={true} />
              </div>
            </div>
          )}

          {/* Interactive Chart Panel */}
          {visiblePanels.chart && (
            <div style={{ minHeight: '320px' }}>
              <InteractiveChart symbol={activeChartSymbol} />
            </div>
          )}
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* Breaking News Wire */}
          {visiblePanels.news && (
            <div className="panel-card">
              <div className="panel-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Newspaper size={13} style={{ color: 'var(--impact-high)' }} />
                  <span>BREAKING FINANCIAL & GEOPOLITICAL WIRE</span>
                </div>
                <button
                  onClick={() => navigate('/news')}
                  style={{ fontSize: '10px', border: 'none', background: 'transparent', color: 'var(--accent-primary)' }}
                >
                  News Terminal &rarr;
                </button>
              </div>
              <div className="panel-content" style={{ padding: '4px' }}>
                <NewsWireTable limit={6} compact={true} />
              </div>
            </div>
          )}

          {/* Market Scanner Quick Panel */}
          {visiblePanels.scanner && (
            <div className="panel-card">
              <div className="panel-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <TrendingUp size={13} style={{ color: 'var(--color-green)' }} />
                  <span>GLOBAL & DOMESTIC MARKET SCANNER</span>
                </div>
                <button
                  onClick={() => navigate('/markets')}
                  style={{ fontSize: '10px', border: 'none', background: 'transparent', color: 'var(--accent-primary)' }}
                >
                  All Markets &rarr;
                </button>
              </div>
              <div className="panel-content" style={{ padding: '4px' }}>
                <MarketScannerTable
                  onSelectSymbol={(sym) => setActiveChartSymbol(sym)}
                  selectedSymbol={activeChartSymbol}
                  limit={6}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
