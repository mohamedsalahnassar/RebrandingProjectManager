import React, { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import { filterBySearch } from '../../utils/helpers';
import InlineEdit from '../../components/common/InlineEdit';
import { IoSearch, IoAdd, IoTrash } from 'react-icons/io5';
import './FeaturesCatalog.css';

export default function FeaturesCatalog() {
    const { features, modules, apps, addFeature, updateFeature, deleteFeature } = useProject();
    const [search, setSearch] = useState('');
    const [filterModule, setFilterModule] = useState('');
    const [newFeature, setNewFeature] = useState({ name: '', description: '', module: '' });
    const [showAddRow, setShowAddRow] = useState(false);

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

    // Module options for select
    const moduleOptions = useMemo(() =>
        modules.map(m => ({ value: m.id, label: m.name })),
        [modules]
    );

    const handleAddFeature = () => {
        if (newFeature.name.trim()) {
            addFeature({
                name: newFeature.name.trim(),
                description: newFeature.description.trim(),
                module: newFeature.module || null,
                availability: apps.reduce((acc, app) => ({ ...acc, [app.key]: false }), {})
            });
            setNewFeature({ name: '', description: '', module: '' });
            setShowAddRow(false);
        }
    };

    const handleToggleAvailability = (featureId, appKey, currentValue) => {
        const feature = features.find(f => f.id === featureId);
        if (feature) {
            updateFeature(featureId, {
                availability: {
                    ...feature.availability,
                    [appKey]: !currentValue
                }
            });
        }
    };

    const getModuleById = (moduleId) => modules.find(m => m.id === moduleId);

    return (
        <div className="features-catalog">
            <header className="page-header">
                <h1 className="page-title">Features Catalog</h1>
                <p className="page-subtitle">Manage all features across the Emirates NBD ecosystem</p>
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
                <button className="btn btn-primary" onClick={() => setShowAddRow(true)}>
                    <IoAdd /> Add Feature
                </button>
            </div>

            {/* Features Table */}
            <div className="glass-card">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '25%' }}>Name</th>
                            <th style={{ width: '25%' }}>Description</th>
                            <th style={{ width: '15%' }}>Module</th>
                            {apps.map(app => (
                                <th key={app.key} style={{ width: '10%', textAlign: 'center' }}>{app.label}</th>
                            ))}
                            <th style={{ width: '60px' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* Quick Add Row */}
                        {showAddRow && (
                            <tr className="add-row">
                                <td>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Feature name"
                                        value={newFeature.name}
                                        onChange={(e) => setNewFeature({ ...newFeature, name: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleAddFeature();
                                            if (e.key === 'Escape') setShowAddRow(false);
                                        }}
                                        autoFocus
                                    />
                                </td>
                                <td>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Description (optional)"
                                        value={newFeature.description}
                                        onChange={(e) => setNewFeature({ ...newFeature, description: e.target.value })}
                                    />
                                </td>
                                <td>
                                    <select
                                        className="form-select"
                                        value={newFeature.module}
                                        onChange={(e) => setNewFeature({ ...newFeature, module: e.target.value })}
                                    >
                                        <option value="">Select module</option>
                                        {modules.map(m => (
                                            <option key={m.id} value={m.id}>{m.name}</option>
                                        ))}
                                    </select>
                                </td>
                                {apps.map(app => (
                                    <td key={app.key} style={{ textAlign: 'center' }}>—</td>
                                ))}
                                <td>
                                    <div className="flex gap-xs">
                                        <button className="btn btn-ghost btn-icon btn-sm" onClick={handleAddFeature} title="Save">
                                            <IoAdd />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )}

                        {/* Feature Rows */}
                        {filteredFeatures.map(feature => {
                            const module = getModuleById(feature.module);

                            return (
                                <tr key={feature.id}>
                                    <td>
                                        <InlineEdit
                                            value={feature.name}
                                            onSave={(value) => updateFeature(feature.id, { name: value })}
                                            placeholder="Feature name"
                                        />
                                    </td>
                                    <td>
                                        <InlineEdit
                                            value={feature.description || ''}
                                            onSave={(value) => updateFeature(feature.id, { description: value })}
                                            placeholder="Add description"
                                        />
                                    </td>
                                    <td>
                                        <InlineEdit
                                            type="select"
                                            value={feature.module || ''}
                                            options={moduleOptions}
                                            onSave={(value) => updateFeature(feature.id, { module: value || null })}
                                        />
                                        {module && (
                                            <div
                                                className="module-badge"
                                                style={{
                                                    background: `${module.color}20`,
                                                    color: module.color,
                                                    marginTop: '4px'
                                                }}
                                            >
                                                <span className="module-badge-dot" style={{ background: module.color }}></span>
                                                {module.name}
                                            </div>
                                        )}
                                    </td>
                                    {apps.map(app => (
                                        <td key={app.key} style={{ textAlign: 'center' }}>
                                            <label className="toggle">
                                                <input
                                                    type="checkbox"
                                                    checked={feature.availability?.[app.key] || false}
                                                    onChange={() => handleToggleAvailability(feature.id, app.key, feature.availability?.[app.key])}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                        </td>
                                    ))}
                                    <td>
                                        <button
                                            className="btn btn-ghost btn-icon btn-sm"
                                            onClick={() => deleteFeature(feature.id)}
                                            title="Delete feature"
                                        >
                                            <IoTrash />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {filteredFeatures.length === 0 && !showAddRow && (
                    <div className="empty-state">
                        <IoSearch className="empty-state-icon" />
                        <p className="empty-state-title">No features found</p>
                        <p className="empty-state-text">
                            {search || filterModule
                                ? 'Try adjusting your search or filter'
                                : 'Click "Add Feature" to create your first feature'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
