import React, { useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import { calculateProgress, getInitials, formatDateRange, sortByDate } from '../../utils/helpers';
import {
    IoGrid,
    IoPlay,
    IoCheckmarkCircle,
    IoTime,
    IoWarning,
    IoTrendingUp
} from 'react-icons/io5';
import './Dashboard.css';

export default function Dashboard() {
    const { features, featureStatus, modules, members, assignments } = useProject();

    // Calculate KPIs
    const kpis = useMemo(() => {
        const total = features.length;
        const statusCounts = {
            pending: 0,
            'in-progress': 0,
            testing: 0,
            completed: 0
        };

        featureStatus.forEach(s => {
            if (statusCounts[s.status] !== undefined) {
                statusCounts[s.status]++;
            }
        });

        return {
            total,
            inProgress: statusCounts['in-progress'],
            completed: statusCounts.completed,
            pending: statusCounts.pending + (total - featureStatus.length),
            testing: statusCounts.testing
        };
    }, [features, featureStatus]);

    // Calculate module progress
    const moduleProgress = useMemo(() => {
        return modules.map(module => {
            const moduleFeatures = features.filter(f => f.module === module.id);
            const total = moduleFeatures.length;

            const completed = moduleFeatures.filter(f => {
                const status = featureStatus.find(s => s.featureId === f.id);
                return status?.status === 'completed';
            }).length;

            const inProgress = moduleFeatures.filter(f => {
                const status = featureStatus.find(s => s.featureId === f.id);
                return status?.status === 'in-progress' || status?.status === 'testing';
            }).length;

            return {
                ...module,
                total,
                completed,
                inProgress,
                progress: calculateProgress(completed, total)
            };
        });
    }, [modules, features, featureStatus]);

    // Calculate team workload (top 5 busiest)
    const teamWorkload = useMemo(() => {
        const workloadMap = {};

        assignments.forEach(assignment => {
            if (!workloadMap[assignment.memberId]) {
                workloadMap[assignment.memberId] = { total: 0, active: 0 };
            }
            workloadMap[assignment.memberId].total++;
            if (assignment.status === 'in-progress') {
                workloadMap[assignment.memberId].active++;
            }
        });

        return members
            .map(member => ({
                ...member,
                assignments: workloadMap[member.id]?.total || 0,
                activeAssignments: workloadMap[member.id]?.active || 0
            }))
            .filter(m => m.assignments > 0)
            .sort((a, b) => b.assignments - a.assignments)
            .slice(0, 5);
    }, [members, assignments]);

    // At-risk modules (behind schedule or no assignments)
    const atRiskModules = useMemo(() => {
        const today = new Date();
        return modules.filter(module => {
            const moduleAssignments = assignments.filter(a => a.module === module.id);
            const hasNoAssignments = moduleAssignments.length === 0;

            // Check if module should have started but has no progress
            const startDate = module.startDate ? new Date(module.startDate) : null;
            const shouldHaveStarted = startDate && startDate < today;

            const moduleFeatures = features.filter(f => f.module === module.id);
            const hasNoProgress = moduleFeatures.every(f => {
                const status = featureStatus.find(s => s.featureId === f.id);
                return !status || status.status === 'pending';
            });

            return (hasNoAssignments && moduleFeatures.length > 0) || (shouldHaveStarted && hasNoProgress);
        }).slice(0, 5);
    }, [modules, assignments, features, featureStatus]);

    return (
        <div className="dashboard">
            <header className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">Overview of the Rebranding Migration Project</p>
            </header>

            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="kpi-card">
                    <div className="kpi-card-icon primary">
                        <IoGrid />
                    </div>
                    <span className="kpi-card-label">Total Features</span>
                    <span className="kpi-card-value">{kpis.total}</span>
                </div>

                <div className="kpi-card">
                    <div className="kpi-card-icon info">
                        <IoPlay />
                    </div>
                    <span className="kpi-card-label">In Progress</span>
                    <span className="kpi-card-value">{kpis.inProgress}</span>
                </div>

                <div className="kpi-card">
                    <div className="kpi-card-icon success">
                        <IoCheckmarkCircle />
                    </div>
                    <span className="kpi-card-label">Completed</span>
                    <span className="kpi-card-value">{kpis.completed}</span>
                </div>

                <div className="kpi-card">
                    <div className="kpi-card-icon warning">
                        <IoTime />
                    </div>
                    <span className="kpi-card-label">Pending Start</span>
                    <span className="kpi-card-value">{kpis.pending}</span>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Module Progress */}
                <div className="glass-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Module Progress</h3>
                        <IoTrendingUp className="text-muted" />
                    </div>
                    <div className="module-progress-list">
                        {moduleProgress.map(module => (
                            <div key={module.id} className="module-progress-item">
                                <div className="module-progress-header">
                                    <div className="module-badge" style={{ background: `${module.color}20`, color: module.color }}>
                                        <span className="module-badge-dot" style={{ background: module.color }}></span>
                                        {module.name}
                                    </div>
                                    <span className="module-progress-percent">{module.progress}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className={`progress-bar-fill ${module.progress === 100 ? 'success' : ''}`}
                                        style={{ width: `${module.progress}%` }}
                                    ></div>
                                </div>
                                <div className="module-progress-meta">
                                    <span>{module.completed} of {module.total} features complete</span>
                                    <span>{formatDateRange(module.startDate, module.endDate)}</span>
                                </div>
                            </div>
                        ))}
                        {moduleProgress.length === 0 && (
                            <div className="empty-state">
                                <p>No modules configured yet</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Team Workload */}
                <div className="glass-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Team Workload</h3>
                    </div>
                    <div className="team-workload-list">
                        {teamWorkload.map(member => (
                            <div key={member.id} className="team-workload-item">
                                <div className="member-avatar" style={{ width: '36px', height: '36px', fontSize: '0.875rem' }}>
                                    {getInitials(member.name)}
                                </div>
                                <div className="team-workload-info">
                                    <div className="team-workload-name">{member.name}</div>
                                    <div className="team-workload-role">{member.role}</div>
                                </div>
                                <div className="team-workload-stats">
                                    <span className="badge badge-info">{member.activeAssignments} active</span>
                                    <span className="text-muted text-sm">{member.assignments} total</span>
                                </div>
                            </div>
                        ))}
                        {teamWorkload.length === 0 && (
                            <div className="empty-state">
                                <p>No assignments yet</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* At Risk Modules */}
                <div className="glass-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">At-Risk Modules</h3>
                        <IoWarning style={{ color: 'var(--color-warning)' }} />
                    </div>
                    {atRiskModules.length > 0 ? (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Module</th>
                                    <th>Period</th>
                                    <th>Issue</th>
                                </tr>
                            </thead>
                            <tbody>
                                {atRiskModules.map(module => {
                                    const moduleAssignments = assignments.filter(a => a.module === module.id);
                                    const issue = moduleAssignments.length === 0 ? 'No assignments' : 'No progress';

                                    return (
                                        <tr key={module.id}>
                                            <td>
                                                <div className="module-badge" style={{ background: `${module.color}20`, color: module.color }}>
                                                    <span className="module-badge-dot" style={{ background: module.color }}></span>
                                                    {module.name}
                                                </div>
                                            </td>
                                            <td className="text-muted text-sm">
                                                {formatDateRange(module.startDate, module.endDate)}
                                            </td>
                                            <td>
                                                <span className="badge badge-warning">{issue}</span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <div className="empty-state">
                            <IoCheckmarkCircle className="empty-state-icon" style={{ color: 'var(--color-success)' }} />
                            <p>All modules on track!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
