import React from 'react';
import { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import {
    FiPlus,
    FiEdit2,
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
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFeature, setEditingFeature] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '', module: '' });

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

    // Open modal for adding
    const handleAdd = () => {
        setEditingFeature(null);
        setFormData({ name: '', description: '', module: modules[0]?.id || '' });
        setIsModalOpen(true);
    };

    // Open modal for editing
    const handleEdit = (feature) => {
        setEditingFeature(feature);
        setFormData({
            name: feature.name,
            description: feature.description || '',
            module: feature.module
        });
        setIsModalOpen(true);
    };

    // Delete feature
    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this feature?')) {
            actions.deleteFeature(id);
        }
    };

    // Save feature
    const handleSave = (e) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.module) return;

        if (editingFeature) {
            actions.updateFeature({
                id: editingFeature.id,
                name: formData.name.trim(),
                description: formData.description.trim(),
                module: formData.module,
            });
        } else {
            // Initialize availability for all apps as disabled
            const initialAvailability = apps.reduce((acc, app) => {
                acc[app.key] = false;
                return acc;
            }, {});

            actions.addFeature({
                name: formData.name.trim(),
                description: formData.description.trim(),
                module: formData.module,
                availability: initialAvailability,
            });
        }

        setIsModalOpen(false);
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

                <button className="btn btn-primary" onClick={handleAdd}>
                    <FiPlus size={18} />
                    Add Feature
                </button>
            </div>

            {/* Features Table */}
            <div className="glass-panel">
                {filteredFeatures.length > 0 ? (
                    <div className="feature-table-container">
                        <table className="table feature-table">
                            <thead>
                                <tr>
                                    <th>Feature</th>
                                    <th>Module</th>
                                    {apps.map(app => (
                                        <th key={app.key} style={{ textAlign: 'center', width: '100px' }}>{app.label}</th>
                                    ))}
                                    <th style={{ width: '80px' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredFeatures.map(feature => {
                                    const module = getModule(feature.module);
                                    return (
                                        <tr key={feature.id}>
                                            <td>
                                                <div className="feature-name-cell">
                                                    <span className="feature-name">{feature.name}</span>
                                                    {feature.description && (
                                                        <span className="feature-description">{feature.description}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                {module && (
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
                                                )}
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
                                                        onClick={() => handleEdit(feature)}
                                                        title="Edit"
                                                    >
                                                        <FiEdit2 size={14} />
                                                    </button>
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
                    </div>
                ) : (
                    <div className="empty-state feature-empty">
                        <FiGrid className="empty-state-icon" />
                        <h3 className="empty-state-title">No features found</h3>
                        <p className="empty-state-text">
                            {searchQuery || moduleFilter !== 'all'
                                ? 'Try adjusting your filters'
                                : 'Add your first feature to start building your catalog'}
                        </p>
                        {!searchQuery && moduleFilter === 'all' && (
                            <button className="btn btn-primary mt-4" onClick={handleAdd}>
                                <FiPlus size={18} />
                                Add Feature
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingFeature ? 'Edit Feature' : 'Add Feature'}
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setIsModalOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleSave}
                            disabled={!formData.name.trim() || !formData.module}
                        >
                            {editingFeature ? 'Save Changes' : 'Add Feature'}
                        </button>
                    </>
                }
            >
                <form className="feature-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="form-label form-label-required">Feature Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., Biometric Login"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            className="form-textarea"
                            placeholder="Brief description of the feature..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label form-label-required">Module</label>
                        <select
                            className="form-select"
                            value={formData.module}
                            onChange={(e) => setFormData({ ...formData, module: e.target.value })}
                        >
                            <option value="">Select a module</option>
                            {modules.map(module => (
                                <option key={module.id} value={module.id}>{module.name}</option>
                            ))}
                        </select>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
