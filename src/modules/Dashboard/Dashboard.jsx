import { useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import {
    FiLayers,
    FiActivity,
    FiCheckCircle,
    FiAlertTriangle,
    FiUsers,
    FiTrendingUp,
    FiClock
} from 'react-icons/fi';
import { format, differenceInDays, isPast, parseISO } from 'date-fns';
import './Dashboard.css';

export default function Dashboard() {
    const { state, selectors } = useProject();
    const { assignments, members, modules, features, apps } = state;

    // Calculate KPIs
    const kpis = useMemo(() => {
        const total = assignments.length;
        const inProgress = assignments.filter(a => a.status === 'in-progress').length;
        const completed = assignments.filter(a => a.status === 'completed').length;
        const atRisk = assignments.filter(a => {
            if (a.status === 'completed') return false;
            const dueDate = parseISO(a.dueDate);
            return isPast(dueDate) || differenceInDays(dueDate, new Date()) <= 3;
        }).length;

        return { total, inProgress, completed, atRisk };
    }, [assignments]);

    // Calculate module progress
    const moduleProgress = useMemo(() => {
        return modules.map(module => {
            const moduleFeatures = features.filter(f => f.module === module.id);
            if (moduleFeatures.length === 0) return { ...module, progress: 0 };

            let totalPoints = 0;
            let donePoints = 0;

            moduleFeatures.forEach(feature => {
                apps.forEach(app => {
                    const status = feature.status[app.key];
                    if (status && status !== 'na') {
                        totalPoints++;
                        if (status === 'done') donePoints++;
                    }
                });
            });

            return {
                ...module,
                progress: totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0,
            };
        }).sort((a, b) => b.progress - a.progress);
    }, [modules, features, apps]);

    // Calculate team capacity (top 5 busiest)
    const teamCapacity = useMemo(() => {
        const memberLoad = members.map(member => {
            const activeAssignments = assignments.filter(
                a => a.memberId === member.id && a.status !== 'completed'
            ).length;
            return { ...member, activeAssignments };
        });

        return memberLoad
            .sort((a, b) => b.activeAssignments - a.activeAssignments)
            .slice(0, 5);
    }, [members, assignments]);

    // Get at-risk items
    const atRiskItems = useMemo(() => {
        return assignments
            .filter(a => {
                if (a.status === 'completed') return false;
                const dueDate = parseISO(a.dueDate);
                return isPast(dueDate) || differenceInDays(dueDate, new Date()) <= 5;
            })
            .map(a => {
                const module = selectors.getModuleById(a.module);
                const member = selectors.getMemberById(a.memberId);
                const dueDate = parseISO(a.dueDate);
                const daysRemaining = differenceInDays(dueDate, new Date());

                let riskLevel = 'low';
                if (isPast(dueDate)) riskLevel = 'high';
                else if (daysRemaining <= 3) riskLevel = 'medium';

                return {
                    ...a,
                    moduleName: module?.name || 'Unknown',
                    memberName: member?.name || 'Unassigned',
                    daysRemaining,
                    riskLevel,
                };
            })
            .sort((a, b) => a.daysRemaining - b.daysRemaining);
    }, [assignments, selectors]);

    // Get initials from name
    const getInitials = (name) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="dashboard animate-fade-in">
            {/* KPI Cards */}
            <div className="dashboard-grid">
                <div className="glass-panel kpi-card kpi-card-primary">
                    <div className="kpi-card-content">
                        <div className="kpi-card-icon kpi-card-icon-primary">
                            <FiLayers />
                        </div>
                        <div className="kpi-card-value">{kpis.total}</div>
                        <div className="kpi-card-label">Total Assignments</div>
                    </div>
                </div>

                <div className="glass-panel kpi-card kpi-card-accent">
                    <div className="kpi-card-content">
                        <div className="kpi-card-icon kpi-card-icon-accent">
                            <FiActivity />
                        </div>
                        <div className="kpi-card-value">{kpis.inProgress}</div>
                        <div className="kpi-card-label">In Progress</div>
                    </div>
                </div>

                <div className="glass-panel kpi-card kpi-card-success">
                    <div className="kpi-card-content">
                        <div className="kpi-card-icon kpi-card-icon-success">
                            <FiCheckCircle />
                        </div>
                        <div className="kpi-card-value">{kpis.completed}</div>
                        <div className="kpi-card-label">Completed</div>
                    </div>
                </div>

                <div className="glass-panel kpi-card kpi-card-danger">
                    <div className="kpi-card-content">
                        <div className="kpi-card-icon kpi-card-icon-danger">
                            <FiAlertTriangle />
                        </div>
                        <div className="kpi-card-value">{kpis.atRisk}</div>
                        <div className="kpi-card-label">At Risk</div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="dashboard-section">
                {/* Module Progress */}
                <div className="glass-panel card">
                    <div className="card-header">
                        <div>
                            <h3 className="card-title">
                                <FiTrendingUp style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                Module Progress
                            </h3>
                            <p className="card-subtitle">Feature completion by module</p>
                        </div>
                    </div>

                    {moduleProgress.length > 0 ? (
                        <div className="module-progress-list">
                            {moduleProgress.map(module => (
                                <div key={module.id} className="module-progress-item">
                                    <div className="module-progress-header">
                                        <div className="module-progress-name">
                                            <div
                                                className="module-progress-icon"
                                                style={{
                                                    backgroundColor: `${module.color}20`,
                                                    color: module.color
                                                }}
                                            >
                                                <FiLayers />
                                            </div>
                                            {module.name}
                                        </div>
                                        <span className="module-progress-percent">{module.progress}%</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-bar-fill"
                                            style={{
                                                width: `${module.progress}%`,
                                                background: `linear-gradient(90deg, ${module.color}, ${module.color}cc)`
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="dashboard-empty">
                            <FiLayers className="dashboard-empty-icon" />
                            <p className="text-secondary">No modules configured</p>
                        </div>
                    )}
                </div>

                {/* Team Capacity */}
                <div className="glass-panel card">
                    <div className="card-header">
                        <div>
                            <h3 className="card-title">
                                <FiUsers style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                Team Capacity
                            </h3>
                            <p className="card-subtitle">Top 5 busiest engineers</p>
                        </div>
                    </div>

                    {teamCapacity.length > 0 ? (
                        <div className="capacity-list">
                            {teamCapacity.map(member => (
                                <div key={member.id} className="capacity-item">
                                    <div className="avatar avatar-sm capacity-avatar">
                                        {getInitials(member.name)}
                                    </div>
                                    <div className="capacity-info">
                                        <div className="capacity-name">{member.name}</div>
                                        <div className="capacity-role">{member.role}</div>
                                    </div>
                                    <div className="capacity-badge">
                                        <span className={`badge ${member.activeAssignments === 0
                                                ? 'badge-success'
                                                : member.activeAssignments >= 3
                                                    ? 'badge-danger'
                                                    : 'badge-warning'
                                            }`}>
                                            {member.activeAssignments} active
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="dashboard-empty">
                            <FiUsers className="dashboard-empty-icon" />
                            <p className="text-secondary">No team members</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Risk Table */}
            <div className="glass-panel card">
                <div className="card-header">
                    <div>
                        <h3 className="card-title">
                            <FiClock style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                            At Risk Items
                        </h3>
                        <p className="card-subtitle">Assignments due soon or overdue</p>
                    </div>
                </div>

                {atRiskItems.length > 0 ? (
                    <div className="table-container">
                        <table className="table risk-table">
                            <thead>
                                <tr>
                                    <th>Module</th>
                                    <th>Assignee</th>
                                    <th>Platform</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                    <th>Risk</th>
                                </tr>
                            </thead>
                            <tbody>
                                {atRiskItems.map(item => (
                                    <tr key={item.id}>
                                        <td className="font-medium text-primary">{item.moduleName}</td>
                                        <td>{item.memberName}</td>
                                        <td>
                                            <span className="badge badge-neutral">
                                                {item.platform === 'ios' ? 'iOS' : 'Android'}
                                            </span>
                                        </td>
                                        <td>{format(parseISO(item.dueDate), 'MMM d, yyyy')}</td>
                                        <td>
                                            <span className={`badge ${item.status === 'in-progress' ? 'badge-primary' : 'badge-neutral'
                                                }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="risk-indicator">
                                                <span className={`risk-dot risk-dot-${item.riskLevel}`} />
                                                <span className={`text-${item.riskLevel === 'high' ? 'danger' : item.riskLevel === 'medium' ? 'warning' : 'success'}`}>
                                                    {item.daysRemaining < 0
                                                        ? `${Math.abs(item.daysRemaining)}d overdue`
                                                        : item.daysRemaining === 0
                                                            ? 'Due today'
                                                            : `${item.daysRemaining}d left`
                                                    }
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="dashboard-empty">
                        <FiCheckCircle className="dashboard-empty-icon" style={{ color: 'var(--color-success)' }} />
                        <p className="text-secondary">No at-risk items. Great job!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
