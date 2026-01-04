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
    FiX
} from 'react-icons/fi';
import { useState } from 'react';

// Module imports
import Dashboard from './modules/Dashboard/Dashboard';
import FeatureCatalog from './modules/FeatureCatalog/FeatureCatalog';
import Assignments from './modules/Assignments/Assignments';
import TeamManager from './modules/TeamManager/TeamManager';
import ReleaseManager from './modules/ReleaseManager/ReleaseManager';
import Settings from './modules/Settings/Settings';

// Navigation items
const navItems = [
    { path: '/', icon: FiHome, label: 'Dashboard' },
    { path: '/features', icon: FiGrid, label: 'Features' },
    { path: '/assignments', icon: FiLayers, label: 'Assignments' },
    { path: '/team', icon: FiUsers, label: 'Team' },
    { path: '/releases', icon: FiCalendar, label: 'Releases' },
    { path: '/settings', icon: FiSettings, label: 'Settings' },
];

function AppContent() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();

    // Get current page title
    const currentNavItem = navItems.find(item => item.path === location.pathname);
    const pageTitle = currentNavItem?.label || 'Dashboard';

    return (
        <div className="app-layout">
            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
                {/* Logo */}
                <div className="sidebar-header">
                    <div className="logo">
                        <div className="logo-icon">
                            <FiLayers size={24} />
                        </div>
                        {sidebarOpen && (
                            <div className="logo-text">
                                <span className="logo-title">Rebranding</span>
                                <span className="logo-subtitle">Project Manager</span>
                            </div>
                        )}
                    </div>
                    <button
                        className="sidebar-toggle"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                    >
                        {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `nav-item ${isActive ? 'nav-item-active' : ''}`
                            }
                            title={item.label}
                        >
                            <item.icon size={20} className="nav-icon" />
                            {sidebarOpen && <span className="nav-label">{item.label}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer */}
                {sidebarOpen && (
                    <div className="sidebar-footer">
                        <div className="sidebar-footer-text">
                            <span className="text-muted text-xs">Version 1.0.0</span>
                        </div>
                    </div>
                )}
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {/* Header */}
                <header className="page-header">
                    <h1 className="page-title">{pageTitle}</h1>
                </header>

                {/* Page Content */}
                <div className="page-content">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/features" element={<FeatureCatalog />} />
                        <Route path="/assignments" element={<Assignments />} />
                        <Route path="/team" element={<TeamManager />} />
                        <Route path="/releases" element={<ReleaseManager />} />
                        <Route path="/settings" element={<Settings />} />
                    </Routes>
                </div>
            </main>
        </div>
    );
}

function App() {
    return (
        <ProjectProvider>
            <AppContent />
        </ProjectProvider>
    );
}

// App Layout Styles (added to index.css would be cleaner, but keeping here for now)
const styles = `
  .app-layout {
    display: flex;
    min-height: 100vh;
  }
  
  /* Sidebar */
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    background: var(--bg-glass);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-right: 1px solid var(--border-glass);
    display: flex;
    flex-direction: column;
    z-index: var(--z-sticky);
    transition: width var(--transition-slow) ease;
  }
  
  .sidebar-open {
    width: var(--sidebar-width);
  }
  
  .sidebar-collapsed {
    width: var(--sidebar-collapsed-width);
  }
  
  .sidebar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--spacing-4);
    border-bottom: 1px solid var(--border-glass);
    min-height: 72px;
  }
  
  .logo {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
  }
  
  .logo-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
    border-radius: var(--radius-lg);
    color: white;
    flex-shrink: 0;
  }
  
  .logo-text {
    display: flex;
    flex-direction: column;
  }
  
  .logo-title {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    line-height: 1.2;
  }
  
  .logo-subtitle {
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
    line-height: 1.2;
  }
  
  .sidebar-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: transparent;
    border: none;
    border-radius: var(--radius-md);
    color: var(--text-secondary);
    cursor: pointer;
    transition: all var(--transition-base);
  }
  
  .sidebar-toggle:hover {
    background: var(--bg-glass-hover);
    color: var(--text-primary);
  }
  
  .sidebar-nav {
    flex: 1;
    padding: var(--spacing-4);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    overflow-y: auto;
  }
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-3) var(--spacing-4);
    border-radius: var(--radius-lg);
    color: var(--text-secondary);
    text-decoration: none;
    transition: all var(--transition-base);
    white-space: nowrap;
  }
  
  .nav-item:hover {
    background: var(--bg-glass-hover);
    color: var(--text-primary);
  }
  
  .nav-item-active {
    background: var(--color-primary-glow);
    color: var(--color-primary-light);
    border: 1px solid var(--border-primary);
  }
  
  .nav-item-active:hover {
    background: var(--color-primary-glow);
    color: var(--color-primary-light);
  }
  
  .nav-icon {
    flex-shrink: 0;
  }
  
  .nav-label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }
  
  .sidebar-footer {
    padding: var(--spacing-4);
    border-top: 1px solid var(--border-glass);
  }
  
  .sidebar-footer-text {
    text-align: center;
  }
  
  /* Main Content */
  .main-content {
    flex: 1;
    margin-left: var(--sidebar-width);
    min-height: 100vh;
    transition: margin-left var(--transition-slow) ease;
  }
  
  .sidebar-collapsed ~ .main-content,
  .sidebar-collapsed + .main-content {
    margin-left: var(--sidebar-collapsed-width);
  }
  
  .page-header {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--spacing-4) var(--spacing-6);
    background: var(--bg-glass);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border-glass);
    min-height: 72px;
  }
  
  .page-title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }
  
  .page-content {
    padding: var(--spacing-6);
    animation: fadeIn var(--transition-base) ease-out;
  }
  
  /* Responsive */
  @media (max-width: 768px) {
    .sidebar {
      transform: translateX(-100%);
    }
    
    .sidebar-open {
      transform: translateX(0);
    }
    
    .main-content {
      margin-left: 0;
    }
  }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);

export default App;
