import { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiUsers,
    FiMail
} from 'react-icons/fi';
import './TeamManager.css';

// Common roles for filtering
const ROLE_OPTIONS = [
    'iOS Engineer',
    'Android Engineer',
    'QA Engineer',
    'Tech Lead',
    'Project Manager',
    'Designer',
    'Backend Engineer',
];

export default function TeamManager() {
    const { state, actions } = useProject();
    const { members, assignments } = state;

    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [formData, setFormData] = useState({ name: '', role: '', email: '' });

    // Get unique roles from members
    const availableRoles = useMemo(() => {
        const roles = [...new Set(members.map(m => m.role))];
        return roles.sort();
    }, [members]);

    // Filtered members
    const filteredMembers = useMemo(() => {
        return members.filter(member => {
            const matchesSearch =
                member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                member.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (member.email && member.email.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchesRole = roleFilter === 'all' || member.role === roleFilter;
            return matchesSearch && matchesRole;
        });
    }, [members, searchQuery, roleFilter]);

    // Get member statistics
    const getMemberStats = (memberId) => {
        const memberAssignments = assignments.filter(a => a.memberId === memberId);
        const active = memberAssignments.filter(a => a.status !== 'completed').length;
        const completed = memberAssignments.filter(a => a.status === 'completed').length;
        return { active, completed, total: memberAssignments.length };
    };

    // Get initials
    const getInitials = (name) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    // Get role badge class
    const getRoleBadgeClass = (role) => {
        const roleLower = role.toLowerCase();
        if (roleLower.includes('ios')) return 'role-badge-ios';
        if (roleLower.includes('android')) return 'role-badge-android';
        if (roleLower.includes('qa')) return 'role-badge-qa';
        return 'role-badge-other';
    };

    // Open modal for adding
    const handleAdd = () => {
        setEditingMember(null);
        setFormData({ name: '', role: '', email: '' });
        setIsModalOpen(true);
    };

    // Open modal for editing
    const handleEdit = (member) => {
        setEditingMember(member);
        setFormData({
            name: member.name,
            role: member.role,
            email: member.email || ''
        });
        setIsModalOpen(true);
    };

    // Delete member
    const handleDelete = (member) => {
        const stats = getMemberStats(member.id);
        if (stats.total > 0) {
            if (!window.confirm(`${member.name} has ${stats.total} assignment(s). Deleting will also remove these assignments. Continue?`)) {
                return;
            }
        } else {
            if (!window.confirm(`Delete ${member.name}?`)) {
                return;
            }
        }
        actions.deleteMember(member.id);
    };

    // Save member
    const handleSave = (e) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.role.trim()) return;

        if (editingMember) {
            actions.updateMember({
                id: editingMember.id,
                name: formData.name.trim(),
                role: formData.role.trim(),
                email: formData.email.trim() || undefined,
            });
        } else {
            actions.addMember({
                name: formData.name.trim(),
                role: formData.role.trim(),
                email: formData.email.trim() || undefined,
            });
        }

        setIsModalOpen(false);
    };

    return (
        <div className="team-manager animate-fade-in">
            {/* Header */}
            <div className="team-header">
                <div className="team-filters">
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
                                className="form-input team-search"
                                placeholder="Search by name, role, or email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ paddingLeft: '36px' }}
                            />
                        </div>
                    </div>

                    <select
                        className="form-select team-role-filter"
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                    >
                        <option value="all">All Roles</option>
                        {availableRoles.map(role => (
                            <option key={role} value={role}>{role}</option>
                        ))}
                    </select>
                </div>

                <button className="btn btn-primary" onClick={handleAdd}>
                    <FiPlus size={18} />
                    Add Team Member
                </button>
            </div>

            {/* Team Grid */}
            <div className="team-grid">
                {filteredMembers.length > 0 ? (
                    filteredMembers.map(member => {
                        const stats = getMemberStats(member.id);
                        return (
                            <div key={member.id} className="glass-panel team-card">
                                <div className="team-card-header">
                                    <div className="avatar avatar-lg team-card-avatar">
                                        {getInitials(member.name)}
                                    </div>
                                    <div className="team-card-info">
                                        <h3 className="team-card-name">{member.name}</h3>
                                        <span className={`role-badge ${getRoleBadgeClass(member.role)}`}>
                                            {member.role}
                                        </span>
                                        {member.email && (
                                            <div className="team-card-email" style={{ marginTop: 'var(--spacing-2)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-1)' }}>
                                                <FiMail size={12} style={{ color: 'var(--text-tertiary)' }} />
                                                <span className="text-xs text-muted truncate">{member.email}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="team-card-actions">
                                        <button
                                            className="btn btn-ghost btn-icon-sm"
                                            onClick={() => handleEdit(member)}
                                            title="Edit"
                                        >
                                            <FiEdit2 size={14} />
                                        </button>
                                        <button
                                            className="btn btn-ghost btn-icon-sm"
                                            onClick={() => handleDelete(member)}
                                            title="Delete"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className="team-card-stats">
                                    <div className="team-card-stat">
                                        <div className="team-card-stat-value" style={{ color: 'var(--color-primary)' }}>
                                            {stats.active}
                                        </div>
                                        <div className="team-card-stat-label">Active</div>
                                    </div>
                                    <div className="team-card-stat">
                                        <div className="team-card-stat-value" style={{ color: 'var(--color-success)' }}>
                                            {stats.completed}
                                        </div>
                                        <div className="team-card-stat-label">Completed</div>
                                    </div>
                                    <div className="team-card-stat">
                                        <div className="team-card-stat-value">
                                            {stats.total}
                                        </div>
                                        <div className="team-card-stat-label">Total</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="glass-panel empty-state team-empty">
                        <FiUsers className="empty-state-icon" />
                        <h3 className="empty-state-title">No team members found</h3>
                        <p className="empty-state-text">
                            {searchQuery || roleFilter !== 'all'
                                ? 'Try adjusting your filters'
                                : 'Add team members to start managing your team'}
                        </p>
                        {!searchQuery && roleFilter === 'all' && (
                            <button className="btn btn-primary mt-4" onClick={handleAdd}>
                                <FiPlus size={18} />
                                Add Team Member
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingMember ? 'Edit Team Member' : 'Add Team Member'}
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
                            disabled={!formData.name.trim() || !formData.role.trim()}
                        >
                            {editingMember ? 'Save Changes' : 'Add Member'}
                        </button>
                    </>
                }
            >
                <form className="team-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="form-label form-label-required">Full Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., John Smith"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label form-label-required">Role</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., iOS Engineer"
                            list="role-suggestions"
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        />
                        <datalist id="role-suggestions">
                            {ROLE_OPTIONS.map(role => (
                                <option key={role} value={role} />
                            ))}
                        </datalist>
                        <span className="form-hint">Type or select from suggestions</span>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email (optional)</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="e.g., john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                </form>
            </Modal>
        </div>
    );
}
