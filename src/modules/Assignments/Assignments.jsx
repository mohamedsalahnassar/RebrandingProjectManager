import React from 'react';
import { useState, useRef } from 'react';
import { useProject } from '../../context/ProjectContext';
import EngineerPicker from '../../components/common/EngineerPicker';
import InlineEdit from '../../components/common/InlineEdit';
import {
    FiPlus,
    FiTrash2,
    FiSmartphone,
    FiLayers,
    FiCalendar
} from 'react-icons/fi';
import { format, parseISO } from 'date-fns';
import './Assignments.css';

export default function Assignments() {
    const { state, actions, selectors } = useProject();
    const { modules, assignments, members } = state;

    // Picker state
    const [pickerOpen, setPickerOpen] = useState(null); // { moduleId, platform }
    const addButtonRefs = useRef({});

    // Get member by ID
    const getMember = (memberId) => selectors.getMemberById(memberId);

    // Get assignments for a module/platform
    const getModuleAssignments = (moduleId, platform) => {
        return assignments.filter(a => a.module === moduleId && a.platform === platform);
    };

    // Open picker
    const handleOpenPicker = (moduleId, platform) => {
        setPickerOpen({ moduleId, platform });
    };

    // Close picker
    const handleClosePicker = () => {
        setPickerOpen(null);
    };

    // Add assignment
    const handleAddAssignment = (moduleId, platform, memberId) => {
        actions.addAssignment({
            module: moduleId,
            platform,
            memberId,
            status: 'pending',
        });
        handleClosePicker();
    };

    // Remove assignment
    const handleRemoveAssignment = (assignmentId) => {
        actions.deleteAssignment(assignmentId);
    };

    // Update module date
    const handleUpdateModuleDate = (moduleId, field, value) => {
        actions.updateModule({ id: moduleId, [field]: value });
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

    // Set ref for add button
    const setAddButtonRef = (moduleId, platform, el) => {
        addButtonRefs.current[`${moduleId}-${platform}`] = el;
    };

    // Get current picker anchor ref
    const getPickerAnchorRef = () => {
        if (!pickerOpen) return null;
        const key = `${pickerOpen.moduleId}-${pickerOpen.platform}`;
        return { current: addButtonRefs.current[key] };
    };

    // Format date for display
    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return 'Set date';
        try {
            return format(parseISO(dateStr), 'MMM d, yyyy');
        } catch {
            return dateStr;
        }
    };

    return (
        <div className="assignments animate-fade-in">
            {/* Header */}
            <div className="assignments-header">
                <div className="assignments-info">
                    <div className="assignments-legend">
                        <span className="legend-item">
                            <span className="legend-dot legend-dot-available" />
                            Available
                        </span>
                        <span className="legend-item">
                            <span className="legend-dot legend-dot-partial" />
                            Partial Overlap
                        </span>
                        <span className="legend-item">
                            <span className="legend-dot legend-dot-busy" />
                            Busy
                        </span>
                    </div>
                </div>
            </div>

            {/* Assignments Grid */}
            {modules.length > 0 ? (
                <div className="assignments-grid">
                    {modules.map(module => {
                        const iosAssignments = getModuleAssignments(module.id, 'ios');
                        const androidAssignments = getModuleAssignments(module.id, 'android');

                        return (
                            <div key={module.id} className="module-row glass-panel">
                                {/* Module Info */}
                                <div className="module-info">
                                    <div className="module-header">
                                        <div
                                            className="module-icon"
                                            style={{
                                                backgroundColor: `${module.color}20`,
                                                color: module.color
                                            }}
                                        >
                                            <FiLayers />
                                        </div>
                                        <span className="module-name">{module.name}</span>
                                    </div>
                                    <div className="module-dates">
                                        <span className="module-dates-label">
                                            <FiCalendar size={12} style={{ marginRight: '4px' }} />
                                            Schedule
                                        </span>
                                        <div className="module-dates-inline">
                                            <InlineEdit
                                                type="date"
                                                value={module.startDate || ''}
                                                onSave={(val) => handleUpdateModuleDate(module.id, 'startDate', val)}
                                                displayValue={formatDateDisplay(module.startDate)}
                                                placeholder="Start date"
                                            />
                                            <span className="date-separator">–</span>
                                            <InlineEdit
                                                type="date"
                                                value={module.endDate || ''}
                                                onSave={(val) => handleUpdateModuleDate(module.id, 'endDate', val)}
                                                displayValue={formatDateDisplay(module.endDate)}
                                                placeholder="End date"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* iOS Team */}
                                <div className="team-column">
                                    <div className="team-column-header team-column-header-ios">
                                        <FiSmartphone size={14} />
                                        iOS Team
                                    </div>
                                    <div className="assignments-list">
                                        {iosAssignments.map(assignment => {
                                            const member = getMember(assignment.memberId);
                                            if (!member) return null;

                                            return (
                                                <div key={assignment.id} className="assignment-chip">
                                                    <span className={`assignment-status-indicator assignment-status-${assignment.status}`} />
                                                    <div className="assignment-chip-avatar">
                                                        {getInitials(member.name)}
                                                    </div>
                                                    <div className="assignment-chip-info">
                                                        <span className="assignment-chip-name">{member.name}</span>
                                                        <span className="assignment-chip-role">{member.role}</span>
                                                    </div>
                                                    <div className="assignment-chip-actions">
                                                        <button
                                                            className="btn btn-ghost btn-icon-sm"
                                                            onClick={() => handleRemoveAssignment(assignment.id)}
                                                            title="Remove"
                                                        >
                                                            <FiTrash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        <button
                                            ref={(el) => setAddButtonRef(module.id, 'ios', el)}
                                            className="add-engineer-btn"
                                            onClick={() => handleOpenPicker(module.id, 'ios')}
                                        >
                                            <FiPlus size={14} />
                                            Add Engineer
                                        </button>
                                    </div>
                                </div>

                                {/* Android Team */}
                                <div className="team-column">
                                    <div className="team-column-header team-column-header-android">
                                        <FiSmartphone size={14} />
                                        Android Team
                                    </div>
                                    <div className="assignments-list">
                                        {androidAssignments.map(assignment => {
                                            const member = getMember(assignment.memberId);
                                            if (!member) return null;

                                            return (
                                                <div key={assignment.id} className="assignment-chip">
                                                    <span className={`assignment-status-indicator assignment-status-${assignment.status}`} />
                                                    <div className="assignment-chip-avatar">
                                                        {getInitials(member.name)}
                                                    </div>
                                                    <div className="assignment-chip-info">
                                                        <span className="assignment-chip-name">{member.name}</span>
                                                        <span className="assignment-chip-role">{member.role}</span>
                                                    </div>
                                                    <div className="assignment-chip-actions">
                                                        <button
                                                            className="btn btn-ghost btn-icon-sm"
                                                            onClick={() => handleRemoveAssignment(assignment.id)}
                                                            title="Remove"
                                                        >
                                                            <FiTrash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        <button
                                            ref={(el) => setAddButtonRef(module.id, 'android', el)}
                                            className="add-engineer-btn"
                                            onClick={() => handleOpenPicker(module.id, 'android')}
                                        >
                                            <FiPlus size={14} />
                                            Add Engineer
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="glass-panel empty-state assignments-empty">
                    <FiLayers className="empty-state-icon" />
                    <h3 className="empty-state-title">No modules defined</h3>
                    <p className="empty-state-text">Add modules in Settings to start assigning engineers</p>
                </div>
            )}

            {/* Engineer Picker */}
            {pickerOpen && (
                <EngineerPicker
                    moduleId={pickerOpen.moduleId}
                    platform={pickerOpen.platform}
                    isOpen={true}
                    onClose={handleClosePicker}
                    onSelect={(memberId) => handleAddAssignment(pickerOpen.moduleId, pickerOpen.platform, memberId)}
                    anchorRef={getPickerAnchorRef()}
                />
            )}
        </div>
    );
}
