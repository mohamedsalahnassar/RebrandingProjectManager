import React from 'react';
import { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiCheckCircle,
    FiActivity,
    FiClock,
    FiCircle,
    FiCalendar
} from 'react-icons/fi';
import { format, parseISO } from 'date-fns';
import './FeatureStatus.css';

// Status configuration
const STATUS_CONFIG = {
    pending: { label: 'Pending', icon: FiCircle, color: 'var(--color-gray-500)' },
    'in-progress': { label: 'In Progress', icon: FiActivity, color: 'var(--color-primary)' },
    testing: { label: 'Testing', icon: FiClock, color: 'var(--color-warning)' },
    completed: { label: 'Completed', icon: FiCheckCircle, color: 'var(--color-success)' },
};

export default function FeatureStatus() {
    const { state, actions, selectors } = useProject();
    const { featureStatus, features, modules } = state;

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingStatus, setEditingStatus] = useState(null);
    const [selectedFeatureId, setSelectedFeatureId] = useState(null);
    const [formData, setFormData] = useState({
        status: 'pending',
        startDate: '',
        completedDate: '',
        notes: '',
    });

    // Get tracked feature IDs
    const trackedFeatureIds = useMemo(() =>
        new Set(featureStatus.map(fs => fs.featureId)),
        [featureStatus]
    );

    // Untracked features (for adding to tracker)
    const untrackedFeatures = useMemo(() =>
        features.filter(f => !trackedFeatureIds.has(f.id)),
        [features, trackedFeatureIds]
    );

    // Filtered feature statuses
    const filteredStatuses = useMemo(() => {
        return featureStatus.filter(fs => {
            const feature = selectors.getFeatureById(fs.featureId);
            if (!feature) return false;

            const matchesSearch = feature.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || fs.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [featureStatus, searchQuery, statusFilter, selectors]);

    // Get feature info
    const getFeature = (featureId) => selectors.getFeatureById(featureId);
    const getModule = (moduleId) => selectors.getModuleById(moduleId);

    // Open add modal
    const handleOpenAddModal = () => {
        setSelectedFeatureId(null);
        setIsAddModalOpen(true);
    };

    // Add feature to tracker
    const handleAddToTracker = () => {
        if (!selectedFeatureId) return;

        actions.addFeatureStatus({
            featureId: selectedFeatureId,
            status: 'pending',
            startDate: null,
            completedDate: null,
            notes: '',
        });

        setIsAddModalOpen(false);
    };

    // Open edit modal
    const handleEdit = (status) => {
        setEditingStatus(status);
        setFormData({
            status: status.status,
            startDate: status.startDate || '',
            completedDate: status.completedDate || '',
            notes: status.notes || '',
        });
        setIsEditModalOpen(true);
    };

    // Delete from tracker
    const handleDelete = (id) => {
        if (window.confirm('Remove this feature from the tracker?')) {
            actions.deleteFeatureStatus(id);
        }
    };

    // Update status inline
    const handleStatusChange = (id, newStatus) => {
        const updates = { id, status: newStatus };

        // Auto-set dates
        if (newStatus === 'in-progress' && !featureStatus.find(fs => fs.id === id)?.startDate) {
            updates.startDate = new Date().toISOString().split('T')[0];
        }
        if (newStatus === 'completed') {
            updates.completedDate = new Date().toISOString().split('T')[0];
        }

        actions.updateFeatureStatus(updates);
    };

    // Save edit
    const handleSaveEdit = (e) => {
        e.preventDefault();
        if (!editingStatus) return;

        actions.updateFeatureStatus({
            id: editingStatus.id,
            ...formData,
            startDate: formData.startDate || null,
            completedDate: formData.completedDate || null,
        });

        setIsEditModalOpen(false);
    };

    return (
        <div className="feature-status animate-fade-in">
            {/* Header */}
            <div className="feature-status-header">
                <div className="feature-status-filters">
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
                                className="form-input feature-status-search"
                                placeholder="Search features..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ paddingLeft: '36px' }}
                            />
                        </div>
                    </div>

                    <select
                        className="form-select feature-status-filter-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                            <option key={key} value={key}>{config.label}</option>
                        ))}
                    </select>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={handleOpenAddModal}
                    disabled={untrackedFeatures.length === 0}
                >
                    <FiPlus size={18} />
                    Track Feature
                </button>
            </div>

            {/* Status Cards */}
            <div className="status-cards-grid">
                {filteredStatuses.length > 0 ? (
                    filteredStatuses.map(fs => {
                        const feature = getFeature(fs.featureId);
                        const module = feature ? getModule(feature.module) : null;

                        return (
                            <div key={fs.id} className="glass-panel status-card">
                                <div className="status-card-header">
                                    <div className="status-card-title">
                                        <h3 className="status-card-name">{feature?.name || 'Unknown Feature'}</h3>
                                        {module && (
                                            <span className="status-card-module" style={{ color: module.color }}>
                                                {module.name}
                                            </span>
                                        )}
                                    </div>
                                    <div className="status-card-actions">
                                        <button
                                            className="btn btn-ghost btn-icon-sm"
                                            onClick={() => handleEdit(fs)}
                                            title="Edit Details"
                                        >
                                            <FiEdit2 size={14} />
                                        </button>
                                        <button
                                            className="btn btn-ghost btn-icon-sm"
                                            onClick={() => handleDelete(fs.id)}
                                            title="Remove from Tracker"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Status Selector */}
                                <div className="status-selector">
                                    {Object.entries(STATUS_CONFIG).map(([key, config]) => {
                                        const StatusIcon = config.icon;
                                        return (
                                            <button
                                                key={key}
                                                className={`status-option status-option-${key} ${fs.status === key ? 'status-option-active' : ''}`}
                                                onClick={() => handleStatusChange(fs.id, key)}
                                            >
                                                <StatusIcon size={14} />
                                                {config.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Info */}
                                <div className="status-card-info">
                                    <div className="status-card-dates">
                                        <div className="status-card-date">
                                            <span className="status-card-date-label">Started</span>
                                            <span className="status-card-date-value">
                                                {fs.startDate ? format(parseISO(fs.startDate), 'MMM d, yyyy') : '—'}
                                            </span>
                                        </div>
                                        <div className="status-card-date">
                                            <span className="status-card-date-label">Completed</span>
                                            <span className="status-card-date-value">
                                                {fs.completedDate ? format(parseISO(fs.completedDate), 'MMM d, yyyy') : '—'}
                                            </span>
                                        </div>
                                    </div>
                                    {fs.notes && (
                                        <p className="status-card-notes">"{fs.notes}"</p>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="glass-panel empty-state status-empty">
                        <FiActivity className="empty-state-icon" />
                        <h3 className="empty-state-title">No features tracked</h3>
                        <p className="empty-state-text">
                            {searchQuery || statusFilter !== 'all'
                                ? 'Try adjusting your filters'
                                : 'Add features from the catalog to track their migration progress'}
                        </p>
                        {!searchQuery && statusFilter === 'all' && untrackedFeatures.length > 0 && (
                            <button className="btn btn-primary mt-4" onClick={handleOpenAddModal}>
                                <FiPlus size={18} />
                                Track Feature
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Add to Tracker Modal */}
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Track a Feature"
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setIsAddModalOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleAddToTracker}
                            disabled={!selectedFeatureId}
                        >
                            Start Tracking
                        </button>
                    </>
                }
            >
                <p className="text-muted mb-4">Select a feature from the catalog to track its migration progress:</p>

                {untrackedFeatures.length > 0 ? (
                    <div className="feature-picker-list">
                        {untrackedFeatures.map(feature => {
                            const module = getModule(feature.module);
                            return (
                                <div
                                    key={feature.id}
                                    className={`feature-picker-item ${selectedFeatureId === feature.id ? 'feature-picker-item-selected' : ''}`}
                                    onClick={() => setSelectedFeatureId(feature.id)}
                                >
                                    <div className="feature-picker-item-info">
                                        <span className="feature-picker-item-name">{feature.name}</span>
                                        {module && (
                                            <span className="feature-picker-item-module" style={{ color: module.color }}>
                                                {module.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-secondary">All features are already being tracked!</p>
                )}
            </Modal>

            {/* Edit Status Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit Feature Status"
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setIsEditModalOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleSaveEdit}
                        >
                            Save Changes
                        </button>
                    </>
                }
            >
                <form className="status-form" onSubmit={handleSaveEdit}>
                    <div className="form-group">
                        <label className="form-label">Status</label>
                        <select
                            className="form-select"
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        >
                            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                <option key={key} value={key}>{config.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="status-form-row">
                        <div className="form-group">
                            <label className="form-label">Start Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Completed Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.completedDate}
                                onChange={(e) => setFormData({ ...formData, completedDate: e.target.value })}
                                min={formData.startDate}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Notes</label>
                        <textarea
                            className="form-textarea"
                            placeholder="Any notes about the migration progress..."
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows={3}
                        />
                    </div>
                </form>
            </Modal>
        </div>
    );
}
