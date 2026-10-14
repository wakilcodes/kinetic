import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTerminal } from '../context/TerminalContext.jsx';
import {
  LayoutDashboard,
  Newspaper,
  CalendarDays,
  TrendingUp,
  Globe2,
  Landmark,
  Building2,
  Cpu,
  Star,
  Bell,
  Settings
} from 'lucide-react';

export default function SubNav() {
  const { watchlist, alerts, calendarEvents } = useTerminal();

  // Count high impact events upcoming today
  const highImpactCount = calendarEvents.filter(e => e.impact === 'high').length;
  const alertCount = alerts.length;
  const watchlistCount = watchlist.length;

  const NAV_ITEMS = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/news', label: 'News Wire', icon: Newspaper },
    { to: '/calendar', label: 'Economic Calendar', icon: CalendarDays, badge: highImpactCount > 0 ? highImpactCount : null, badgeColor: 'var(--impact-high)' },
    { to: '/markets', label: 'Markets & Scanner', icon: TrendingUp },
    { to: '/geopolitics', label: 'Geopolitics', icon: Globe2 },
    { to: '/india-economy', label: 'India Economy', icon: Landmark },
    { to: '/companies', label: 'Companies & Earnings', icon: Building2 },
    { to: '/impact-intelligence', label: 'Market Impact AI', icon: Cpu },
    { to: '/watchlist', label: 'Watchlist', icon: Star, badge: watchlistCount > 0 ? watchlistCount : null },
    { to: '/alerts', label: 'Alerts', icon: Bell, badge: alertCount > 0 ? alertCount : null },
    { to: '/settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav style={{
      backgroundColor: 'var(--bg-subnav)',
      borderBottom: '1px solid var(--border-subtle)',
      display: 'flex',
      alignItems: 'center',
      overflowX: 'auto',
      whiteSpace: 'nowrap',
      padding: '0 8px',
      gap: '2px',
      fontSize: 'var(--font-size-xs)'
    }}>
      {NAV_ITEMS.map(item => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 9px',
              color: isActive ? '#ffffff' : '#94a3b8',
              backgroundColor: isActive ? 'var(--bg-subnav-active)' : 'transparent',
              borderBottom: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
              fontWeight: isActive ? 600 : 400,
              textDecoration: 'none',
              transition: 'all 0.1s ease',
              letterSpacing: '0.2px'
            })}
          >
            <Icon size={12} />
            <span>{item.label}</span>
            {item.badge !== null && item.badge !== undefined && (
              <span style={{
                backgroundColor: item.badgeColor || 'var(--border-strong)',
                color: '#ffffff',
                fontSize: '9px',
                fontWeight: 700,
                borderRadius: '8px',
                padding: '0 4px',
                minWidth: '14px',
                textAlign: 'center',
                lineHeight: '13px'
              }}>
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
