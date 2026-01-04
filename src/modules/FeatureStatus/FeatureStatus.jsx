import React, { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import { filterBySearch, formatDate, getTodayISO } from '../../utils/helpers';
import { IoSearch, IoCheckmarkCircle, IoPlay, IoTime, IoFlask, IoDocumentText } from 'react-icons/io5';
import './FeatureStatus.css';

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending', icon: IoTime, color: 'var(--color-text-muted)' },
    { value: 'in-progress', label: 'In Progress', icon: IoPlay, color: 'var(--color-info)' },
    { value: 'testing', label: 'Testing', icon: IoFlask, color: 'var(--color-warning)' },
    { value: 'completed', label: 'Completed', icon: IoCheckmarkCircle, color: 'var(--color-success)' },
];

export default function FeatureStatus() {
    const {
        features,
        featureStatus,
        modules,
        updateFeatureStatus,
        getFeatureStatusByFeatureId
    } = useProject();
    const [search, setSearch] = useState('');
    const [filterModule, setFilterModule] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    // Merge features with their status
    const featuresWithStatus = useMemo(() => {
        return features.map(feature => {
            const status = getFeatureStatusByFeatureId(feature.id) || {
                status: 'pending',
                notes: '',
                startDate: null,
                completedDate: null
            };
            const module = modules.find(m => m.id === feature.module);
            return { ...feature, currentStatus: status, module: module };
        });
    }, [features, featureStatus, modules, getFeatureStatusByFeatureId]);

    // Filter
    const filteredFeatures = useMemo(() => {
        let result = featuresWithStatus;

        if (filterModule) {
            result = result.filter(f => f.module?.id === filterModule);
        }

        if (filterStatus) {
            result = result.filter(f => f.currentStatus.status === filterStatus);
        }

        if (search) {
            result = filterBySearch(result, search, ['name', 'description']);
        }

        return result;
    }, [featuresWithStatus, search, filterModule, filterStatus]);

    const handleStatusChange = (featureId, newStatus) => {
        const updates = { status: newStatus };

        // Auto-set dates based on status
        if (newStatus === 'in-progress') {
            const existing = getFeatureStatusByFeatureId(featureId);
            if (!existing?.startDate) {
                updates.startDate = getTodayISO();
            }
        } else if (newStatus === 'completed') {
            updates.completedDate = getTodayISO();
        }

        updateFeatureStatus(featureId, updates);
    };

    const handleNotesChange = (featureId, notes) => {
        updateFeatureStatus(featureId, { notes });
    };

    const handleDateChange = (featureId, field, value) => {
        updateFeatureStatus(featureId, { [field]: value });
    };

    return (
        <div className="feature-status">
            <header className="page-header">
                <h1 className="page-title">Feature Status</h1>
                <p className="page-subtitle">Track the rebranding/migration status of features</p>
            </header>

            {/* Search & Filters */}
            <div className="search-bar">
                <div className="search-input-wrapper">
                    <IoSearch size={18} />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search features..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="form-select filter-select"
                    value={filterModule}
                    onChange={(e) => setFilterModule(e.target.value)}
                >
                    <option value="">All Modules</option>
                    {modules.map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
                <select
                    className="form-select filter-select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    {STATUS_OPTIONS.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </select>
            </div>

            {/* Status Cards Grid */}
            <div className="status-cards-grid">
                {filteredFeatures.map(feature => {
                    const StatusIcon = STATUS_OPTIONS.find(s => s.value === feature.currentStatus.status)?.icon || IoTime;
                    const statusColor = STATUS_OPTIONS.find(s => s.value === feature.currentStatus.status)?.color;

                    return (
                        <div key={feature.id} className="status-card glass-card">
                            <div className="status-card-header">
                                <div>
                                    <h3 className="status-card-title">{feature.name}</h3>
                                    {feature.description && (
                                        <p className="status-card-description">{feature.description}</p>
                                    )}
                                </div>
                                {feature.module && (
                                    <div
                                        className="module-badge"
                                        style={{ background: `${feature.module.color}20`, color: feature.module.color }}
                                    >
                                        <span className="module-badge-dot" style={{ background: feature.module.color }}></span>
                                        {feature.module.name}
                                    </div>
                                )}
                            </div>

                            {/* Status Buttons */}
                            <div className="status-buttons">
                                {STATUS_OPTIONS.map(option => {
                                    const Icon = option.icon;
                                    const isActive = feature.currentStatus.status === option.value;

                                    return (
                                        <button
                                            key={option.value}
                                            className={`status-button ${isActive ? 'active' : ''}`}
                                            style={isActive ? { borderColor: option.color, background: `${option.color}15` } : {}}
                                            onClick={() => handleStatusChange(feature.id, option.value)}
                                        >
                                            <Icon style={{ color: isActive ? option.color : 'inherit' }} />
                                            <span>{option.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Dates */}
                            <div className="status-dates">
                                <div className="status-date-field">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        className="form-input"
                                        value={feature.currentStatus.startDate || ''}
                                        onChange={(e) => handleDateChange(feature.id, 'startDate', e.target.value)}
                                    />
                                </div>
                                <div className="status-date-field">
                                    <label>Completed Date</label>
                                    <input
                                        type="date"
                                        className="form-input"
                                        value={feature.currentStatus.completedDate || ''}
                                        onChange={(e) => handleDateChange(feature.id, 'completedDate', e.target.value)}
                                        disabled={feature.currentStatus.status !== 'completed'}
                                    />
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="status-notes">
                                <label>
                                    <IoDocumentText /> Notes
                                </label>
                                <textarea
                                    className="form-textarea"
                                    placeholder="Add notes..."
                                    value={feature.currentStatus.notes || ''}
                                    onChange={(e) => handleNotesChange(feature.id, e.target.value)}
                                    rows={2}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredFeatures.length === 0 && (
                <div className="glass-card">
                    <div className="empty-state">
                        <IoSearch className="empty-state-icon" />
                        <p className="empty-state-title">No features found</p>
                        <p className="empty-state-text">
                            {search || filterModule || filterStatus
                                ? 'Try adjusting your search or filters'
                                : 'Add features in the Features Catalog first'}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
