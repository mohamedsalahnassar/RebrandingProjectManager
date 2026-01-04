import React, { useState, useMemo } from 'react';
import { IoClose, IoCheckmark, IoWarning, IoCalendar } from 'react-icons/io5';
import { useProject } from '../../context/ProjectContext';
import { calculateMemberAvailability, formatDateRange, getInitials } from '../../utils/helpers';
import Modal from './Modal';

/**
 * EngineerPicker Component
 * Modal for selecting engineers with availability indicators
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {function} props.onClose
 * @param {function} props.onSelect - Called with selected member
 * @param {string} props.platform - 'ios' | 'android' | null for all
 * @param {Object} props.moduleRange - { startDate, endDate } for availability check
 * @param {string[]} props.excludeIds - Member IDs to exclude (already assigned)
 */
export default function EngineerPicker({
    isOpen,
    onClose,
    onSelect,
    platform = null,
    moduleRange = {},
    excludeIds = []
}) {
    const { members, assignments, modules, leaves } = useProject();
    const [search, setSearch] = useState('');

    // Filter members by platform and search
    const filteredMembers = useMemo(() => {
        return members.filter(member => {
            // Exclude already assigned
            if (excludeIds.includes(member.id)) return false;

            // Filter by platform
            if (platform) {
                const p1 = member.platform ? member.platform.toLowerCase() : '';
                const p2 = platform.toLowerCase();
                if (p1 !== p2 && p1 !== 'both') {
                    return false;
                }
            }

            // Search filter
            if (search) {
                const query = search.toLowerCase();
                return member.name.toLowerCase().includes(query) ||
                    member.role.toLowerCase().includes(query);
            }

            return true;
        });
    }, [members, platform, excludeIds, search]);

    // Calculate availability for each member
    const membersWithAvailability = useMemo(() => {
        return filteredMembers.map(member => {
            const availability = calculateMemberAvailability(
                member.id,
                moduleRange,
                assignments,
                modules,
                leaves
            );
            return { ...member, availability };
        });
    }, [filteredMembers, moduleRange, assignments, modules, leaves]);

    // Sort: available first, then partial, then busy/on-leave
    const sortedMembers = useMemo(() => {
        const order = { 'available': 0, 'partial': 1, 'busy': 2, 'on-leave': 3 };
        return [...membersWithAvailability].sort((a, b) =>
            order[a.availability.status] - order[b.availability.status]
        );
    }, [membersWithAvailability]);

    const handleSelect = (member) => {
        onSelect(member);
        onClose();
        setSearch('');
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'available':
                return <span style={{ color: 'var(--color-success)' }}>🟢</span>;
            case 'partial':
                return <span style={{ color: 'var(--color-warning)' }}>🟡</span>;
            case 'busy':
                return <span style={{ color: 'var(--color-error)' }}>🔴</span>;
            case 'on-leave':
                return <span style={{ color: 'var(--color-error)' }}>🔴</span>;
            default:
                return null;
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'available': return 'Available';
            case 'partial': return 'Partial Overlap';
            case 'busy': return 'Busy';
            case 'on-leave': return 'On Leave';
            default: return '';
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Select ${platform ? (platform === 'ios' ? 'iOS' : 'Android') + ' ' : ''}Engineer`}
        >
            <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <input
                    type="text"
                    className="form-input"
                    placeholder="Search by name or role..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    autoFocus
                />
            </div>

            {moduleRange.startDate && moduleRange.endDate && (
                <div style={{
                    marginBottom: 'var(--spacing-md)',
                    padding: 'var(--spacing-sm) var(--spacing-md)',
                    background: 'rgba(79, 70, 229, 0.1)',
                    borderRadius: 'var(--border-radius-md)',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--spacing-sm)'
                }}>
                    <IoCalendar />
                    Module Period: {formatDateRange(moduleRange.startDate, moduleRange.endDate)}
                </div>
            )}

            <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                {sortedMembers.length === 0 ? (
                    <div className="empty-state" style={{ padding: 'var(--spacing-xl)' }}>
                        <p className="text-muted">No engineers found</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                        {sortedMembers.map(member => (
                            <div
                                key={member.id}
                                onClick={() => handleSelect(member)}
                                style={{
                                    padding: 'var(--spacing-md)',
                                    background: 'var(--color-surface)',
                                    borderRadius: 'var(--border-radius-md)',
                                    border: '1px solid var(--color-border)',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'var(--color-surface-hover)';
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'var(--color-surface)';
                                    e.currentTarget.style.transform = 'translateX(0)';
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                                    <div className="member-avatar" style={{ width: '40px', height: '40px', fontSize: '0.875rem' }}>
                                        {getInitials(member.name)}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 500, marginBottom: '2px' }}>{member.name}</div>
                                        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                                            {member.role}
                                        </div>
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--spacing-sm)',
                                        fontSize: '0.8125rem'
                                    }}>
                                        {getStatusIcon(member.availability.status)}
                                        <span style={{
                                            color: member.availability.status === 'available'
                                                ? 'var(--color-success)'
                                                : member.availability.status === 'partial'
                                                    ? 'var(--color-warning)'
                                                    : 'var(--color-error)'
                                        }}>
                                            {getStatusLabel(member.availability.status)}
                                        </span>
                                    </div>
                                </div>

                                {/* Show conflicts if any */}
                                {member.availability.conflicts.length > 0 && (
                                    <div style={{
                                        marginTop: 'var(--spacing-sm)',
                                        paddingTop: 'var(--spacing-sm)',
                                        borderTop: '1px solid var(--color-border)',
                                        fontSize: '0.75rem',
                                        color: 'var(--color-text-muted)'
                                    }}>
                                        {member.availability.conflicts.map((conflict, idx) => (
                                            <div key={idx} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 'var(--spacing-xs)',
                                                marginTop: idx > 0 ? '4px' : 0
                                            }}>
                                                <IoWarning style={{ color: 'var(--color-warning)' }} />
                                                <span>
                                                    {conflict.type === 'leave'
                                                        ? `On ${conflict.reason} (${formatDateRange(conflict.startDate, conflict.endDate)})`
                                                        : `Assigned to ${conflict.moduleName} (${formatDateRange(conflict.startDate, conflict.endDate)})`
                                                    }
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
}
