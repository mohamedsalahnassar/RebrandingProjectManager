import React from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { IoSettings, IoNotifications, IoPerson } from 'react-icons/io5';

import Dashboard from './modules/Dashboard/Dashboard';
import FeaturesCatalog from './modules/FeaturesCatalog/FeaturesCatalog';
import FeatureStatus from './modules/FeatureStatus/FeatureStatus';
import Assignments from './modules/Assignments/Assignments';
import TeamManager from './modules/TeamManager/TeamManager';
import ReleaseManager from './modules/ReleaseManager/ReleaseManager';
import Estimations from './modules/Estimations/Estimations';
import Settings from './modules/Settings/Settings';

const navItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/features', label: 'Features' },
    { path: '/status', label: 'Status' },
    { path: '/assignments', label: 'Assignments' },
    { path: '/team', label: 'Team' },
    { path: '/releases', label: 'Releases' },
    { path: '/estimations', label: 'Estimations' },
    { path: '/settings', label: 'Settings' },
];

export default function App() {
    const location = useLocation();

    return (
        <div className="app-layout">
            {/* Top Header */}
            <header className="top-header">
                {/* Logo */}
                <div className="header-logo">
                    <span className="header-logo-text">Rebranding Manager</span>
                </div>

                {/* Navigation */}
                <nav className="top-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `top-nav-link ${isActive ? 'active' : ''}`
                            }
                            end={item.path === '/'}
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                {/* Actions */}
                <div className="header-actions">
                    <button className="header-action-btn" title="Settings">
                        <IoSettings size={20} />
                    </button>
                    <button className="header-action-btn" title="Notifications">
                        <IoNotifications size={20} />
                    </button>
                    <button className="header-action-btn" title="Profile">
                        <IoPerson size={20} />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="main-content">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/features" element={<FeaturesCatalog />} />
                    <Route path="/status" element={<FeatureStatus />} />
                    <Route path="/assignments" element={<Assignments />} />
                    <Route path="/team" element={<TeamManager />} />
                    <Route path="/releases" element={<ReleaseManager />} />
                    <Route path="/estimations" element={<Estimations />} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
            </main>
        </div>
    );
}
