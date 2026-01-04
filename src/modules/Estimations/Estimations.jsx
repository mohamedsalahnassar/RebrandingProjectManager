import React, { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import { filterBySearch } from '../../utils/helpers';
import { IoSearch, IoCalculator } from 'react-icons/io5';
import './Estimations.css';

export default function Estimations() {
    const { features, modules, apps, updateFeature } = useProject();
    const [search, setSearch] = useState('');
    const [filterModule, setFilterModule] = useState('');

    // Filter features
    const filteredFeatures = useMemo(() => {
        let result = features;

        if (filterModule) {
            result = result.filter(f => f.module === filterModule);
        }

        if (search) {
            result = filterBySearch(result, search, ['name', 'description']);
        }

        return result;
    }, [features, search, filterModule]);

    // Calculate totals per app
    const totals = useMemo(() => {
        const result = {};
        apps.forEach(app => {
            result[app.key] = filteredFeatures.reduce((sum, feature) => {
                const est = feature.estimations?.[app.key];
                return sum + (typeof est === 'number' ? est : 0);
            }, 0);
        });
        return result;
    }, [filteredFeatures, apps]);

    const handleEstimationChange = (featureId, appKey, value) => {
        const feature = features.find(f => f.id === featureId);
        if (feature) {
            const numValue = value === '' ? null : parseInt(value, 10);
            updateFeature(featureId, {
                estimations: {
                    ...feature.estimations,
                    [appKey]: isNaN(numValue) ? null : numValue
                }
            });
        }
    };

    const getModuleById = (moduleId) => modules.find(m => m.id === moduleId);

    return (
        <div className="estimations">
            <header className="page-header">
                <h1 className="page-title">Estimations</h1>
                <p className="page-subtitle">Record man-day effort estimates for each feature per app</p>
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
            </div>

            {/* Estimations Table */}
            <div className="glass-card">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '25%' }}>Feature</th>
                            <th style={{ width: '25%' }}>Description</th>
                            <th style={{ width: '15%' }}>Module</th>
                            {apps.map(app => (
                                <th key={app.key} className="estimation-header">
                                    {app.label}
                                    <span className="text-xs text-muted"> (man-days)</span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredFeatures.map(feature => {
                            const module = getModuleById(feature.module);

                            return (
                                <tr key={feature.id}>
                                    <td>
                                        <span className="font-medium">{feature.name}</span>
                                    </td>
                                    <td className="text-muted text-sm">
                                        {feature.description || '—'}
                                    </td>
                                    <td>
                                        {module ? (
                                            <div
                                                className="module-badge"
                                                style={{ background: `${module.color}20`, color: module.color }}
                                            >
                                                <span className="module-badge-dot" style={{ background: module.color }}></span>
                                                {module.name}
                                            </div>
                                        ) : (
                                            <span className="text-muted">—</span>
                                        )}
                                    </td>
                                    {apps.map(app => {
                                        const isAvailable = feature.availability?.[app.key];

                                        return (
                                            <td key={app.key} className="estimation-cell">
                                                {isAvailable ? (
                                                    <input
                                                        type="number"
                                                        className="estimation-input"
                                                        min="0"
                                                        value={feature.estimations?.[app.key] ?? ''}
                                                        onChange={(e) => handleEstimationChange(feature.id, app.key, e.target.value)}
                                                        placeholder="—"
                                                    />
                                                ) : (
                                                    <span className="text-muted estimation-na">N/A</span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr className="totals-row">
                            <td colSpan={3}>
                                <strong>Total Estimated Man-Days</strong>
                            </td>
                            {apps.map(app => (
                                <td key={app.key} className="estimation-cell">
                                    <span className="total-value">{totals[app.key] || 0}</span>
                                </td>
                            ))}
                        </tr>
                    </tfoot>
                </table>

                {filteredFeatures.length === 0 && (
                    <div className="empty-state">
                        <IoCalculator className="empty-state-icon" />
                        <p className="empty-state-title">No features found</p>
                        <p className="empty-state-text">
                            {search || filterModule
                                ? 'Try adjusting your search or filter'
                                : 'Add features in the Features Catalog first'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
