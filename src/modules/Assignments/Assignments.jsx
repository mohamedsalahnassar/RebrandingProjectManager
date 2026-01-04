import React, { useState, useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import { formatDate, formatDateRange, getInitials, sortByDate, getDaysInRange, isWeekendDay } from '../../utils/helpers';
import { format, startOfMonth, endOfMonth, addMonths, eachDayOfInterval, parseISO, isWithinInterval } from 'date-fns';
import EngineerPicker from '../../components/common/EngineerPicker';
import InlineEdit from '../../components/common/InlineEdit';
import { IoAdd, IoCalendar, IoList, IoTrash, IoChevronBack, IoChevronForward, IoWarning } from 'react-icons/io5';
import './Assignments.css';

export default function Assignments() {
    const {
        modules,
        members,
        assignments,
        leaves,
        addAssignment,
        deleteAssignment,
        updateModule,
        getAssignmentsByModule,
        getMemberById
    } = useProject();

    const [viewMode, setViewMode] = useState('matrix'); // 'matrix' | 'calendar'
    const [pickerOpen, setPickerOpen] = useState(false);
    const [pickerConfig, setPickerConfig] = useState({ moduleId: null, platform: null });
    const [calendarMonth, setCalendarMonth] = useState(new Date());

    // Sort modules by start date
    const sortedModules = useMemo(() =>
        sortByDate(modules, 'startDate'),
        [modules]
    );

    const openPicker = (moduleId, platform) => {
        setPickerConfig({ moduleId, platform });
        setPickerOpen(true);
    };

    const handleAssign = (member) => {
        addAssignment({
            module: pickerConfig.moduleId,
            memberId: member.id,
            platform: pickerConfig.platform,
            status: 'pending'
        });
    };

    const getModuleAssignmentsFor = (moduleId, platform) => {
        return assignments.filter(a => a.module === moduleId && a.platform === platform);
    };

    const selectedModule = pickerConfig.moduleId ? modules.find(m => m.id === pickerConfig.moduleId) : null;

    // Calendar view helpers
    const calendarDays = useMemo(() => {
        const start = startOfMonth(calendarMonth);
        const end = endOfMonth(calendarMonth);
        return eachDayOfInterval({ start, end });
    }, [calendarMonth]);

    const navigateMonth = (delta) => {
        setCalendarMonth(prev => addMonths(prev, delta));
    };

    // Get all rows for calendar (modules with their assignments)
    const calendarRows = useMemo(() => {
        return sortedModules.map(module => {
            const moduleAssignments = assignments.filter(a => a.module === module.id);
            const assignedMembers = moduleAssignments.map(a => ({
                ...a,
                member: getMemberById(a.memberId)
            }));
            return { ...module, assignments: assignedMembers };
        });
    }, [sortedModules, assignments, getMemberById]);

    // Get member leaves for calendar
    const memberRows = useMemo(() => {
        return members.map(member => {
            const memberLeaves = leaves.filter(l => l.memberId === member.id);
            return { ...member, leaves: memberLeaves };
        }).filter(m => m.leaves.length > 0);
    }, [members, leaves]);

    return (
        <div className="assignments">
            <header className="page-header">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="page-title">Assignments</h1>
                        <p className="page-subtitle">Allocate engineers to modules with visibility into conflicts</p>
                    </div>
                    <div className="view-toggle">
                        <button
                            className={`btn ${viewMode === 'matrix' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('matrix')}
                        >
                            <IoList /> Matrix
                        </button>
                        <button
                            className={`btn ${viewMode === 'calendar' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('calendar')}
                        >
                            <IoCalendar /> Calendar
                        </button>
                    </div>
                </div>
            </header>

            {viewMode === 'matrix' ? (
                /* Matrix View */
                <div className="glass-card">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th style={{ width: '20%' }}>Module</th>
                                <th style={{ width: '20%' }}>Dates</th>
                                <th style={{ width: '30%' }}>iOS Team</th>
                                <th style={{ width: '30%' }}>Android Team</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedModules.map(module => {
                                const iosAssignments = getModuleAssignmentsFor(module.id, 'ios');
                                const androidAssignments = getModuleAssignmentsFor(module.id, 'android');

                                return (
                                    <tr key={module.id}>
                                        <td>
                                            <div
                                                className="module-badge"
                                                style={{ background: `${module.color}20`, color: module.color }}
                                            >
                                                <span className="module-badge-dot" style={{ background: module.color }}></span>
                                                {module.name}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="date-range-edit">
                                                <InlineEdit
                                                    type="date"
                                                    value={module.startDate || ''}
                                                    onSave={(value) => updateModule(module.id, { startDate: value })}
                                                />
                                                <span className="text-muted">to</span>
                                                <InlineEdit
                                                    type="date"
                                                    value={module.endDate || ''}
                                                    onSave={(value) => updateModule(module.id, { endDate: value })}
                                                />
                                            </div>
                                        </td>
                                        <td>
                                            <div className="team-column">
                                                {iosAssignments.map(assignment => {
                                                    const member = getMemberById(assignment.memberId);
                                                    if (!member) return null;

                                                    // Check for conflicts
                                                    const otherAssignments = assignments.filter(a =>
                                                        a.memberId === member.id &&
                                                        a.module !== module.id // Not this module
                                                    );

                                                    const conflict = otherAssignments.find(a => {
                                                        const otherMod = modules.find(m => m.id === a.module);
                                                        if (!otherMod || !otherMod.startDate || !otherMod.endDate) return false;
                                                        if (!module.startDate || !module.endDate) return false;

                                                        // Check overlap
                                                        return (
                                                            (module.startDate <= otherMod.endDate) &&
                                                            (module.endDate >= otherMod.startDate)
                                                        );
                                                    });

                                                    const conflictingModule = conflict ? modules.find(m => m.id === conflict.module) : null;

                                                    return (
                                                        <div key={assignment.id} className="assigned-member">
                                                            <div className="member-avatar" style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}>
                                                                {getInitials(member.name)}
                                                            </div>
                                                            <span className="assigned-member-name">{member.name}</span>

                                                            {/* Conflict Warning */}
                                                            {conflictingModule && (
                                                                <div className="conflict-indicator" title={`Conflict with ${conflictingModule.name} (${formatDateRange(conflictingModule.startDate, conflictingModule.endDate)})`}>
                                                                    <IoWarning size={16} style={{ color: 'var(--color-warning)' }} />
                                                                </div>
                                                            )}

                                                            <button
                                                                className="btn btn-ghost btn-icon btn-sm"
                                                                onClick={() => deleteAssignment(assignment.id)}
                                                            >
                                                                <IoTrash size={14} />
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                                <button
                                                    className="btn btn-ghost btn-sm add-engineer-btn"
                                                    onClick={() => openPicker(module.id, 'ios')}
                                                >
                                                    <IoAdd /> Add iOS
                                                </button>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="team-column">
                                                {androidAssignments.map(assignment => {
                                                    const member = getMemberById(assignment.memberId);
                                                    if (!member) return null;

                                                    // Check for conflicts
                                                    const otherAssignments = assignments.filter(a =>
                                                        a.memberId === member.id &&
                                                        a.module !== module.id // Not this module
                                                    );

                                                    const conflict = otherAssignments.find(a => {
                                                        const otherMod = modules.find(m => m.id === a.module);
                                                        if (!otherMod || !otherMod.startDate || !otherMod.endDate) return false;
                                                        if (!module.startDate || !module.endDate) return false;

                                                        // Check overlap
                                                        return (
                                                            (module.startDate <= otherMod.endDate) &&
                                                            (module.endDate >= otherMod.startDate)
                                                        );
                                                    });

                                                    const conflictingModule = conflict ? modules.find(m => m.id === conflict.module) : null;

                                                    return (
                                                        <div key={assignment.id} className="assigned-member">
                                                            <div className="member-avatar" style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}>
                                                                {getInitials(member.name)}
                                                            </div>
                                                            <span className="assigned-member-name">{member.name}</span>

                                                            {/* Conflict Warning */}
                                                            {conflictingModule && (
                                                                <div className="conflict-indicator" title={`Conflict with ${conflictingModule.name} (${formatDateRange(conflictingModule.startDate, conflictingModule.endDate)})`}>
                                                                    <IoWarning size={16} style={{ color: 'var(--color-warning)' }} />
                                                                </div>
                                                            )}

                                                            <button
                                                                className="btn btn-ghost btn-icon btn-sm"
                                                                onClick={() => deleteAssignment(assignment.id)}
                                                            >
                                                                <IoTrash size={14} />
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                                <button
                                                    className="btn btn-ghost btn-sm add-engineer-btn"
                                                    onClick={() => openPicker(module.id, 'android')}
                                                >
                                                    <IoAdd /> Add Android
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {sortedModules.length === 0 && (
                        <div className="empty-state">
                            <IoCalendar className="empty-state-icon" />
                            <p className="empty-state-title">No modules configured</p>
                            <p className="empty-state-text">Add modules in Settings to start assigning engineers</p>
                        </div>
                    )}
                </div>
            ) : (
                /* Calendar View */
                <div className="glass-card calendar-view">
                    <div className="calendar-header">
                        <button className="btn btn-ghost btn-icon" onClick={() => navigateMonth(-1)}>
                            <IoChevronBack />
                        </button>
                        <h3>{format(calendarMonth, 'MMMM yyyy')}</h3>
                        <button className="btn btn-ghost btn-icon" onClick={() => navigateMonth(1)}>
                            <IoChevronForward />
                        </button>
                    </div>

                    <div className="timeline-container">
                        {/* Timeline Header - Days */}
                        <div className="timeline-grid">
                            <div className="timeline-row-label" style={{ fontWeight: 600 }}>Resource</div>
                            <div className="timeline-cells">
                                {calendarDays.map(day => (
                                    <div
                                        key={day.toISOString()}
                                        className={`timeline-header-cell ${isWeekendDay(day) ? 'weekend' : ''}`}
                                    >
                                        <div className="day-number">{format(day, 'd')}</div>
                                        <div className="day-name">{format(day, 'EEE')}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Module Rows */}
                        {calendarRows.map(module => (
                            <div key={module.id} className="timeline-row">
                                <div className="timeline-row-label">
                                    <div
                                        className="module-badge"
                                        style={{ background: `${module.color}20`, color: module.color }}
                                    >
                                        <span className="module-badge-dot" style={{ background: module.color }}></span>
                                        {module.name}
                                    </div>
                                </div>
                                <div className="timeline-cells">
                                    {calendarDays.map(day => {
                                        const dayStr = format(day, 'yyyy-MM-dd');
                                        const isInModule = module.startDate && module.endDate &&
                                            isWithinInterval(day, {
                                                start: parseISO(module.startDate),
                                                end: parseISO(module.endDate)
                                            });

                                        return (
                                            <div
                                                key={day.toISOString()}
                                                className={`timeline-cell ${isWeekendDay(day) ? 'weekend' : ''} ${isInModule ? 'active' : ''}`}
                                                style={isInModule ? { background: `${module.color}15` } : {}}
                                            >
                                                {isInModule && dayStr === module.startDate && (
                                                    <div
                                                        className="timeline-bar module"
                                                        style={{
                                                            background: module.color,
                                                            left: '4px',
                                                            width: 'calc(100% - 8px)'
                                                        }}
                                                    ></div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        {/* Member Leave Rows */}
                        {memberRows.length > 0 && (
                            <>
                                <div className="timeline-section-header">Member Leaves</div>
                                {memberRows.map(member => (
                                    <div key={member.id} className="timeline-row">
                                        <div className="timeline-row-label">
                                            <div className="flex items-center gap-sm">
                                                <div className="member-avatar" style={{ width: '24px', height: '24px', fontSize: '0.625rem' }}>
                                                    {getInitials(member.name)}
                                                </div>
                                                <span style={{ fontSize: '0.8125rem' }}>{member.name}</span>
                                            </div>
                                        </div>
                                        <div className="timeline-cells">
                                            {calendarDays.map(day => {
                                                const isOnLeave = member.leaves.some(leave =>
                                                    isWithinInterval(day, {
                                                        start: parseISO(leave.startDate),
                                                        end: parseISO(leave.endDate)
                                                    })
                                                );

                                                return (
                                                    <div
                                                        key={day.toISOString()}
                                                        className={`timeline-cell ${isWeekendDay(day) ? 'weekend' : ''} ${isOnLeave ? 'leave' : ''}`}
                                                    ></div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Engineer Picker Modal */}
            <EngineerPicker
                isOpen={pickerOpen}
                onClose={() => setPickerOpen(false)}
                onSelect={handleAssign}
                platform={pickerConfig.platform}
                moduleRange={selectedModule ? { startDate: selectedModule.startDate, endDate: selectedModule.endDate } : {}}
                excludeIds={pickerConfig.moduleId
                    ? getModuleAssignmentsFor(pickerConfig.moduleId, pickerConfig.platform).map(a => a.memberId)
                    : []
                }
            />
        </div>
    );
}
