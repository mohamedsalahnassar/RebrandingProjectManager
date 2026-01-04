import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    IoGrid,
    IoList,
    IoCheckmarkCircle,
    IoCalendar,
    IoPeople,
    IoRocket,
    IoCalculator,
    IoSettings
} from 'react-icons/io5';

const navItems = [
    { path: '/', icon: IoGrid, label: 'Dashboard' },
    { path: '/features', icon: IoList, label: 'Features Catalog' },
    { path: '/status', icon: IoCheckmarkCircle, label: 'Feature Status' },
    { path: '/assignments', icon: IoCalendar, label: 'Assignments' },
    { path: '/team', icon: IoPeople, label: 'Team Manager' },
    { path: '/releases', icon: IoRocket, label: 'Releases' },
    { path: '/estimations', icon: IoCalculator, label: 'Estimations' },
    { path: '/settings', icon: IoSettings, label: 'Settings' },
];

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">
                    <span>R</span>
                </div>
                <span className="sidebar-logo-text">Rebranding PM</span>
            </div>

            <nav className="sidebar-nav">
                {navItems.map(({ path, icon: Icon, label }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                            `sidebar-nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <Icon />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div style={{
                marginTop: 'auto',
                paddingTop: 'var(--spacing-lg)',
                borderTop: '1px solid var(--color-border)',
                fontSize: '0.75rem',
                color: 'var(--color-text-muted)'
            }}>
                <div>Emirates NBD</div>
                <div>Rebranding Migration v1.0</div>
            </div>
        </aside>
    );
}
