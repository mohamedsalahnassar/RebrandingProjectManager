import React from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { ProjectProvider } from './context/ProjectContext';
import {
  FiHome,
  FiGrid,
  FiUsers,
  FiCalendar,
  FiLayers,
  FiSettings,
  FiMenu,
  FiX,
  FiActivity,
  FiClock
} from 'react-icons/fi';
import { useState } from 'react';

// Module imports
import Dashboard from './modules/Dashboard/Dashboard';
import FeatureCatalog from './modules/FeatureCatalog/FeatureCatalog';
import FeatureStatus from './modules/FeatureStatus/FeatureStatus';
import Estimations from './modules/Estimations/Estimations';
import Assignments from './modules/Assignments/Assignments';
import TeamManager from './modules/TeamManager/TeamManager';
import ReleaseManager from './modules/ReleaseManager/ReleaseManager';
import Settings from './modules/Settings/Settings';

// Navigation items
const navItems = [
  { path: '/', icon: FiHome, label: 'Dashboard' },
  { path: '/features', icon: FiGrid, label: 'Features' },
  { path: '/status', icon: FiActivity, label: 'Status' },
  { path: '/estimations', icon: FiClock, label: 'Estimations' },
  { path: '/assignments', icon: FiLayers, label: 'Assignments' },
  { path: '/team', icon: FiUsers, label: 'Team' },
  { path: '/releases', icon: FiCalendar, label: 'Releases' },
  { path: '/settings', icon: FiSettings, label: 'Settings' },
];

// Get page title from path
const getPageTitle = (pathname) => {
  const item = navItems.find(item => item.path === pathname);
  if (item) return item.label;

  // Map routes to titles
  const titles = {
    '/': 'Dashboard',
    '/features': 'Features Catalog',
    '/status': 'Feature Status',
    '/estimations': 'Estimations',
    '/assignments': 'Assignments Matrix',
    '/team': 'Team Manager',
    '/releases': 'Release Manager',
    '/settings': 'Settings',
  };

  return titles[pathname] || 'Rebranding Project Manager';
};

export default function App() {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pageTitle = getPageTitle(location.pathname);

  return (
    <ProjectProvider>
      <div className="app-container">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : ''} ${mobileMenuOpen ? 'sidebar-mobile-open' : ''}`}>
          <div className="sidebar-header">
            <div className="sidebar-logo">
              <div className="logo-icon">RP</div>
              {!sidebarCollapsed && <span className="logo-text">Rebranding PM</span>}
            </div>
            <button
              className="sidebar-toggle btn btn-ghost btn-icon-sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <FiMenu size={18} />
            </button>
          </div>

          <nav className="sidebar-nav">
            {navItems.map(({ path, icon: Icon, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'nav-item-active' : ''}`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon size={20} className="nav-item-icon" />
                {!sidebarCollapsed && <span className="nav-item-label">{label}</span>}
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            {!sidebarCollapsed && (
              <div className="sidebar-version">
                v2.0.0
              </div>
            )}
          </div>
        </aside>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div
            className="mobile-overlay"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="main-content">
          {/* Header */}
          <header className="main-header">
            <button
              className="mobile-menu-btn btn btn-ghost btn-icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
            <h1 className="main-header-title">{pageTitle}</h1>
          </header>

          {/* Page Content */}
          <div className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/features" element={<FeatureCatalog />} />
              <Route path="/status" element={<FeatureStatus />} />
              <Route path="/estimations" element={<Estimations />} />
              <Route path="/assignments" element={<Assignments />} />
              <Route path="/team" element={<TeamManager />} />
              <Route path="/releases" element={<ReleaseManager />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </main>
      </div>
    </ProjectProvider>
  );
}
