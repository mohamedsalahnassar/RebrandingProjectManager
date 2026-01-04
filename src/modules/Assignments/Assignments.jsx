import { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import Modal from '../../components/common/Modal';
import {
    FiPlus,
    FiX,
    FiUsers,
    FiLayers,
    FiCalendar
} from 'react-icons/fi';
import { format, parseISO, isWithinInterval, addDays } from 'date-fns';
import './Assignments.css';

export default function Assignments() {
    const { state, actions, selectors } = useProject();
    const { members, modules, assignments } = state;

    // Planning period state
    const [planningStart, setPlanningStart] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [planningEnd, setPlanningEnd] = useState(format(addDays(new Date(), 30), 'yyyy-MM-dd'));

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAssignment, setEditingAssignment] = useState(null);
    const [formData, setFormData] = useState({
        module: '',
        memberId: '',
        platform: 'ios',
        startDate: planningStart,
        dueDate: planningEnd,
        testDueDate: '',
        status: 'pending',
    });

    // Drag state
    const [draggedMember, setDraggedMember] = useState(null);
    const [dragOverZone, setDragOverZone] = useState(null);

    // Check member availability for planning period
    const getMemberAvailability = (memberId) => {
        const memberAssignments = assignments.filter(a => a.memberId === memberId);

        const start = parseISO(planningStart);
        const end = parseISO(planningEnd);

        const hasConflict = memberAssignments.some(a => {
            const aStart = parseISO(a.startDate);
            const aEnd = parseISO(a.dueDate);
            return start <= aEnd && end >= aStart;
        });

        if (!hasConflict) return 'available';

        // Check if fully booked or partially
        const conflictCount = memberAssignments.filter(a => {
            const aStart = parseISO(a.startDate);
            const aEnd = parseISO(a.dueDate);
            return start <= aEnd && end >= aStart;
        }).length;

        return conflictCount >= 2 ? 'busy' : 'partial';
    };

    // Get assignments for a module and platform
    const getModuleAssignments = (moduleId, platform) => {
        return assignments.filter(a =>
            a.module === moduleId &&
            a.platform === platform
        );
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

    // Drag handlers
    const handleDragStart = (e, member) => {
        setDraggedMember(member);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDragEnd = () => {
        setDraggedMember(null);
        setDragOverZone(null);
    };

    const handleDragOver = (e, zoneId) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        setDragOverZone(zoneId);
    };

    const handleDragLeave = () => {
        setDragOverZone(null);
    };

    const handleDrop = (e, moduleId, platform) => {
        e.preventDefault();
        setDragOverZone(null);

        if (!draggedMember) return;

        // Check if already assigned
        const existing = assignments.find(a =>
            a.module === moduleId &&
            a.memberId === draggedMember.id &&
            a.platform === platform
        );

        if (existing) {
            alert('This member is already assigned to this module.');
            return;
        }

        // Open modal to configure assignment
        setEditingAssignment(null);
        setFormData({
            module: moduleId,
            memberId: draggedMember.id,
            platform,
            startDate: planningStart,
            dueDate: planningEnd,
            testDueDate: format(addDays(parseISO(planningEnd), 5), 'yyyy-MM-dd'),
            status: 'pending',
        });
        setIsModalOpen(true);
        setDraggedMember(null);
    };

    // Handle click on assignment chip
    const handleAssignmentClick = (assignment) => {
        setEditingAssignment(assignment);
        setFormData({
            module: assignment.module,
            memberId: assignment.memberId,
            platform: assignment.platform,
            startDate: assignment.startDate,
            dueDate: assignment.dueDate,
            testDueDate: assignment.testDueDate || '',
            status: assignment.status,
        });
        setIsModalOpen(true);
    };

    // Remove assignment
    const handleRemoveAssignment = (e, assignmentId) => {
        e.stopPropagation();
        if (window.confirm('Remove this assignment?')) {
            actions.deleteAssignment(assignmentId);
        }
    };

    // Save assignment
    const handleSave = (e) => {
        e.preventDefault();

        if (editingAssignment) {
            actions.updateAssignment({
                id: editingAssignment.id,
                ...formData,
            });
        } else {
            actions.addAssignment(formData);
        }

        setIsModalOpen(false);
    };

    // Get status color
    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'var(--color-success)';
            case 'in-progress': return 'var(--color-primary)';
            case 'blocked': return 'var(--color-danger)';
            default: return 'var(--color-gray-500)';
        }
    };

    // Add new assignment button handler
    const handleAddNew = () => {
        setEditingAssignment(null);
        setFormData({
            module: modules[0]?.id || '',
            memberId: members[0]?.id || '',
            platform: 'ios',
            startDate: planningStart,
            dueDate: planningEnd,
            testDueDate: format(addDays(parseISO(planningEnd), 5), 'yyyy-MM-dd'),
            status: 'pending',
        });
        setIsModalOpen(true);
    };

    return (
        <div className="assignments animate-fade-in">
            {/* Planning Period Header */}
            <div className="planning-header">
                <div className="planning-period">
                    <span className="planning-period-label">
                        <FiCalendar style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                        Planning Period:
                    </span>
                    <div className="planning-period-inputs">
                        <input
                            type="date"
                            className="form-input planning-period-input"
                            value={planningStart}
                            onChange={(e) => setPlanningStart(e.target.value)}
                        />
                        <span className="text-muted">to</span>
                        <input
                            type="date"
                            className="form-input planning-period-input"
                            value={planningEnd}
                            onChange={(e) => setPlanningEnd(e.target.value)}
                        />
                    </div>
                </div>

                <button className="btn btn-primary" onClick={handleAddNew}>
                    <FiPlus size={18} />
                    Add Assignment
                </button>
            </div>

            {/* Main Layout */}
            <div className="assignments-layout">
                {/* Resource Pool Sidebar */}
                <div className="glass-panel resource-pool">
                    <div className="resource-pool-header">
                        <h3 className="resource-pool-title">
                            <FiUsers style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                            Resource Pool
                        </h3>
                        <p className="resource-pool-subtitle">Drag engineers to assign</p>
                    </div>

                    <div className="resource-pool-list">
                        {members.map(member => {
                            const availability = getMemberAvailability(member.id);
                            return (
                                <div
                                    key={member.id}
                                    className={`resource-item ${draggedMember?.id === member.id ? 'dragging' : ''}`}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, member)}
                                    onDragEnd={handleDragEnd}
                                >
                                    <div className="avatar avatar-sm resource-avatar">
                                        {getInitials(member.name)}
                                    </div>
                                    <div className="resource-info">
                                        <div className="resource-name">{member.name}</div>
                                        <div className="resource-role">{member.role}</div>
                                    </div>
                                    <div className="resource-status">
                                        <div
                                            className={`availability-dot availability-dot-${availability}`}
                                            title={availability === 'available' ? 'Available' : availability === 'busy' ? 'Fully booked' : 'Partially available'}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Matrix Grid */}
                <div className="matrix-container">
                    {modules.length > 0 ? (
                        <div className="glass-panel" style={{ padding: 'var(--spacing-4)' }}>
                            {/* Header */}
                            <div className="matrix-row matrix-header">
                                <div className="matrix-header-cell">Module</div>
                                <div className="matrix-header-cell">iOS Team</div>
                                <div className="matrix-header-cell">Android Team</div>
                            </div>

                            {/* Module Rows */}
                            <div className="matrix-grid">
                                {modules.map(module => (
                                    <div key={module.id} className="matrix-row">
                                        {/* Module Cell */}
                                        <div className="matrix-module-cell">
                                            <div
                                                className="matrix-module-icon"
                                                style={{
                                                    backgroundColor: `${module.color}20`,
                                                    color: module.color
                                                }}
                                            >
                                                <FiLayers />
                                            </div>
                                            <span className="matrix-module-name">{module.name}</span>
                                        </div>

                                        {/* iOS Drop Zone */}
                                        <div
                                            className={`drop-zone ${dragOverZone === `${module.id}-ios` ? 'drag-over' : ''}`}
                                            onDragOver={(e) => handleDragOver(e, `${module.id}-ios`)}
                                            onDragLeave={handleDragLeave}
                                            onDrop={(e) => handleDrop(e, module.id, 'ios')}
                                        >
                                            {getModuleAssignments(module.id, 'ios').map(assignment => {
                                                const member = selectors.getMemberById(assignment.memberId);
                                                return (
                                                    <div
                                                        key={assignment.id}
                                                        className="assignment-chip"
                                                        onClick={() => handleAssignmentClick(assignment)}
                                                    >
                                                        <div className="avatar assignment-chip-avatar">
                                                            {member ? getInitials(member.name) : '?'}
                                                        </div>
                                                        <span className="assignment-chip-name">
                                                            {member?.name || 'Unknown'}
                                                        </span>
                                                        <span
                                                            className="assignment-chip-status"
                                                            style={{ backgroundColor: getStatusColor(assignment.status) }}
                                                        />
                                                        <button
                                                            className="assignment-chip-remove"
                                                            onClick={(e) => handleRemoveAssignment(e, assignment.id)}
                                                        >
                                                            <FiX size={12} />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            {getModuleAssignments(module.id, 'ios').length === 0 && (
                                                <span className="drop-zone-empty">Drop iOS engineers here</span>
                                            )}
                                        </div>

                                        {/* Android Drop Zone */}
                                        <div
                                            className={`drop-zone ${dragOverZone === `${module.id}-android` ? 'drag-over' : ''}`}
                                            onDragOver={(e) => handleDragOver(e, `${module.id}-android`)}
                                            onDragLeave={handleDragLeave}
                                            onDrop={(e) => handleDrop(e, module.id, 'android')}
                                        >
                                            {getModuleAssignments(module.id, 'android').map(assignment => {
                                                const member = selectors.getMemberById(assignment.memberId);
                                                return (
                                                    <div
                                                        key={assignment.id}
                                                        className="assignment-chip"
                                                        onClick={() => handleAssignmentClick(assignment)}
                                                    >
                                                        <div className="avatar assignment-chip-avatar">
                                                            {member ? getInitials(member.name) : '?'}
                                                        </div>
                                                        <span className="assignment-chip-name">
                                                            {member?.name || 'Unknown'}
                                                        </span>
                                                        <span
                                                            className="assignment-chip-status"
                                                            style={{ backgroundColor: getStatusColor(assignment.status) }}
                                                        />
                                                        <button
                                                            className="assignment-chip-remove"
                                                            onClick={(e) => handleRemoveAssignment(e, assignment.id)}
                                                        >
                                                            <FiX size={12} />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            {getModuleAssignments(module.id, 'android').length === 0 && (
                                                <span className="drop-zone-empty">Drop Android engineers here</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="glass-panel empty-state matrix-empty">
                            <FiLayers className="empty-state-icon" />
                            <h3 className="empty-state-title">No modules configured</h3>
                            <p className="empty-state-text">Add modules in Settings to start creating assignments</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Assignment Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingAssignment ? 'Edit Assignment' : 'New Assignment'}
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
                            disabled={!formData.module || !formData.memberId}
                        >
                            {editingAssignment ? 'Save Changes' : 'Create Assignment'}
                        </button>
                    </>
                }
            >
                <form className="assignment-form" onSubmit={handleSave}>
                    <div className="assignment-form-row">
                        <div className="form-group">
                            <label className="form-label form-label-required">Module</label>
                            <select
                                className="form-select"
                                value={formData.module}
                                onChange={(e) => setFormData({ ...formData, module: e.target.value })}
                            >
                                <option value="">Select module</option>
                                {modules.map(m => (
                                    <option key={m.id} value={m.id}>{m.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label form-label-required">Assignee</label>
                            <select
                                className="form-select"
                                value={formData.memberId}
                                onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                            >
                                <option value="">Select engineer</option>
                                {members.map(m => (
                                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="assignment-form-row">
                        <div className="form-group">
                            <label className="form-label">Platform</label>
                            <select
                                className="form-select"
                                value={formData.platform}
                                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                            >
                                <option value="ios">iOS</option>
                                <option value="android">Android</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Status</label>
                            <select
                                className="form-select"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="pending">Pending</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="blocked">Blocked</option>
                            </select>
                        </div>
                    </div>

                    <div className="assignment-form-row">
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
                            <label className="form-label">Due Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.dueDate}
                                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Test Due Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={formData.testDueDate}
                            onChange={(e) => setFormData({ ...formData, testDueDate: e.target.value })}
                        />
                        <span className="form-hint">Optional deadline for QA testing</span>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
