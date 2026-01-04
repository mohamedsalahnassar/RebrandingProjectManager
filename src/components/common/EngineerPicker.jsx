import React from 'react';
import { useState, useRef, useEffect } from 'react';
import { useProject } from '../../context/ProjectContext';
import { FiUser, FiX, FiCheck, FiCalendar } from 'react-icons/fi';
import { format, parseISO } from 'date-fns';
import './EngineerPicker.css';

/**
 * Engineer Picker component - shows available engineers with availability status
 * @param {string} moduleId - The module to check availability against
 * @param {string} platform - 'ios' or 'android'
 * @param {function} onSelect - Callback when engineer is selected
 * @param {function} onClose - Callback to close picker
 * @param {boolean} isOpen - Whether picker is open
 * @param {object} anchorRef - Reference to anchor element for positioning
 */
export default function EngineerPicker({
    moduleId,
    platform,
    onSelect,
    onClose,
    isOpen,
    anchorRef
}) {
    const { state, selectors } = useProject();
    const pickerRef = useRef(null);
    const [position, setPosition] = useState({ top: 0, left: 0 });

    // Get engineers for platform
    const engineers = selectors.getMembersByPlatform(platform);

    // Get existing assignments for this module/platform
    const existingAssignments = state.assignments.filter(
        a => a.module === moduleId && a.platform === platform
    );
    const assignedMemberIds = new Set(existingAssignments.map(a => a.memberId));

    // Calculate position
    useEffect(() => {
        if (isOpen && anchorRef?.current && pickerRef.current) {
            const anchorRect = anchorRef.current.getBoundingClientRect();
            const pickerRect = pickerRef.current.getBoundingClientRect();

            let top = anchorRect.bottom + 8;
            let left = anchorRect.left;

            // Adjust if going off screen
            if (left + pickerRect.width > window.innerWidth - 20) {
                left = window.innerWidth - pickerRect.width - 20;
            }
            if (top + pickerRect.height > window.innerHeight - 20) {
                top = anchorRect.top - pickerRect.height - 8;
            }

            setPosition({ top, left });
        }
    }, [isOpen, anchorRef]);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (pickerRef.current && !pickerRef.current.contains(e.target) &&
                anchorRef?.current && !anchorRef.current.contains(e.target)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose, anchorRef]);

    // Close on ESC
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEsc);
        }
        return () => document.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const getAvailabilityInfo = (availability) => {
        switch (availability) {
            case 'available':
                return { label: 'Available', color: 'var(--color-success)', bgColor: 'var(--color-success-glow)' };
            case 'partial':
                return { label: 'Partial', color: 'var(--color-warning)', bgColor: 'var(--color-warning-glow)' };
            case 'busy':
                return { label: 'Busy', color: 'var(--color-danger)', bgColor: 'var(--color-danger-glow)' };
            default:
                return { label: 'Unknown', color: 'var(--color-gray-500)', bgColor: 'var(--bg-tertiary)' };
        }
    };

    return (
        <div
            ref={pickerRef}
            className="engineer-picker"
            style={{ top: position.top, left: position.left }}
        >
            <div className="engineer-picker-header">
                <h4 className="engineer-picker-title">
                    Add {platform === 'ios' ? 'iOS' : 'Android'} Engineer
                </h4>
                <button className="btn btn-ghost btn-icon-sm" onClick={onClose}>
                    <FiX size={16} />
                </button>
            </div>

            <div className="engineer-picker-list">
                {engineers.length > 0 ? (
                    engineers.map(engineer => {
                        const isAssigned = assignedMemberIds.has(engineer.id);
                        const availability = selectors.isMemberAvailableForModule(engineer.id, moduleId);
                        const availInfo = getAvailabilityInfo(availability);
                        const conflicts = selectors.getMemberConflicts(engineer.id, moduleId);

                        return (
                            <div key={engineer.id} className="engineer-picker-item-wrapper">
                                <button
                                    className={`engineer-picker-item ${isAssigned ? 'engineer-picker-item-assigned' : ''}`}
                                    onClick={() => !isAssigned && onSelect(engineer.id)}
                                    disabled={isAssigned}
                                >
                                    <div className="engineer-picker-avatar">
                                        {engineer.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                    </div>

                                    <div className="engineer-picker-info">
                                        <span className="engineer-picker-name">{engineer.name}</span>
                                        <span className="engineer-picker-role">{engineer.role}</span>
                                    </div>

                                    <div className="engineer-picker-status">
                                        {isAssigned ? (
                                            <span className="engineer-picker-assigned">
                                                <FiCheck size={12} />
                                                Assigned
                                            </span>
                                        ) : (
                                            <span
                                                className="engineer-picker-availability"
                                                style={{
                                                    color: availInfo.color,
                                                    backgroundColor: availInfo.bgColor
                                                }}
                                            >
                                                {availInfo.label}
                                            </span>
                                        )}
                                    </div>
                                </button>

                                {/* Show conflicts for partial/busy engineers */}
                                {!isAssigned && conflicts.length > 0 && (
                                    <div className="engineer-picker-conflicts">
                                        {conflicts.map((conflict, idx) => (
                                            <div key={idx} className="conflict-item">
                                                <FiCalendar size={10} />
                                                <span
                                                    className="conflict-module"
                                                    style={{ color: conflict.moduleColor }}
                                                >
                                                    {conflict.moduleName}
                                                </span>
                                                <span className="conflict-dates">
                                                    {format(parseISO(conflict.startDate), 'MMM d')} – {format(parseISO(conflict.endDate), 'MMM d')}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })
                ) : (
                    <div className="engineer-picker-empty">
                        <FiUser size={24} />
                        <span>No {platform === 'ios' ? 'iOS' : 'Android'} engineers</span>
                    </div>
                )}
            </div>
        </div>
    );
}
