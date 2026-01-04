import React from 'react';
import { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import InlineEdit from '../../components/common/InlineEdit';
import {
    FiPlus,
    FiTrash2,
    FiSearch,
    FiGrid
} from 'react-icons/fi';
import './FeatureCatalog.css';

// Availability Toggle Component
function AvailabilityToggle({ enabled, onChange }) {
    return (
        <button
            className={`availability-toggle ${enabled ? 'availability-toggle-enabled' : ''}`}
            onClick={() => onChange(!enabled)}
            title={enabled ? 'Enabled' : 'Disabled'}
        >
            <span className="availability-toggle-slider" />
        </button>
    );
}

export default function FeatureCatalog() {
    const { state, actions } = useProject();
    const { features, modules, apps } = state;

    const [searchQuery, setSearchQuery] = useState('');
    const [moduleFilter, setModuleFilter] = useState('all');

    // Quick add state
    const [quickAddName, setQuickAddName] = useState('');
    const [quickAddDesc, setQuickAddDesc] = useState('');
    const [quickAddModule, setQuickAddModule] = useState('');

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

    // Module options for select
    const moduleOptions = useMemo(() =>
        modules.map(m => ({ value: m.id, label: m.name })),
        [modules]
    );

    // Quick add feature
    const handleQuickAdd = () => {
        if (!quickAddName.trim() || !quickAddModule) return;

        const initialAvailability = apps.reduce((acc, app) => {
            acc[app.key] = false;
            return acc;
        }, {});

        actions.addFeature({
            name: quickAddName.trim(),
            description: quickAddDesc.trim(),
            module: quickAddModule,
            availability: initialAvailability,
        });

        // Reset form
        setQuickAddName('');
        setQuickAddDesc('');
        setQuickAddModule('');
    };

    // Handle quick add on Enter
    const handleQuickAddKeyDown = (e) => {
        if (e.key === 'Enter' && quickAddName.trim() && quickAddModule) {
            handleQuickAdd();
        }
    };

    // Inline edit handlers
    const handleNameChange = (featureId, newName) => {
        if (newName.trim()) {
            actions.updateFeature({ id: featureId, name: newName.trim() });
        }
    };

    const handleDescriptionChange = (featureId, newDesc) => {
        actions.updateFeature({ id: featureId, description: newDesc.trim() });
    };

    const handleModuleChange = (featureId, newModuleId) => {
        actions.updateFeature({ id: featureId, module: newModuleId });
    };

    // Delete feature
    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this feature?')) {
            actions.deleteFeature(id);
        }
    };

    // Handle availability toggle
    const handleAvailabilityChange = (featureId, appKey, enabled) => {
        actions.updateFeatureAvailability(featureId, appKey, enabled);
    };

    return (
        <div className="feature-catalog animate-fade-in">
            {/* Header */}
            <div className="feature-catalog-header">
                <div className="feature-filters">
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
                                className="form-input feature-search"
                                placeholder="Search features..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ paddingLeft: '36px' }}
                            />
                        </div>
                    </div>

                    <select
                        className="form-select feature-filter-select"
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

            {/* Features Table */}
            <div className="glass-panel">
                <div className="feature-table-container">
                    <table className="table feature-table">
                        <thead>
                            <tr>
                                <th style={{ width: '25%' }}>Feature Name</th>
                                <th style={{ width: '25%' }}>Description</th>
                                <th style={{ width: '15%' }}>Module</th>
                                {apps.map(app => (
                                    <th key={app.key} style={{ textAlign: 'center', width: '80px' }}>{app.label}</th>
                                ))}
                                <th style={{ width: '60px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Quick Add Row */}
                            <tr className="quick-add-row">
                                <td>
                                    <input
                                        type="text"
                                        className="quick-add-input"
                                        placeholder="+ Add feature name..."
                                        value={quickAddName}
                                        onChange={(e) => setQuickAddName(e.target.value)}
                                        onKeyDown={handleQuickAddKeyDown}
                                    />
                                </td>
                                <td>
                                    <input
                                        type="text"
                                        className="quick-add-input"
                                        placeholder="Description (optional)"
                                        value={quickAddDesc}
                                        onChange={(e) => setQuickAddDesc(e.target.value)}
                                        onKeyDown={handleQuickAddKeyDown}
                                    />
                                </td>
                                <td>
                                    <select
                                        className="quick-add-select"
                                        value={quickAddModule}
                                        onChange={(e) => setQuickAddModule(e.target.value)}
                                        onKeyDown={handleQuickAddKeyDown}
                                    >
                                        <option value="">Select module</option>
                                        {modules.map(module => (
                                            <option key={module.id} value={module.id}>{module.name}</option>
                                        ))}
                                    </select>
                                </td>
                                {apps.map(app => (
                                    <td key={app.key} className="availability-cell">
                                        <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>—</span>
                                    </td>
                                ))}
                                <td>
                                    <button
                                        className="btn btn-primary btn-icon-sm"
                                        onClick={handleQuickAdd}
                                        disabled={!quickAddName.trim() || !quickAddModule}
                                        title="Add Feature"
                                    >
                                        <FiPlus size={14} />
                                    </button>
                                </td>
                            </tr>

                            {/* Feature Rows */}
                            {filteredFeatures.map(feature => {
                                const module = getModule(feature.module);
                                return (
                                    <tr key={feature.id}>
                                        <td>
                                            <InlineEdit
                                                value={feature.name}
                                                onSave={(val) => handleNameChange(feature.id, val)}
                                                placeholder="Feature name"
                                                className="feature-name"
                                            />
                                        </td>
                                        <td>
                                            <InlineEdit
                                                value={feature.description || ''}
                                                onSave={(val) => handleDescriptionChange(feature.id, val)}
                                                placeholder="Add description..."
                                                className="feature-description"
                                            />
                                        </td>
                                        <td>
                                            <InlineEdit
                                                type="select"
                                                value={feature.module}
                                                options={moduleOptions}
                                                onSave={(val) => handleModuleChange(feature.id, val)}
                                                displayValue={
                                                    module ? (
                                                        <span
                                                            className="feature-module-badge"
                                                            style={{
                                                                backgroundColor: `${module.color}20`,
                                                                color: module.color,
                                                                border: `1px solid ${module.color}40`
                                                            }}
                                                        >
                                                            {module.name}
                                                        </span>
                                                    ) : 'Select module'
                                                }
                                            />
                                        </td>
                                        {apps.map(app => (
                                            <td key={app.key} className="availability-cell">
                                                <AvailabilityToggle
                                                    enabled={feature.availability?.[app.key] ?? false}
                                                    onChange={(enabled) => handleAvailabilityChange(feature.id, app.key, enabled)}
                                                />
                                            </td>
                                        ))}
                                        <td>
                                            <div className="feature-actions">
                                                <button
                                                    className="btn btn-ghost btn-icon-sm"
                                                    onClick={() => handleDelete(feature.id)}
                                                    title="Delete"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {filteredFeatures.length === 0 && (
                        <div className="empty-state feature-empty">
                            <FiGrid className="empty-state-icon" />
                            <h3 className="empty-state-title">No features found</h3>
                            <p className="empty-state-text">
                                {searchQuery || moduleFilter !== 'all'
                                    ? 'Try adjusting your filters'
                                    : 'Use the quick add row above to add your first feature'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
