import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TerminalProvider } from './context/TerminalContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import MainLayout from './layouts/MainLayout.jsx';

import DashboardPage from './pages/DashboardPage.jsx';
import NewsPage from './pages/NewsPage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import MarketsPage from './pages/MarketsPage.jsx';
import GeopoliticsPage from './pages/GeopoliticsPage.jsx';
import IndiaEconomyPage from './pages/IndiaEconomyPage.jsx';
import CompaniesPage from './pages/CompaniesPage.jsx';
import ImpactIntelligencePage from './pages/ImpactIntelligencePage.jsx';
import WatchlistPage from './pages/WatchlistPage.jsx';
import AlertsPage from './pages/AlertsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <TerminalProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="news" element={<NewsPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="markets" element={<MarketsPage />} />
              <Route path="geopolitics" element={<GeopoliticsPage />} />
              <Route path="india-economy" element={<IndiaEconomyPage />} />
              <Route path="companies" element={<CompaniesPage />} />
              <Route path="impact-intelligence" element={<ImpactIntelligencePage />} />
              <Route path="watchlist" element={<WatchlistPage />} />
              <Route path="alerts" element={<AlertsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="auth" element={<SettingsPage />} />
              <Route path="*" element={<DashboardPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TerminalProvider>
    </AuthProvider>
  );
}
