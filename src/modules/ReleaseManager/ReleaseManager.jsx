import React, { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import { formatDate, sortByDate } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import { IoRocket, IoAdd, IoTrash, IoCalendar, IoPencil } from 'react-icons/io5';
import './ReleaseManager.css';

export default function ReleaseManager() {
    const { releases, addRelease, updateRelease, deleteRelease } = useProject();
    const [showModal, setShowModal] = useState(false);
    const [editingRelease, setEditingRelease] = useState(null);
    const [form, setForm] = useState({ version: '', uatStart: '', uatEnd: '', goLiveDate: '' });

    const sortedReleases = useMemo(() => sortByDate(releases, 'goLiveDate'), [releases]);

    const openAdd = () => {
        setEditingRelease(null);
        setForm({ version: '', uatStart: '', uatEnd: '', goLiveDate: '' });
        setShowModal(true);
    };

    const openEdit = (release) => {
        setEditingRelease(release);
        setForm({
            version: release.version,
            uatStart: release.uatStart,
            uatEnd: release.uatEnd,
            goLiveDate: release.goLiveDate
        });
        setShowModal(true);
    };

    const handleSave = () => {
        if (form.version.trim()) {
            if (editingRelease) {
                updateRelease(editingRelease.id, form);
            } else {
                addRelease(form);
            }
            setShowModal(false);
            setForm({ version: '', uatStart: '', uatEnd: '', goLiveDate: '' });
        }
    };

    const getTimelinePosition = (release) => {
        const today = new Date();
        const uat = new Date(release.uatStart);
        const goLive = new Date(release.goLiveDate);

        if (today < uat) return 'upcoming';
        if (today >= uat && today <= goLive) return 'active';
        return 'completed';
    };

    return (
        <div className="release-manager">
            <header className="page-header">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="page-title">Release Manager</h1>
                        <p className="page-subtitle">Define release versions with key dates</p>
                    </div>
                    <button className="btn btn-primary" onClick={openAdd}>
                        <IoAdd /> Add Release
                    </button>
                </div>
            </header>

            {/* Release Cards */}
            <div className="release-grid">
                {sortedReleases.map(release => {
                    const state = getTimelinePosition(release);

                    return (
                        <div key={release.id} className={`release-card glass-card ${state}`}>
                            <div className="release-card-header">
                                <div className="release-version">
                                    <IoRocket />
                                    <span>{release.version}</span>
                                </div>
                                <div className="release-actions">
                                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(release)}>
                                        <IoPencil size={16} />
                                    </button>
                                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => deleteRelease(release.id)}>
                                        <IoTrash size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="release-timeline">
                                <div className={`timeline-phase ${state === 'active' ? 'current' : state === 'completed' ? 'done' : ''}`}>
                                    <div className="timeline-phase-label">UAT</div>
                                    <div className="timeline-phase-dates">
                                        {formatDate(release.uatStart, 'MMM d')} - {formatDate(release.uatEnd, 'MMM d')}
                                    </div>
                                </div>
                                <div className="timeline-connector"></div>
                                <div className={`timeline-phase golive ${state === 'completed' ? 'done' : ''}`}>
                                    <div className="timeline-phase-label">Go-Live</div>
                                    <div className="timeline-phase-dates">{formatDate(release.goLiveDate, 'MMM d, yyyy')}</div>
                                </div>
                            </div>

                            <div className={`release-status-badge ${state}`}>
                                {state === 'upcoming' && 'Upcoming'}
                                {state === 'active' && 'In Progress'}
                                {state === 'completed' && 'Released'}
                            </div>
                        </div>
                    );
                })}
            </div>

            {sortedReleases.length === 0 && (
                <div className="glass-card">
                    <div className="empty-state">
                        <IoRocket className="empty-state-icon" />
                        <p className="empty-state-title">No releases defined</p>
                        <p className="empty-state-text">Click "Add Release" to create your first release</p>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingRelease ? 'Edit Release' : 'Add Release'}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave}>
                            {editingRelease ? 'Save Changes' : 'Add Release'}
                        </button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="form-label">Version *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={form.version}
                        onChange={(e) => setForm({ ...form, version: e.target.value })}
                        placeholder="e.g., v2.0.0"
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">UAT Start Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={form.uatStart}
                        onChange={(e) => setForm({ ...form, uatStart: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">UAT End Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={form.uatEnd}
                        onChange={(e) => setForm({ ...form, uatEnd: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Go-Live Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={form.goLiveDate}
                        onChange={(e) => setForm({ ...form, goLiveDate: e.target.value })}
                    />
                </div>
            </Modal>
        </div>
    );
}
