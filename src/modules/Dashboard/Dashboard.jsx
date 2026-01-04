import React from 'react';
import { useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import {
    FiLayers,
    FiActivity,
    FiCheckCircle,
    FiAlertTriangle,
    FiClock,
    FiTrendingUp
} from 'react-icons/fi';
import { format, differenceInDays, isPast, parseISO } from 'date-fns';
import './Dashboard.css';

export default function Dashboard() {
    const { state, selectors } = useProject();
    const { assignments, members, modules, featureStatus } = state;

    // Calculate KPIs from feature status
    const kpis = useMemo(() => {
        const total = featureStatus.length;
        const inProgress = featureStatus.filter(fs => fs.status === 'in-progress').length;
        const testing = featureStatus.filter(fs => fs.status === 'testing').length;
        const completed = featureStatus.filter(fs => fs.status === 'completed').length;
        const pending = featureStatus.filter(fs => fs.status === 'pending').length;

        return { total, inProgress, testing, completed, pending };
    }, [featureStatus]);

    // Module progress (based on assignments)
    const moduleProgress = useMemo(() => {
        return modules.map(module => {
            const moduleAssignments = assignments.filter(a => a.module === module.id);
            const total = moduleAssignments.length;
            const completed = moduleAssignments.filter(a => a.status === 'completed').length;
            const inProgress = moduleAssignments.filter(a => a.status === 'in-progress').length;

            return {
                ...module,
                total,
                completed,
                inProgress,
                progress: total > 0 ? Math.round((completed / total) * 100) : 0,
            };
        });
    }, [modules, assignments]);

    // Team workload
    const teamWorkload = useMemo(() => {
        const workload = members.map(member => {
            const memberAssignments = assignments.filter(a => a.memberId === member.id);
            const active = memberAssignments.filter(a => a.status !== 'completed').length;
            return { ...member, activeCount: active };
        });

        return workload
            .filter(w => w.activeCount > 0)
            .sort((a, b) => b.activeCount - a.activeCount)
            .slice(0, 5);
    }, [members, assignments]);

    // At risk items (modules past end date with incomplete assignments)
    const atRiskItems = useMemo(() => {
        const today = new Date();

        return modules
            .filter(module => {
                if (!module.endDate) return false;
                const endDate = parseISO(module.endDate);
                const moduleAssignments = assignments.filter(a => a.module === module.id);
                const hasIncomplete = moduleAssignments.some(a => a.status !== 'completed');
                return hasIncomplete && (isPast(endDate) || differenceInDays(endDate, today) <= 3);
            })
            .map(module => {
                const endDate = parseISO(module.endDate);
                const daysOverdue = differenceInDays(today, endDate);
                return { ...module, daysOverdue };
            })
            .sort((a, b) => b.daysOverdue - a.daysOverdue);
    }, [modules, assignments]);

    const getInitials = (name) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    return (
        <div className="dashboard animate-fade-in">
            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="glass-panel kpi-card">
                    <div className="kpi-icon kpi-icon-primary">
                        <FiActivity size={24} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{kpis.total}</span>
                        <span className="kpi-label">Features Tracked</span>
                    </div>
                </div>

                <div className="glass-panel kpi-card">
                    <div className="kpi-icon kpi-icon-info">
                        <FiTrendingUp size={24} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{kpis.inProgress + kpis.testing}</span>
                        <span className="kpi-label">In Progress</span>
                    </div>
                </div>

                <div className="glass-panel kpi-card">
                    <div className="kpi-icon kpi-icon-success">
                        <FiCheckCircle size={24} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{kpis.completed}</span>
                        <span className="kpi-label">Completed</span>
                    </div>
                </div>

                <div className="glass-panel kpi-card">
                    <div className="kpi-icon kpi-icon-warning">
                        <FiClock size={24} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-value">{kpis.pending}</span>
                        <span className="kpi-label">Pending Start</span>
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div className="dashboard-grid">
                {/* Module Progress */}
                <div className="glass-panel card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiLayers size={18} />
                            Module Progress
                        </h3>
                    </div>
                    <div className="module-progress-list">
                        {moduleProgress.map(module => (
                            <div key={module.id} className="module-progress-item">
                                <div className="module-progress-header">
                                    <span
                                        className="module-progress-name"
                                        style={{ color: module.color }}
                                    >
                                        {module.name}
                                    </span>
                                    <span className="module-progress-stats">
                                        {module.completed}/{module.total}
                                    </span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-bar-fill"
                                        style={{
                                            width: `${module.progress}%`,
                                            backgroundColor: module.color
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                        {moduleProgress.length === 0 && (
                            <p className="text-muted text-center py-4">No modules defined</p>
                        )}
                    </div>
                </div>

                {/* Team Workload */}
                <div className="glass-panel card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiActivity size={18} />
                            Team Workload
                        </h3>
                    </div>
                    <div className="team-workload-list">
                        {teamWorkload.map(member => (
                            <div key={member.id} className="team-workload-item">
                                <div className="team-workload-avatar">
                                    {getInitials(member.name)}
                                </div>
                                <div className="team-workload-info">
                                    <span className="team-workload-name">{member.name}</span>
                                    <span className="team-workload-role">{member.role}</span>
                                </div>
                                <div className="team-workload-count">
                                    <span className="team-workload-count-value">{member.activeCount}</span>
                                    <span className="team-workload-count-label">active</span>
                                </div>
                            </div>
                        ))}
                        {teamWorkload.length === 0 && (
                            <p className="text-muted text-center py-4">No active assignments</p>
                        )}
                    </div>
                </div>
            </div>

            {/* At Risk */}
            {atRiskItems.length > 0 && (
                <div className="glass-panel card at-risk-section">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiAlertTriangle size={18} />
                            At Risk Modules
                        </h3>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Module</th>
                                    <th>End Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {atRiskItems.map(item => (
                                    <tr key={item.id}>
                                        <td>
                                            <span style={{ color: item.color, fontWeight: 500 }}>
                                                {item.name}
                                            </span>
                                        </td>
                                        <td>
                                            {item.endDate && format(parseISO(item.endDate), 'MMM d, yyyy')}
                                        </td>
                                        <td>
                                            <span className="badge badge-danger">
                                                {item.daysOverdue > 0
                                                    ? `${item.daysOverdue}d overdue`
                                                    : `${Math.abs(item.daysOverdue)}d left`}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
