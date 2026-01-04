import { useState, useMemo, useRef, useEffect } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiCircle,
    FiCheckCircle,
    FiCode,
    FiActivity,
    FiMinus,
    FiGrid
} from 'react-icons/fi';
import './FeatureCatalog.css';

// Status configuration
const STATUS_CONFIG = {
    pending: { label: 'Pending', icon: FiCircle, color: 'var(--color-gray-500)' },
    dev: { label: 'In Dev', icon: FiCode, color: 'var(--color-primary)' },
    testing: { label: 'Testing', icon: FiActivity, color: 'var(--color-warning)' },
    done: { label: 'Done', icon: FiCheckCircle, color: 'var(--color-success)' },
    na: { label: 'N/A', icon: FiMinus, color: 'var(--color-gray-600)' },
};

// Status Cell Component
function StatusCell({ featureId, appKey, currentStatus, onStatusChange }) {
    const [showPopover, setShowPopover] = useState(false);
    const cellRef = useRef(null);

    const StatusIcon = STATUS_CONFIG[currentStatus]?.icon || FiCircle;

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (cellRef.current && !cellRef.current.contains(e.target)) {
                setShowPopover(false);
            }
        };

        if (showPopover) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showPopover]);

    const handleStatusSelect = (status) => {
        onStatusChange(featureId, appKey, status);
        setShowPopover(false);
    };

    return (
        <td className="status-cell" ref={cellRef}>
            <button
                className={`status-button status-button-${currentStatus || 'pending'}`}
                onClick={() => setShowPopover(!showPopover)}
                title={STATUS_CONFIG[currentStatus]?.label || 'Pending'}
            >
                <StatusIcon size={14} />
            </button>

            {showPopover && (
                <div className="status-popover">
                    {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                        <button
                            key={key}
                            className={`status-option ${currentStatus === key ? 'status-option-active' : ''}`}
                            onClick={() => handleStatusSelect(key)}
                        >
                            <span
                                className="status-option-dot"
                                style={{ backgroundColor: config.color }}
                            />
                            {config.label}
                        </button>
                    ))}
                </div>
            )}
        </td>
    );
}

export default function FeatureCatalog() {
    const { state, actions } = useProject();
    const { features, modules, apps } = state;

    const [searchQuery, setSearchQuery] = useState('');
    const [moduleFilter, setModuleFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFeature, setEditingFeature] = useState(null);
    const [formData, setFormData] = useState({ name: '', module: '' });

    // Filtered features
    const filteredFeatures = useMemo(() => {
        return features.filter(feature => {
            const matchesSearch = feature.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesModule = moduleFilter === 'all' || feature.module === moduleFilter;
            return matchesSearch && matchesModule;
        });
    }, [features, searchQuery, moduleFilter]);

    // Get module by ID
    const getModule = (moduleId) => modules.find(m => m.id === moduleId);

    // Open modal for adding
    const handleAdd = () => {
        setEditingFeature(null);
        setFormData({ name: '', module: modules[0]?.id || '' });
        setIsModalOpen(true);
    };

    // Open modal for editing
    const handleEdit = (feature) => {
        setEditingFeature(feature);
        setFormData({ name: feature.name, module: feature.module });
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
                module: formData.module,
            });
        } else {
            // Initialize status for all apps
            const initialStatus = apps.reduce((acc, app) => {
                acc[app.key] = 'pending';
                return acc;
            }, {});

            actions.addFeature({
                name: formData.name.trim(),
                module: formData.module,
                status: initialStatus,
            });
        }

        setIsModalOpen(false);
    };

    // Handle status change
    const handleStatusChange = (featureId, appKey, status) => {
        actions.updateFeatureStatus(featureId, appKey, status);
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
                                        <th key={app.key} style={{ textAlign: 'center' }}>{app.label}</th>
                                    ))}
                                    <th style={{ width: '100px' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredFeatures.map(feature => {
                                    const module = getModule(feature.module);
                                    return (
                                        <tr key={feature.id}>
                                            <td>
                                                <span className="font-medium text-primary">{feature.name}</span>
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
                                                <StatusCell
                                                    key={app.key}
                                                    featureId={feature.id}
                                                    appKey={app.key}
                                                    currentStatus={feature.status[app.key]}
                                                    onStatusChange={handleStatusChange}
                                                />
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
                                : 'Add your first feature to start tracking'}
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
