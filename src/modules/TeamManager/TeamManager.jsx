import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { getInitials, formatDate, filterBySearch } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import { IoSearch, IoAdd, IoPerson, IoTrash, IoCalendar } from 'react-icons/io5';
import './TeamManager.css';

const PLATFORM_OPTIONS = [
    { value: 'ios', label: 'iOS' },
    { value: 'android', label: 'Android' },
    { value: 'qa', label: 'QA' },
    { value: 'both', label: 'Both' },
];

const LEAVE_TYPES = [
    { value: 'annual', label: 'Annual Leave' },
    { value: 'sick', label: 'Sick Leave' },
    { value: 'other', label: 'Other' },
];

export default function TeamManager() {
    const {
        members,
        leaves,
        addMember,
        updateMember,
        deleteMember,
        addLeave,
        updateLeave,
        deleteLeave,
        getLeavesByMember
    } = useProject();

    const [search, setSearch] = useState('');
    const [selectedMember, setSelectedMember] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newMember, setNewMember] = useState({ name: '', role: '', email: '', platform: 'both' });
    const [newLeave, setNewLeave] = useState({ startDate: '', endDate: '', reason: '', type: 'annual' });

    const filteredMembers = filterBySearch(members, search, ['name', 'role', 'email']);

    const handleAddMember = () => {
        if (newMember.name.trim() && newMember.role.trim()) {
            addMember(newMember);
            setNewMember({ name: '', role: '', email: '', platform: 'both' });
            setShowAddModal(false);
        }
    };

    const handleAddLeave = () => {
        if (selectedMember && newLeave.startDate && newLeave.endDate) {
            addLeave({
                memberId: selectedMember.id,
                ...newLeave
            });
            setNewLeave({ startDate: '', endDate: '', reason: '', type: 'annual' });
        }
    };

    const memberLeaves = selectedMember ? getLeavesByMember(selectedMember.id) : [];

    return (
        <div className="team-manager">
            <header className="page-header">
                <h1 className="page-title">Team Manager</h1>
                <p className="page-subtitle">Manage team members and their leaves</p>
            </header>

            {/* Search & Add */}
            <div className="search-bar">
                <div className="search-input-wrapper">
                    <IoSearch size={18} />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search team members..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    <IoAdd /> Add Member
                </button>
            </div>

            {/* Member Cards Grid */}
            <div className="member-grid">
                {filteredMembers.map(member => (
                    <div
                        key={member.id}
                        className="member-card"
                        onClick={() => setSelectedMember(member)}
                    >
                        <div className="member-card-header">
                            <div className="member-avatar">
                                {getInitials(member.name)}
                            </div>
                            <div className="member-info">
                                <div className="member-name">{member.name}</div>
                                <div className="member-role">{member.role}</div>
                            </div>
                            <span className="member-platform">{member.platform?.toUpperCase() || 'BOTH'}</span>
                        </div>
                        {member.email && (
                            <div className="member-email text-muted text-sm">{member.email}</div>
                        )}
                        <div className="member-leaves-preview">
                            {getLeavesByMember(member.id).length > 0 && (
                                <span className="badge badge-info">
                                    <IoCalendar size={12} /> {getLeavesByMember(member.id).length} leave(s)
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredMembers.length === 0 && (
                <div className="glass-card">
                    <div className="empty-state">
                        <IoPerson className="empty-state-icon" />
                        <p className="empty-state-title">No team members found</p>
                        <p className="empty-state-text">
                            {search ? 'Try adjusting your search' : 'Click "Add Member" to add your first team member'}
                        </p>
                    </div>
                </div>
            )}

            {/* Add Member Modal */}
            <Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="Add Team Member"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleAddMember}>Add Member</button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={newMember.name}
                        onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                        placeholder="Full name"
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Role *</label>
                    <input
                        type="text"
                        className="form-input"
                        value={newMember.role}
                        onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                        placeholder="Job title"
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                        type="email"
                        className="form-input"
                        value={newMember.email}
                        onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                        placeholder="email@example.com"
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Platform</label>
                    <select
                        className="form-select"
                        value={newMember.platform}
                        onChange={(e) => setNewMember({ ...newMember, platform: e.target.value })}
                    >
                        {PLATFORM_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
            </Modal>

            {/* Member Detail Modal */}
            <Modal
                isOpen={!!selectedMember}
                onClose={() => setSelectedMember(null)}
                title={selectedMember?.name || 'Member Details'}
                size="lg"
            >
                {selectedMember && (
                    <div className="member-detail">
                        <div className="member-detail-grid">
                            {/* Profile Section */}
                            <div className="member-detail-section">
                                <h4>Profile</h4>
                                <div className="form-group">
                                    <label className="form-label">Name</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={selectedMember.name}
                                        onChange={(e) => {
                                            updateMember(selectedMember.id, { name: e.target.value });
                                            setSelectedMember({ ...selectedMember, name: e.target.value });
                                        }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Role</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={selectedMember.role}
                                        onChange={(e) => {
                                            updateMember(selectedMember.id, { role: e.target.value });
                                            setSelectedMember({ ...selectedMember, role: e.target.value });
                                        }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        value={selectedMember.email || ''}
                                        onChange={(e) => {
                                            updateMember(selectedMember.id, { email: e.target.value });
                                            setSelectedMember({ ...selectedMember, email: e.target.value });
                                        }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Platform</label>
                                    <select
                                        className="form-select"
                                        value={selectedMember.platform || 'both'}
                                        onChange={(e) => {
                                            updateMember(selectedMember.id, { platform: e.target.value });
                                            setSelectedMember({ ...selectedMember, platform: e.target.value });
                                        }}
                                    >
                                        {PLATFORM_OPTIONS.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    className="btn btn-secondary"
                                    style={{ color: 'var(--color-error)' }}
                                    onClick={() => {
                                        deleteMember(selectedMember.id);
                                        setSelectedMember(null);
                                    }}
                                >
                                    <IoTrash /> Delete Member
                                </button>
                            </div>

                            {/* Leaves Section */}
                            <div className="member-detail-section">
                                <h4>Leaves</h4>

                                {/* Add Leave Form */}
                                <div className="add-leave-form">
                                    <div className="leave-form-row">
                                        <div className="form-group">
                                            <label className="form-label">Start Date</label>
                                            <input
                                                type="date"
                                                className="form-input"
                                                value={newLeave.startDate}
                                                onChange={(e) => setNewLeave({ ...newLeave, startDate: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">End Date</label>
                                            <input
                                                type="date"
                                                className="form-input"
                                                value={newLeave.endDate}
                                                onChange={(e) => setNewLeave({ ...newLeave, endDate: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Type</label>
                                        <select
                                            className="form-select"
                                            value={newLeave.type}
                                            onChange={(e) => setNewLeave({ ...newLeave, type: e.target.value })}
                                        >
                                            {LEAVE_TYPES.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Reason</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={newLeave.reason}
                                            onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                                            placeholder="Optional"
                                        />
                                    </div>
                                    <button className="btn btn-primary btn-sm" onClick={handleAddLeave}>
                                        <IoAdd /> Add Leave
                                    </button>
                                </div>

                                {/* Leave List */}
                                <div className="leaves-list">
                                    {memberLeaves.length === 0 ? (
                                        <p className="text-muted text-sm">No leaves scheduled</p>
                                    ) : (
                                        memberLeaves.map(leave => (
                                            <div key={leave.id} className="leave-item">
                                                <div className="leave-item-info">
                                                    <span className="badge badge-info">{leave.type}</span>
                                                    <span className="leave-dates">
                                                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                                                    </span>
                                                    {leave.reason && <span className="text-muted text-sm">{leave.reason}</span>}
                                                </div>
                                                <button
                                                    className="btn btn-ghost btn-icon btn-sm"
                                                    onClick={() => deleteLeave(leave.id)}
                                                >
                                                    <IoTrash size={14} />
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
