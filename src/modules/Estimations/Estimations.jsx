import React from 'react';
import { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import {
    FiSearch,
    FiClock
} from 'react-icons/fi';
import './Estimations.css';

export default function Estimations() {
    const { state, actions } = useProject();
    const { features, modules, apps } = state;

    const [searchQuery, setSearchQuery] = useState('');
    const [moduleFilter, setModuleFilter] = useState('all');

    // Filtered features
    const filteredFeatures = useMemo(() => {
        return features.filter(feature => {
            const matchesSearch =
                feature.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (feature.description && feature.description.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchesModule = moduleFilter === 'all' || feature.module === moduleFilter;
            return matchesSearch && matchesModule;
        });
    }, [features, searchQuery, moduleFilter]);

    // Get module by ID
    const getModule = (moduleId) => modules.find(m => m.id === moduleId);

    // Calculate totals per app
    const totals = useMemo(() => {
        const result = {};
        apps.forEach(app => {
            result[app.key] = filteredFeatures.reduce((sum, f) => {
                const est = f.estimations?.[app.key];
                return sum + (typeof est === 'number' ? est : 0);
            }, 0);
        });
        result.total = Object.values(result).reduce((sum, val) => sum + val, 0);
        return result;
    }, [filteredFeatures, apps]);

    // Handle estimation change
    const handleEstimationChange = (featureId, appKey, value) => {
        const numValue = value === '' ? null : parseInt(value, 10);
        if (value !== '' && isNaN(numValue)) return;
        actions.updateFeatureEstimation(featureId, appKey, numValue);
    };

    return (
        <div className="estimations animate-fade-in">
            {/* Summary Cards */}
            <div className="estimations-summary">
                {apps.map(app => (
                    <div key={app.key} className="glass-panel summary-card">
                        <div className="summary-card-value">{totals[app.key] || 0}</div>
                        <div className="summary-card-label">{app.label} Man-days</div>
                    </div>
                ))}
                <div className="glass-panel summary-card">
                    <div className="summary-card-value">{totals.total || 0}</div>
                    <div className="summary-card-label">Total Man-days</div>
                </div>
            </div>

            {/* Header */}
            <div className="estimations-header">
                <div className="estimations-filters">
                    <div className="form-group">
                        <div style={{ position: 'relative' }}>
                            <FiSearch
                                size={16}
                                style={{
                                    position: 'absolute',
                                    left: '12px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    color: 'var(--text-tertiary)'
                                }}
                            />
                            <input
                                type="text"
                                className="form-input estimations-search"
                                placeholder="Search features..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ paddingLeft: '36px' }}
                            />
                        </div>
                    </div>

                    <select
                        className="form-select estimations-filter-select"
                        value={moduleFilter}
                        onChange={(e) => setModuleFilter(e.target.value)}
                    >
                        <option value="all">All Modules</option>
                        {modules.map(module => (
                            <option key={module.id} value={module.id}>{module.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Estimations Table */}
            <div className="glass-panel">
                {features.length > 0 ? (
                    <div className="estimations-table-container">
                        <table className="table estimations-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '30%' }}>Feature</th>
                                    <th style={{ width: '15%' }}>Module</th>
                                    {apps.map(app => (
                                        <th key={app.key} className="estimation-header">{app.label}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredFeatures.map(feature => {
                                    const module = getModule(feature.module);
                                    return (
                                        <tr key={feature.id}>
                                            <td>
                                                <div className="estimation-feature-name">{feature.name}</div>
                                                {feature.description && (
                                                    <div className="estimation-feature-desc">{feature.description}</div>
                                                )}
                                            </td>
                                            <td>
                                                {module && (
                                                    <span
                                                        className="estimation-module-badge"
                                                        style={{
                                                            backgroundColor: `${module.color}20`,
                                                            color: module.color,
                                                            border: `1px solid ${module.color}40`
                                                        }}
                                                    >
                                                        {module.name}
                                                    </span>
                                                )}
                                            </td>
                                            {apps.map(app => (
                                                <td key={app.key} className="estimation-cell">
                                                    <div className="estimation-input-wrapper">
                                                        <input
                                                            type="number"
                                                            className="estimation-input"
                                                            placeholder="—"
                                                            min="0"
                                                            value={feature.estimations?.[app.key] ?? ''}
                                                            onChange={(e) => handleEstimationChange(feature.id, app.key, e.target.value)}
                                                        />
                                                        <span className="estimation-unit">d</span>
                                                    </div>
                                                </td>
                                            ))}
                                        </tr>
                                    );
                                })}

                                {/* Totals Row */}
                                <tr className="estimations-totals-row">
                                    <td colSpan={2}>
                                        <strong>Total Estimated Man-days</strong>
                                    </td>
                                    {apps.map(app => (
                                        <td key={app.key} className="estimation-cell">
                                            <span className="total-value">{totals[app.key] || 0}</span>
                                            <span className="estimation-unit">d</span>
                                        </td>
                                    ))}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state estimations-empty">
                        <FiClock className="empty-state-icon" />
                        <h3 className="empty-state-title">No features to estimate</h3>
                        <p className="empty-state-text">Add features in the Features Catalog first</p>
                    </div>
                )}
            </div>
        </div>
    );
}
