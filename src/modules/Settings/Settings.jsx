import React, { useState, useRef } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import { IoSettings, IoAdd, IoTrash, IoDownload, IoCloudUpload, IoRefresh, IoPencil } from 'react-icons/io5';
import './Settings.css';

const PRESET_COLORS = [
    '#4f46e5', '#8b5cf6', '#c026d3', '#db2777',
    '#ef4444', '#f97316', '#f59e0b', '#84cc16',
    '#10b981', '#14b8a6', '#06b6d4', '#3b82f6'
];

export default function Settings() {
    const {
        modules, apps,
        addModule, updateModule, deleteModule,
        addApp, updateApp, deleteApp,
        exportData, importData, resetData
    } = useProject();

    const [activeTab, setActiveTab] = useState('modules');
    const [showModuleModal, setShowModuleModal] = useState(false);
    const [showAppModal, setShowAppModal] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [editingModule, setEditingModule] = useState(null);
    const [editingApp, setEditingApp] = useState(null);
    const [moduleForm, setModuleForm] = useState({ name: '', color: '#4f46e5', startDate: '', endDate: '', designLink: '' });
    const [appForm, setAppForm] = useState({ key: '', label: '' });
    const fileInputRef = useRef(null);

    // Module handlers
    const openModuleAdd = () => {
        setEditingModule(null);
        setModuleForm({ name: '', color: '#4f46e5', startDate: '', endDate: '', designLink: '' });
        setShowModuleModal(true);
    };

    const openModuleEdit = (module) => {
        setEditingModule(module);
        setModuleForm({
            name: module.name,
            color: module.color,
            startDate: module.startDate || '',
            endDate: module.endDate || '',
            designLink: module.designLink || ''
        });
        setShowModuleModal(true);
    };

    const handleModuleSave = () => {
        if (moduleForm.name.trim()) {
            if (editingModule) {
                updateModule(editingModule.id, moduleForm);
            } else {
                addModule(moduleForm);
            }
            setShowModuleModal(false);
        }
    };

    // App handlers
    const openAppAdd = () => {
        setEditingApp(null);
        setAppForm({ key: '', label: '' });
        setShowAppModal(true);
    };

    const openAppEdit = (app) => {
        setEditingApp(app);
        setAppForm({ key: app.key, label: app.label });
        setShowAppModal(true);
    };

    const handleAppSave = () => {
        if (appForm.key.trim() && appForm.label.trim()) {
            const normalizedKey = appForm.key.toLowerCase().replace(/\s+/g, '_');
            if (editingApp) {
                updateApp(editingApp.key, { key: normalizedKey, label: appForm.label });
            } else {
                addApp({ key: normalizedKey, label: appForm.label });
            }
            setShowAppModal(false);
        }
    };

    // Data handlers
    const handleExport = () => {
        const data = exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rebranding-project-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    importData(data);
                    alert('Data imported successfully!');
                } catch (err) {
                    alert('Failed to import data. Please check the file format.');
                }
            };
            reader.readAsText(file);
        }
        e.target.value = '';
    };

    const handleReset = () => {
        resetData();
        setShowResetConfirm(false);
    };

    return (
        <div className="settings">
            <header className="page-header">
                <h1 className="page-title">Settings</h1>
                <p className="page-subtitle">Configure modules, apps, and manage data</p>
            </header>

            {/* Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'modules' ? 'active' : ''}`}
                    onClick={() => setActiveTab('modules')}
                >
                    Modules
                </button>
                <button
                    className={`tab ${activeTab === 'apps' ? 'active' : ''}`}
                    onClick={() => setActiveTab('apps')}
                >
                    Apps
                </button>
                <button
                    className={`tab ${activeTab === 'data' ? 'active' : ''}`}
                    onClick={() => setActiveTab('data')}
                >
                    Data Management
                </button>
            </div>

            {/* Modules Tab */}
            {activeTab === 'modules' && (
                <div className="glass-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Modules</h3>
                        <button className="btn btn-primary btn-sm" onClick={openModuleAdd}>
                            <IoAdd /> Add Module
                        </button>
                    </div>

                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Color</th>
                                <th>Name</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Design Link</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {modules.map(module => (
                                <tr key={module.id}>
                                    <td>
                                        <div
                                            className="color-preview"
                                            style={{ background: module.color }}
                                        ></div>
                                    </td>
                                    <td className="font-medium">{module.name}</td>
                                    <td className="text-muted text-sm">{module.startDate || '—'}</td>
                                    <td className="text-muted text-sm">{module.endDate || '—'}</td>
                                    <td>
                                        {module.designLink ? (
                                            <a href={module.designLink} target="_blank" rel="noopener noreferrer" className="link">
                                                View
                                            </a>
                                        ) : '—'}
                                    </td>
                                    <td>
                                        <div className="flex gap-xs">
                                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openModuleEdit(module)}>
                                                <IoPencil size={14} />
                                            </button>
                                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => deleteModule(module.id)}>
                                                <IoTrash size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {modules.length === 0 && (
                        <div className="empty-state">
                            <p className="text-muted">No modules configured</p>
                        </div>
                    )}
                </div>
            )}

            {/* Apps Tab */}
            {activeTab === 'apps' && (
                <div className="glass-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Target Apps</h3>
                        <button className="btn btn-primary btn-sm" onClick={openAppAdd}>
                            <IoAdd /> Add App
                        </button>
                    </div>

                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Key</th>
                                <th>Label</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {apps.map(app => (
                                <tr key={app.key}>
                                    <td><code className="app-key">{app.key}</code></td>
                                    <td className="font-medium">{app.label}</td>
                                    <td>
                                        <div className="flex gap-xs">
                                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openAppEdit(app)}>
                                                <IoPencil size={14} />
                                            </button>
                                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => deleteApp(app.key)}>
                                                <IoTrash size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {apps.length === 0 && (
                        <div className="empty-state">
                            <p className="text-muted">No apps configured</p>
                        </div>
                    )}
                </div>
            )}

            {/* Data Management Tab */}
            {activeTab === 'data' && (
                <div className="data-management">
                    <div className="glass-card">
                        <div className="glass-card-header">
                            <h3 className="glass-card-title">Export / Import</h3>
                        </div>
                        <div className="data-actions">
                            <div className="data-action-item">
                                <div>
                                    <h4>Export Data</h4>
                                    <p className="text-muted text-sm">Download all project data as JSON file</p>
                                </div>
                                <button className="btn btn-secondary" onClick={handleExport}>
                                    <IoDownload /> Export
                                </button>
                            </div>
                            <div className="data-action-item">
                                <div>
                                    <h4>Import Data</h4>
                                    <p className="text-muted text-sm">Load project data from a JSON file</p>
                                </div>
                                <input
                                    type="file"
                                    accept=".json"
                                    ref={fileInputRef}
                                    onChange={handleImport}
                                    style={{ display: 'none' }}
                                />
                                <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
                                    <IoCloudUpload /> Import
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card danger-zone">
                        <div className="glass-card-header">
                            <h3 className="glass-card-title" style={{ color: 'var(--color-error)' }}>Danger Zone</h3>
                        </div>
                        <div className="data-action-item">
                            <div>
                                <h4>Reset All Data</h4>
                                <p className="text-muted text-sm">This will reset everything to initial demo data. This cannot be undone.</p>
                            </div>
                            <button className="btn btn-secondary" style={{ color: 'var(--color-error)' }} onClick={() => setShowResetConfirm(true)}>
                                <IoRefresh /> Reset Data
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Module Modal */}
            <Modal
                isOpen={showModuleModal}
                onClose={() => setShowModuleModal(false)}
                title={editingModule ? 'Edit Module' : 'Add Module'}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setShowModuleModal(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleModuleSave}>
                            {editingModule ? 'Save Changes' : 'Add Module'}
                        </button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={moduleForm.name}
                        onChange={(e) => setModuleForm({ ...moduleForm, name: e.target.value })}
                        placeholder="Module name"
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Color</label>
                    <div className="color-picker">
                        {PRESET_COLORS.map(color => (
                            <button
                                key={color}
                                className={`color-option ${moduleForm.color === color ? 'selected' : ''}`}
                                style={{ background: color }}
                                onClick={() => setModuleForm({ ...moduleForm, color })}
                            />
                        ))}
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">Start Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={moduleForm.startDate}
                            onChange={(e) => setModuleForm({ ...moduleForm, startDate: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">End Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={moduleForm.endDate}
                            onChange={(e) => setModuleForm({ ...moduleForm, endDate: e.target.value })}
                        />
                    </div>
                </div>
                <div className="form-group">
                    <label className="form-label">Design Link</label>
                    <input
                        type="url"
                        className="form-input"
                        value={moduleForm.designLink}
                        onChange={(e) => setModuleForm({ ...moduleForm, designLink: e.target.value })}
                        placeholder="https://figma.com/..."
                    />
                </div>
            </Modal>

            {/* App Modal */}
            <Modal
                isOpen={showAppModal}
                onClose={() => setShowAppModal(false)}
                title={editingApp ? 'Edit App' : 'Add App'}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setShowAppModal(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleAppSave}>
                            {editingApp ? 'Save Changes' : 'Add App'}
                        </button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="form-label">Key *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={appForm.key}
                        onChange={(e) => setAppForm({ ...appForm, key: e.target.value })}
                        placeholder="lowercase_with_underscores"
                        autoFocus
                    />
                    <small className="text-muted">Used internally, e.g., enbd_x</small>
                </div>
                <div className="form-group">
                    <label className="form-label">Label *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={appForm.label}
                        onChange={(e) => setAppForm({ ...appForm, label: e.target.value })}
                        placeholder="Display name"
                    />
                    <small className="text-muted">Shown in the UI, e.g., ENBD X</small>
                </div>
            </Modal>

            {/* Reset Confirm Modal */}
            <Modal
                isOpen={showResetConfirm}
                onClose={() => setShowResetConfirm(false)}
                title="Reset All Data?"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setShowResetConfirm(false)}>Cancel</button>
                        <button className="btn btn-primary" style={{ background: 'var(--color-error)' }} onClick={handleReset}>
                            Yes, Reset Everything
                        </button>
                    </>
                }
            >
                <p>This will delete all your current data and reset to the initial demo state. This action cannot be undone.</p>
            </Modal>
        </div>
    );
}
