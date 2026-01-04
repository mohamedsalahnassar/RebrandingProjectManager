import React from 'react';
import { useState, useRef } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import { exportData, importData } from '../../utils/migrations';
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiDownload,
    FiUpload,
    FiRefreshCw,
    FiLayers,
    FiGrid,
    FiExternalLink,
    FiSettings,
    FiDatabase,
    FiCalendar
} from 'react-icons/fi';
import { format, parseISO } from 'date-fns';
import './Settings.css';

// Preset colors for modules
const PRESET_COLORS = [
    '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444',
    '#06b6d4', '#ec4899', '#14b8a6', '#f97316', '#6366f1',
];

export default function Settings() {
    const { state, actions } = useProject();
    const { modules, apps } = state;

    const [activeTab, setActiveTab] = useState('general');
    const fileInputRef = useRef(null);

    // Module modal state
    const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
    const [editingModule, setEditingModule] = useState(null);
    const [moduleFormData, setModuleFormData] = useState({
        name: '',
        icon: 'FiLayers',
        color: '#3b82f6',
        designLink: '',
        startDate: '',
        endDate: '',
    });

    // App modal state
    const [isAppModalOpen, setIsAppModalOpen] = useState(false);
    const [editingApp, setEditingApp] = useState(null);
    const [appFormData, setAppFormData] = useState({
        key: '',
        label: '',
    });

    // Module handlers
    const handleAddModule = () => {
        setEditingModule(null);
        const today = new Date().toISOString().split('T')[0];
        const twoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        setModuleFormData({
            name: '',
            icon: 'FiLayers',
            color: PRESET_COLORS[modules.length % PRESET_COLORS.length],
            designLink: '',
            startDate: today,
            endDate: twoWeeks,
        });
        setIsModuleModalOpen(true);
    };

    const handleEditModule = (module) => {
        setEditingModule(module);
        setModuleFormData({
            name: module.name,
            icon: module.icon || 'FiLayers',
            color: module.color,
            designLink: module.designLink || '',
            startDate: module.startDate || '',
            endDate: module.endDate || '',
        });
        setIsModuleModalOpen(true);
    };

    const handleDeleteModule = (module) => {
        if (window.confirm(`Delete "${module.name}"? This will also remove all associated features and assignments.`)) {
            actions.deleteModule(module.id);
        }
    };

    const handleSaveModule = (e) => {
        e.preventDefault();
        if (!moduleFormData.name.trim()) return;

        if (editingModule) {
            actions.updateModule({
                id: editingModule.id,
                ...moduleFormData,
                name: moduleFormData.name.trim(),
            });
        } else {
            actions.addModule({
                ...moduleFormData,
                name: moduleFormData.name.trim(),
            });
        }

        setIsModuleModalOpen(false);
    };

    // App handlers
    const handleAddApp = () => {
        setEditingApp(null);
        setAppFormData({ key: '', label: '' });
        setIsAppModalOpen(true);
    };

    const handleEditApp = (app) => {
        setEditingApp(app);
        setAppFormData({ key: app.key, label: app.label });
        setIsAppModalOpen(true);
    };

    const handleDeleteApp = (app) => {
        if (window.confirm(`Delete "${app.label}"? This will remove availability tracking for this app from all features.`)) {
            actions.deleteApp(app.key);
        }
    };

    const handleSaveApp = (e) => {
        e.preventDefault();
        if (!appFormData.key.trim() || !appFormData.label.trim()) return;

        const key = appFormData.key.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');

        if (editingApp) {
            actions.updateApp(editingApp.key, { key, label: appFormData.label.trim() });
        } else {
            if (apps.some(a => a.key === key)) {
                alert('An app with this key already exists.');
                return;
            }
            actions.addApp({ key, label: appFormData.label.trim() });
        }

        setIsAppModalOpen(false);
    };

    // Data management handlers
    const handleExport = () => {
        exportData();
    };

    const handleImport = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = importData(event.target.result);
            if (result.success) {
                actions.setData(result.data);
                alert('Data imported successfully!');
            } else {
                alert(`Import failed: ${result.error}`);
            }
        };
        reader.readAsText(file);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleReset = () => {
        if (window.confirm('Are you sure you want to reset all data to defaults? This cannot be undone.')) {
            if (window.confirm('This will delete all your current data. Are you absolutely sure?')) {
                actions.resetData();
                alert('Data reset to defaults!');
            }
        }
    };

    return (
        <div className="settings animate-fade-in">
            {/* Tabs */}
            <div className="tabs settings-tabs">
                <button
                    className={`tab ${activeTab === 'general' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('general')}
                >
                    <FiSettings size={16} style={{ marginRight: '8px' }} />
                    General Configuration
                </button>
                <button
                    className={`tab ${activeTab === 'data' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('data')}
                >
                    <FiDatabase size={16} style={{ marginRight: '8px' }} />
                    Data Management
                </button>
            </div>

            {/* Tab Content */}
            <div className="settings-content">
                {activeTab === 'general' && (
                    <>
                        {/* Modules Section */}
                        <div className="glass-panel card settings-section">
                            <div className="settings-section-header">
                                <div>
                                    <h3 className="settings-section-title">
                                        <FiLayers />
                                        Modules
                                    </h3>
                                    <p className="settings-section-subtitle">
                                        Manage project modules with schedule dates for assignment availability
                                    </p>
                                </div>
                                <button className="btn btn-primary btn-sm" onClick={handleAddModule}>
                                    <FiPlus size={16} />
                                    Add Module
                                </button>
                            </div>

                            {modules.length > 0 ? (
                                <div className="settings-items">
                                    {modules.map(module => (
                                        <div key={module.id} className="settings-item">
                                            <div
                                                className="settings-item-icon"
                                                style={{
                                                    backgroundColor: `${module.color}20`,
                                                    color: module.color
                                                }}
                                            >
                                                <FiLayers />
                                            </div>
                                            <div className="settings-item-info">
                                                <div className="settings-item-name">{module.name}</div>
                                                <div className="settings-item-meta">
                                                    <FiCalendar size={12} />
                                                    {module.startDate && module.endDate ? (
                                                        <span>
                                                            {format(parseISO(module.startDate), 'MMM d')} – {format(parseISO(module.endDate), 'MMM d, yyyy')}
                                                        </span>
                                                    ) : (
                                                        <span style={{ fontStyle: 'italic' }}>No schedule</span>
                                                    )}
                                                    {module.designLink && (
                                                        <>
                                                            <span>•</span>
                                                            <a
                                                                href={module.designLink}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                                                            >
                                                                <FiExternalLink size={12} />
                                                                Design
                                                            </a>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="settings-item-actions">
                                                <button
                                                    className="btn btn-ghost btn-icon-sm"
                                                    onClick={() => handleEditModule(module)}
                                                    title="Edit"
                                                >
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button
                                                    className="btn btn-ghost btn-icon-sm"
                                                    onClick={() => handleDeleteModule(module)}
                                                    title="Delete"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state settings-empty">
                                    <FiLayers className="empty-state-icon" />
                                    <h3 className="empty-state-title">No modules yet</h3>
                                    <p className="empty-state-text">Add modules to organize your features</p>
                                    <button className="btn btn-primary mt-4" onClick={handleAddModule}>
                                        <FiPlus size={18} />
                                        Add Module
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Apps Section */}
                        <div className="glass-panel card settings-section">
                            <div className="settings-section-header">
                                <div>
                                    <h3 className="settings-section-title">
                                        <FiGrid />
                                        Apps
                                    </h3>
                                    <p className="settings-section-subtitle">
                                        Manage target applications for feature availability tracking
                                    </p>
                                </div>
                                <button className="btn btn-primary btn-sm" onClick={handleAddApp}>
                                    <FiPlus size={16} />
                                    Add App
                                </button>
                            </div>

                            {apps.length > 0 ? (
                                <div className="settings-items">
                                    {apps.map(app => (
                                        <div key={app.key} className="settings-item">
                                            <div
                                                className="settings-item-icon"
                                                style={{
                                                    backgroundColor: 'var(--color-accent-glow)',
                                                    color: 'var(--color-accent)'
                                                }}
                                            >
                                                <FiGrid />
                                            </div>
                                            <div className="settings-item-info">
                                                <div className="settings-item-name">{app.label}</div>
                                                <div className="settings-item-meta">
                                                    <code style={{
                                                        fontSize: 'var(--font-size-xs)',
                                                        color: 'var(--text-muted)',
                                                        background: 'var(--bg-tertiary)',
                                                        padding: '2px 6px',
                                                        borderRadius: 'var(--radius-sm)'
                                                    }}>
                                                        {app.key}
                                                    </code>
                                                </div>
                                            </div>
                                            <div className="settings-item-actions">
                                                <button
                                                    className="btn btn-ghost btn-icon-sm"
                                                    onClick={() => handleEditApp(app)}
                                                    title="Edit"
                                                >
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button
                                                    className="btn btn-ghost btn-icon-sm"
                                                    onClick={() => handleDeleteApp(app)}
                                                    title="Delete"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state settings-empty">
                                    <FiGrid className="empty-state-icon" />
                                    <h3 className="empty-state-title">No apps yet</h3>
                                    <p className="empty-state-text">Add apps to track feature availability</p>
                                    <button className="btn btn-primary mt-4" onClick={handleAddApp}>
                                        <FiPlus size={18} />
                                        Add App
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {activeTab === 'data' && (
                    <div className="glass-panel card">
                        <div className="settings-section-header">
                            <div>
                                <h3 className="settings-section-title">
                                    <FiDatabase />
                                    Data Management
                                </h3>
                                <p className="settings-section-subtitle">
                                    Export, import, or reset your project data
                                </p>
                            </div>
                        </div>

                        <div className="data-actions">
                            {/* Export */}
                            <div className="data-action-card">
                                <div className="data-action-icon data-action-icon-primary">
                                    <FiDownload />
                                </div>
                                <h4 className="data-action-title">Export Data</h4>
                                <p className="data-action-description">
                                    Download all your project data as a JSON file for backup
                                </p>
                                <button className="btn btn-secondary" onClick={handleExport}>
                                    <FiDownload size={16} />
                                    Export JSON
                                </button>
                            </div>

                            {/* Import */}
                            <div className="data-action-card">
                                <div className="data-action-icon data-action-icon-success">
                                    <FiUpload />
                                </div>
                                <h4 className="data-action-title">Import Data</h4>
                                <p className="data-action-description">
                                    Restore data from a previously exported JSON file
                                </p>
                                <div className="file-input-wrapper">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".json"
                                        className="file-input"
                                        onChange={handleImport}
                                    />
                                    <label className="file-input-label btn btn-secondary">
                                        <FiUpload size={16} />
                                        Import JSON
                                    </label>
                                </div>
                            </div>

                            {/* Reset */}
                            <div className="data-action-card">
                                <div className="data-action-icon data-action-icon-danger">
                                    <FiRefreshCw />
                                </div>
                                <h4 className="data-action-title">Reset Data</h4>
                                <p className="data-action-description">
                                    Reset all data to default values. This cannot be undone!
                                </p>
                                <button className="btn btn-danger" onClick={handleReset}>
                                    <FiRefreshCw size={16} />
                                    Reset All
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Module Modal */}
            <Modal
                isOpen={isModuleModalOpen}
                onClose={() => setIsModuleModalOpen(false)}
                title={editingModule ? 'Edit Module' : 'Add Module'}
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setIsModuleModalOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleSaveModule}
                            disabled={!moduleFormData.name.trim()}
                        >
                            {editingModule ? 'Save Changes' : 'Add Module'}
                        </button>
                    </>
                }
            >
                <form className="settings-form" onSubmit={handleSaveModule}>
                    <div className="form-group">
                        <label className="form-label form-label-required">Module Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., Authentication"
                            value={moduleFormData.name}
                            onChange={(e) => setModuleFormData({ ...moduleFormData, name: e.target.value })}
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Color</label>
                        <div style={{ display: 'flex', gap: 'var(--spacing-2)', flexWrap: 'wrap' }}>
                            {PRESET_COLORS.map(color => (
                                <button
                                    key={color}
                                    type="button"
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: 'var(--radius-md)',
                                        backgroundColor: color,
                                        border: moduleFormData.color === color
                                            ? '3px solid var(--text-primary)'
                                            : '2px solid transparent',
                                        cursor: 'pointer',
                                        transition: 'all var(--transition-base)',
                                    }}
                                    onClick={() => setModuleFormData({ ...moduleFormData, color })}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="settings-form-row">
                        <div className="form-group">
                            <label className="form-label">Start Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={moduleFormData.startDate}
                                onChange={(e) => setModuleFormData({ ...moduleFormData, startDate: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">End Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={moduleFormData.endDate}
                                onChange={(e) => setModuleFormData({ ...moduleFormData, endDate: e.target.value })}
                                min={moduleFormData.startDate}
                            />
                        </div>
                    </div>
                    <span className="form-hint">
                        Schedule dates are used to calculate engineer availability in Assignments
                    </span>

                    <div className="form-group">
                        <label className="form-label">Design Link (optional)</label>
                        <input
                            type="url"
                            className="form-input"
                            placeholder="https://figma.com/file/..."
                            value={moduleFormData.designLink}
                            onChange={(e) => setModuleFormData({ ...moduleFormData, designLink: e.target.value })}
                        />
                    </div>
                </form>
            </Modal>

            {/* App Modal */}
            <Modal
                isOpen={isAppModalOpen}
                onClose={() => setIsAppModalOpen(false)}
                title={editingApp ? 'Edit App' : 'Add App'}
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setIsAppModalOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleSaveApp}
                            disabled={!appFormData.label.trim()}
                        >
                            {editingApp ? 'Save Changes' : 'Add App'}
                        </button>
                    </>
                }
            >
                <form className="settings-form" onSubmit={handleSaveApp}>
                    <div className="form-group">
                        <label className="form-label form-label-required">App Label</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., ENBD X"
                            value={appFormData.label}
                            onChange={(e) => {
                                const label = e.target.value;
                                const key = label.toLowerCase().replace(/[^a-z0-9]/g, '_');
                                setAppFormData({ label, key: editingApp ? appFormData.key : key });
                            }}
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label form-label-required">App Key</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., enbd_x"
                            value={appFormData.key}
                            onChange={(e) => setAppFormData({ ...appFormData, key: e.target.value })}
                            disabled={!!editingApp}
                        />
                        <span className="form-hint">
                            {editingApp
                                ? 'App key cannot be changed after creation'
                                : 'Unique identifier (auto-generated from label)'}
                        </span>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
