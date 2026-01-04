import React, { useMemo } from 'react';
import { useProject } from '../../context/ProjectContext';
import { calculateProgress, sortByDate, getInitials, formatDate } from '../../utils/helpers';
import { IoTrendingUp, IoCheckmarkCircle, IoAlertCircle, IoTime, IoPeople, IoFolder, IoCalendar, IoCheckmark } from 'react-icons/io5';
import './Dashboard.css';

export default function Dashboard() {
    const { features, featureStatus, modules, members, assignments, releases, getAssignmentsByModule } = useProject();

    // Calculate KPIs
    const kpis = useMemo(() => {
        const statuses = featureStatus.map(fs => fs.status);
        return {
            total: features.length,
            completed: statuses.filter(s => s === 'completed').length,
            inProgress: statuses.filter(s => s === 'in-progress' || s === 'testing').length,
            pending: statuses.filter(s => s === 'pending' || !s).length,
            totalModules: modules.length,
            totalMembers: members.length,
        };
    }, [features, featureStatus, modules, members]);

    // Progress segments
    const progressSegments = useMemo(() => {
        const total = kpis.total || 1;
        return {
            completed: Math.round((kpis.completed / total) * 100),
            inProgress: Math.round((kpis.inProgress / total) * 100),
            pending: Math.round((kpis.pending / total) * 100),
        };
    }, [kpis]);

    // Module progress with colors
    const moduleProgress = useMemo(() => {
        return modules.map(module => {
            const moduleFeatures = features.filter(f => f.module === module.id);
            const moduleStatuses = moduleFeatures.map(f => {
                const status = featureStatus.find(fs => fs.featureId === f.id);
                return status?.status || 'pending';
            });
            const completed = moduleStatuses.filter(s => s === 'completed').length;
            const total = moduleFeatures.length || 1;
            const progress = Math.round((completed / total) * 100);

            return { ...module, progress, total: moduleFeatures.length, completed };
        });
    }, [modules, features, featureStatus]);

    // Team workload (busiest members)
    const topWorkload = useMemo(() => {
        const workload = members.map(member => {
            const memberAssignments = assignments.filter(a => a.memberId === member.id);
            return { ...member, count: memberAssignments.length };
        });
        return workload.sort((a, b) => b.count - a.count).slice(0, 5);
    }, [members, assignments]);

    // Overall project completion for circular progress
    const overallProgress = useMemo(() => {
        const total = kpis.total || 1;
        return Math.round((kpis.completed / total) * 100);
    }, [kpis]);

    // Upcoming releases
    const upcomingReleases = useMemo(() => {
        const today = new Date();
        return releases
            .filter(r => new Date(r.goLiveDate) > today)
            .sort((a, b) => new Date(a.goLiveDate) - new Date(b.goLiveDate))
            .slice(0, 3);
    }, [releases]);

    // Recent activity (features with dates)
    const recentActivity = useMemo(() => {
        return featureStatus
            .filter(fs => fs.startDate || fs.completedDate)
            .map(fs => {
                const feature = features.find(f => f.id === fs.featureId);
                return { ...fs, feature };
            })
            .sort((a, b) => {
                const dateA = a.completedDate || a.startDate;
                const dateB = b.completedDate || b.startDate;
                return new Date(dateB) - new Date(dateA);
            })
            .slice(0, 5);
    }, [featureStatus, features]);

    // Circular progress SVG calculations
    const circumference = 2 * Math.PI * 64;
    const strokeDashoffset = circumference - (overallProgress / 100) * circumference;

    return (
        <div className="dashboard animate-slideUp">
            <header className="page-header">
                <h1 className="page-title">Welcome in, Team 👋</h1>
            </header>

            {/* Status Progress Bar */}
            <div className="dashboard-progress-section">
                <div className="progress-labels">
                    <div className="progress-label" style={{ flex: progressSegments.completed || 1 }}>
                        <span className="label-text">Completed</span>
                    </div>
                    <div className="progress-label" style={{ flex: progressSegments.inProgress || 1 }}>
                        <span className="label-text">In Progress</span>
                    </div>
                    <div className="progress-label" style={{ flex: progressSegments.pending || 1 }}>
                        <span className="label-text">Pending</span>
                    </div>
                </div>
                <div className="progress-segmented">
                    <div className="progress-segment dark" style={{ flex: progressSegments.completed || 1 }}>
                        {progressSegments.completed}%
                    </div>
                    <div className="progress-segment accent" style={{ flex: progressSegments.inProgress || 1 }}>
                        {progressSegments.inProgress}%
                    </div>
                    <div className="progress-segment striped" style={{ flex: progressSegments.pending || 1 }}>
                        {progressSegments.pending}%
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="dashboard-stats">
                <div className="kpi-stat">
                    <span className="kpi-stat-icon">📊</span>
                    <span className="kpi-stat-value">{kpis.total}</span>
                    <span className="kpi-stat-label">Features</span>
                </div>
                <div className="kpi-stat">
                    <span className="kpi-stat-icon">👥</span>
                    <span className="kpi-stat-value">{kpis.totalMembers}</span>
                    <span className="kpi-stat-label">Team Members</span>
                </div>
                <div className="kpi-stat">
                    <span className="kpi-stat-icon">📁</span>
                    <span className="kpi-stat-value">{kpis.totalModules}</span>
                    <span className="kpi-stat-label">Modules</span>
                </div>
            </div>

            {/* Main Grid - Row 1 */}
            <div className="dashboard-grid">
                {/* Overall Progress Circle */}
                <div className="glass-card progress-circle-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Overall Progress</h3>
                        <IoTrendingUp className="text-muted" size={18} />
                    </div>
                    <div className="progress-circle-container">
                        <div className="progress-circle">
                            <svg className="progress-circle-svg" viewBox="0 0 160 160">
                                <circle
                                    cx="80"
                                    cy="80"
                                    r="64"
                                    stroke="#e8eaed"
                                    strokeWidth="8"
                                    fill="none"
                                />
                                <circle
                                    cx="80"
                                    cy="80"
                                    r="64"
                                    stroke="#f4d03f"
                                    strokeWidth="8"
                                    fill="none"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    className="progress-circle-fill"
                                    style={{ filter: 'drop-shadow(0 4px 8px rgba(244, 208, 63, 0.3))' }}
                                />
                            </svg>
                            <div className="progress-circle-text">
                                <div className="progress-circle-value">{overallProgress}%</div>
                                <div className="progress-circle-label">Complete</div>
                            </div>
                        </div>
                    </div>
                    <div className="progress-circle-stats">
                        <div className="progress-stat">
                            <span className="progress-stat-value">{kpis.completed}</span>
                            <span className="progress-stat-label">Done</span>
                        </div>
                        <div className="progress-stat">
                            <span className="progress-stat-value">{kpis.inProgress}</span>
                            <span className="progress-stat-label">Active</span>
                        </div>
                        <div className="progress-stat">
                            <span className="progress-stat-value">{kpis.pending}</span>
                            <span className="progress-stat-label">Pending</span>
                        </div>
                    </div>
                </div>

                {/* Module Progress Card */}
                <div className="glass-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Module Progress</h3>
                        <IoFolder className="text-muted" size={18} />
                    </div>
                    <div className="module-progress-list">
                        {moduleProgress.slice(0, 4).map(module => (
                            <div key={module.id} className="module-progress-item">
                                <div className="module-progress-header">
                                    <div className="module-badge" style={{ background: `${module.color}15`, color: module.color }}>
                                        <span className="module-badge-dot" style={{ background: module.color }}></span>
                                        {module.name}
                                    </div>
                                    <span className="module-progress-pct">{module.progress}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${module.progress}%`, background: module.color }}
                                    ></div>
                                </div>
                                <p className="module-progress-count">{module.completed} of {module.total} features</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Upcoming Releases Card */}
                <div className="glass-card upcoming-releases-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Upcoming Releases</h3>
                        <IoCalendar className="text-muted" size={18} />
                    </div>
                    {upcomingReleases.length > 0 ? (
                        <div className="releases-timeline">
                            {upcomingReleases.map((release, index) => (
                                <div key={release.id} className="release-timeline-item">
                                    <div className="release-timeline-marker">
                                        <div className="release-marker-dot"></div>
                                        {index < upcomingReleases.length - 1 && <div className="release-marker-line"></div>}
                                    </div>
                                    <div className="release-timeline-content">
                                        <div className="release-timeline-version">{release.version}</div>
                                        <div className="release-timeline-date">
                                            Go-Live: {formatDate(release.goLiveDate, 'MMM d, yyyy')}
                                        </div>
                                        <div className="release-timeline-uat">
                                            UAT: {formatDate(release.uatStart, 'MMM d')} - {formatDate(release.uatEnd, 'MMM d')}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <IoCalendar className="text-muted" size={28} />
                            <p className="text-muted text-sm mt-sm">No upcoming releases</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Grid - Row 2 */}
            <div className="dashboard-grid mt-lg">
                {/* Team Workload Card */}
                <div className="glass-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Team Workload</h3>
                        <IoPeople className="text-muted" size={18} />
                    </div>
                    <div className="workload-list">
                        {topWorkload.map((member) => (
                            <div key={member.id} className="workload-item">
                                <div className="member-avatar" style={{ width: 40, height: 40, fontSize: '0.9rem' }}>
                                    {getInitials(member.name)}
                                </div>
                                <div className="workload-info">
                                    <span className="member-name">{member.name}</span>
                                    <span className="member-role">{member.role}</span>
                                </div>
                                <div className="workload-count">
                                    <span className="workload-number">{member.count}</span>
                                    <span className="workload-label">modules</span>
                                </div>
                            </div>
                        ))}
                        {topWorkload.length === 0 && (
                            <p className="text-muted text-sm">No assignments yet</p>
                        )}
                    </div>
                </div>

                {/* Recent Activity Card */}
                <div className="glass-card activity-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">Recent Activity</h3>
                        <IoTime className="text-muted" size={18} />
                    </div>
                    <div className="activity-list">
                        {recentActivity.map((activity, index) => (
                            <div key={activity.id} className="activity-item">
                                <div className={`activity-icon ${activity.status === 'completed' ? 'completed' : ''}`}>
                                    {activity.status === 'completed' ? (
                                        <IoCheckmark size={14} />
                                    ) : (
                                        <span>{index + 1}</span>
                                    )}
                                </div>
                                <div className="activity-content">
                                    <div className="activity-title">{activity.feature?.name || 'Unknown Feature'}</div>
                                    <div className="activity-meta">
                                        {activity.status === 'completed'
                                            ? `Completed ${formatDate(activity.completedDate, 'MMM d')}`
                                            : `Started ${formatDate(activity.startDate, 'MMM d')}`
                                        }
                                    </div>
                                </div>
                                <span className={`badge badge-${activity.status === 'completed' ? 'success' : 'info'}`}>
                                    {activity.status}
                                </span>
                            </div>
                        ))}
                        {recentActivity.length === 0 && (
                            <p className="text-muted text-sm">No recent activity</p>
                        )}
                    </div>
                </div>

                {/* At-Risk Modules */}
                <div className="glass-card at-risk-card">
                    <div className="glass-card-header">
                        <h3 className="glass-card-title">At-Risk Modules</h3>
                        <IoAlertCircle className="text-muted" size={18} />
                    </div>
                    <div className="at-risk-list">
                        {moduleProgress
                            .filter(m => m.progress < 25 || m.total === 0)
                            .slice(0, 5)
                            .map(module => (
                                <div key={module.id} className="at-risk-item">
                                    <div className="module-badge" style={{ background: `${module.color}15`, color: module.color }}>
                                        <span className="module-badge-dot" style={{ background: module.color }}></span>
                                        {module.name}
                                    </div>
                                    <span className="at-risk-reason">
                                        {module.total === 0 ? 'No features' : `${module.progress}% complete`}
                                    </span>
                                </div>
                            ))}
                        {moduleProgress.filter(m => m.progress < 25).length === 0 && (
                            <div className="empty-state">
                                <IoCheckmarkCircle className="text-muted" size={32} />
                                <p className="text-muted text-sm mt-sm">No modules at risk</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
