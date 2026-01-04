import { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiCalendar,
    FiTag,
    FiCheckCircle,
    FiClock,
    FiAlertTriangle
} from 'react-icons/fi';
import { format, parseISO, isPast, isFuture, isWithinInterval, differenceInDays } from 'date-fns';
import './ReleaseManager.css';

export default function ReleaseManager() {
    const { state, actions } = useProject();
    const { releases } = state;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRelease, setEditingRelease] = useState(null);
    const [formData, setFormData] = useState({
        version: '',
        uatStart: '',
        uatEnd: '',
        goLiveDate: '',
    });

    // Sort releases by go-live date
    const sortedReleases = useMemo(() => {
        return [...releases].sort((a, b) =>
            new Date(a.goLiveDate) - new Date(b.goLiveDate)
        );
    }, [releases]);

    // Get release status
    const getReleaseStatus = (release) => {
        const today = new Date();
        const uatStart = parseISO(release.uatStart);
        const uatEnd = parseISO(release.uatEnd);
        const goLive = parseISO(release.goLiveDate);

        if (isPast(goLive)) {
            return { label: 'Released', color: 'success', icon: FiCheckCircle };
        }

        if (isWithinInterval(today, { start: uatStart, end: uatEnd })) {
            return { label: 'In UAT', color: 'warning', icon: FiClock };
        }

        if (isFuture(uatStart)) {
            const daysUntil = differenceInDays(uatStart, today);
            return {
                label: `UAT in ${daysUntil}d`,
                color: daysUntil <= 7 ? 'primary' : 'neutral',
                icon: FiCalendar
            };
        }

        if (isPast(uatEnd) && isFuture(goLive)) {
            return { label: 'UAT Complete', color: 'primary', icon: FiCheckCircle };
        }

        return { label: 'Upcoming', color: 'neutral', icon: FiCalendar };
    };

    // Calculate timeline positions (percentage)
    const getTimelinePositions = (release) => {
        const uatStart = parseISO(release.uatStart);
        const uatEnd = parseISO(release.uatEnd);
        const goLive = parseISO(release.goLiveDate);
        const today = new Date();

        // Use goLive as 100%
        const totalDays = differenceInDays(goLive, uatStart);
        if (totalDays <= 0) return { uatWidth: 100, goLivePos: 100, todayPos: null };

        const uatDays = differenceInDays(uatEnd, uatStart);
        const uatWidth = Math.min(100, (uatDays / totalDays) * 100);

        const todayDays = differenceInDays(today, uatStart);
        const todayPos = todayDays >= 0 && todayDays <= totalDays
            ? (todayDays / totalDays) * 100
            : null;

        return { uatWidth, goLivePos: 100, todayPos };
    };

    // Open modal for adding
    const handleAdd = () => {
        setEditingRelease(null);
        setFormData({
            version: '',
            uatStart: format(new Date(), 'yyyy-MM-dd'),
            uatEnd: '',
            goLiveDate: '',
        });
        setIsModalOpen(true);
    };

    // Open modal for editing
    const handleEdit = (release) => {
        setEditingRelease(release);
        setFormData({
            version: release.version,
            uatStart: release.uatStart,
            uatEnd: release.uatEnd,
            goLiveDate: release.goLiveDate,
        });
        setIsModalOpen(true);
    };

    // Delete release
    const handleDelete = (release) => {
        if (window.confirm(`Delete release ${release.version}?`)) {
            actions.deleteRelease(release.id);
        }
    };

    // Save release
    const handleSave = (e) => {
        e.preventDefault();
        if (!formData.version.trim() || !formData.uatStart || !formData.uatEnd || !formData.goLiveDate) {
            return;
        }

        if (editingRelease) {
            actions.updateRelease({
                id: editingRelease.id,
                version: formData.version.trim(),
                uatStart: formData.uatStart,
                uatEnd: formData.uatEnd,
                goLiveDate: formData.goLiveDate,
            });
        } else {
            actions.addRelease({
                version: formData.version.trim(),
                uatStart: formData.uatStart,
                uatEnd: formData.uatEnd,
                goLiveDate: formData.goLiveDate,
            });
        }

        setIsModalOpen(false);
    };

    return (
        <div className="release-manager animate-fade-in">
            {/* Header */}
            <div className="release-header">
                <div></div>
                <button className="btn btn-primary" onClick={handleAdd}>
                    <FiPlus size={18} />
                    Add Release
                </button>
            </div>

            {/* Release Cards */}
            <div className="release-grid">
                {sortedReleases.length > 0 ? (
                    sortedReleases.map(release => {
                        const status = getReleaseStatus(release);
                        const timeline = getTimelinePositions(release);
                        const StatusIcon = status.icon;

                        return (
                            <div key={release.id} className="glass-panel release-card">
                                <div className="release-card-header">
                                    <div className="release-card-version">
                                        <div className="release-card-version-icon">
                                            <FiTag size={18} />
                                        </div>
                                        {release.version}
                                    </div>
                                    <div className="release-card-actions">
                                        <button
                                            className="btn btn-ghost btn-icon-sm"
                                            onClick={() => handleEdit(release)}
                                            title="Edit"
                                        >
                                            <FiEdit2 size={14} />
                                        </button>
                                        <button
                                            className="btn btn-ghost btn-icon-sm"
                                            onClick={() => handleDelete(release)}
                                            title="Delete"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Timeline */}
                                <div className="release-timeline">
                                    <div className="release-timeline-bar">
                                        <div
                                            className="release-timeline-uat"
                                            style={{ width: `${timeline.uatWidth}%` }}
                                        />
                                        {timeline.todayPos !== null && (
                                            <div
                                                className="release-timeline-today"
                                                style={{ left: `${timeline.todayPos}%` }}
                                            />
                                        )}
                                        <div
                                            className="release-timeline-golive"
                                            style={{ right: 0 }}
                                        />
                                    </div>
                                    <div className="release-timeline-labels">
                                        <span>UAT Start</span>
                                        <span>Go-Live</span>
                                    </div>
                                </div>

                                {/* Dates */}
                                <div className="release-dates">
                                    <div className="release-date">
                                        <div className="release-date-label">UAT Start</div>
                                        <div className="release-date-value release-date-value-uat-start">
                                            {format(parseISO(release.uatStart), 'MMM d')}
                                        </div>
                                    </div>
                                    <div className="release-date">
                                        <div className="release-date-label">UAT End</div>
                                        <div className="release-date-value release-date-value-uat-end">
                                            {format(parseISO(release.uatEnd), 'MMM d')}
                                        </div>
                                    </div>
                                    <div className="release-date">
                                        <div className="release-date-label">Go-Live</div>
                                        <div className="release-date-value release-date-value-golive">
                                            {format(parseISO(release.goLiveDate), 'MMM d')}
                                        </div>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="release-status">
                                    <span className={`badge badge-${status.color}`}>
                                        <StatusIcon size={12} />
                                        {status.label}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="glass-panel empty-state release-empty">
                        <FiCalendar className="empty-state-icon" />
                        <h3 className="empty-state-title">No releases yet</h3>
                        <p className="empty-state-text">Create releases to track UAT and go-live dates</p>
                        <button className="btn btn-primary mt-4" onClick={handleAdd}>
                            <FiPlus size={18} />
                            Add Release
                        </button>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingRelease ? 'Edit Release' : 'Add Release'}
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
                            disabled={!formData.version.trim() || !formData.uatStart || !formData.uatEnd || !formData.goLiveDate}
                        >
                            {editingRelease ? 'Save Changes' : 'Add Release'}
                        </button>
                    </>
                }
            >
                <form className="release-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="form-label form-label-required">Version</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., v2.0.0"
                            value={formData.version}
                            onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                            autoFocus
                        />
                    </div>

                    <div className="release-form-row">
                        <div className="form-group">
                            <label className="form-label form-label-required">UAT Start</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.uatStart}
                                onChange={(e) => setFormData({ ...formData, uatStart: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label form-label-required">UAT End</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.uatEnd}
                                onChange={(e) => setFormData({ ...formData, uatEnd: e.target.value })}
                                min={formData.uatStart}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label form-label-required">Go-Live Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={formData.goLiveDate}
                            onChange={(e) => setFormData({ ...formData, goLiveDate: e.target.value })}
                            min={formData.uatEnd}
                        />
                        <span className="form-hint">The date when the release will be deployed to production</span>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
