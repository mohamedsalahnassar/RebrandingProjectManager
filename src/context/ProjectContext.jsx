import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { migrateData, getCurrentVersion } from '../utils/migrations';

const STORAGE_KEY = 'rebranding-project-manager';

// Initial seed data for demo
const INITIAL_DATA = {
    version: getCurrentVersion(),
    members: [
        { id: 'member-1', name: 'Ahmed Hassan', role: 'iOS Lead', email: 'ahmed.hassan@enbd.com', platform: 'ios' },
        { id: 'member-2', name: 'Sarah Khan', role: 'Android Lead', email: 'sarah.khan@enbd.com', platform: 'android' },
        { id: 'member-3', name: 'Mohammed Ali', role: 'Senior iOS Developer', email: 'mohammed.ali@enbd.com', platform: 'ios' },
        { id: 'member-4', name: 'Fatima Noor', role: 'Senior Android Developer', email: 'fatima.noor@enbd.com', platform: 'android' },
        { id: 'member-5', name: 'Omar Sharif', role: 'QA Engineer', email: 'omar.sharif@enbd.com', platform: 'qa' },
    ],
    leaves: [
        { id: 'leave-1', memberId: 'member-1', startDate: '2026-01-15', endDate: '2026-01-20', reason: 'Annual leave', type: 'annual' },
    ],
    features: [
        { id: 'feat-1', name: 'Dashboard Overview', description: 'Main dashboard with account summary', module: 'mod-1', availability: { enbd_x: true, ei_plus: true, liv_x: true }, estimations: { enbd_x: 5, ei_plus: 3, liv_x: 4 } },
        { id: 'feat-2', name: 'Account Balance', description: 'Real-time balance display', module: 'mod-1', availability: { enbd_x: true, ei_plus: true, liv_x: true }, estimations: { enbd_x: 3, ei_plus: 2, liv_x: 2 } },
        { id: 'feat-3', name: 'Fund Transfer', description: 'Internal and external transfers', module: 'mod-2', availability: { enbd_x: true, ei_plus: true, liv_x: false }, estimations: { enbd_x: 8, ei_plus: 6, liv_x: null } },
        { id: 'feat-4', name: 'Bill Payment', description: 'Utility and credit card payments', module: 'mod-2', availability: { enbd_x: true, ei_plus: false, liv_x: false }, estimations: { enbd_x: 6, ei_plus: null, liv_x: null } },
        { id: 'feat-5', name: 'Card Management', description: 'Virtual and physical card controls', module: 'mod-3', availability: { enbd_x: true, ei_plus: true, liv_x: true }, estimations: { enbd_x: 10, ei_plus: 8, liv_x: 7 } },
    ],
    featureStatus: [
        { id: 'status-1', featureId: 'feat-1', status: 'completed', startDate: '2025-12-01', completedDate: '2025-12-15', notes: 'Completed ahead of schedule' },
        { id: 'status-2', featureId: 'feat-2', status: 'in-progress', startDate: '2025-12-16', notes: 'In development' },
        { id: 'status-3', featureId: 'feat-3', status: 'pending', notes: 'Awaiting resources' },
        { id: 'status-4', featureId: 'feat-4', status: 'pending', notes: '' },
        { id: 'status-5', featureId: 'feat-5', status: 'testing', startDate: '2025-12-10', notes: 'QA in progress' },
    ],
    releases: [
        { id: 'rel-1', version: 'v2.0.0', uatStart: '2026-01-15', uatEnd: '2026-01-31', goLiveDate: '2026-02-05' },
        { id: 'rel-2', version: 'v2.1.0', uatStart: '2026-02-15', uatEnd: '2026-02-28', goLiveDate: '2026-03-05' },
    ],
    assignments: [
        { id: 'assign-1', module: 'mod-1', memberId: 'member-1', platform: 'ios', status: 'completed' },
        { id: 'assign-2', module: 'mod-1', memberId: 'member-2', platform: 'android', status: 'completed' },
        { id: 'assign-3', module: 'mod-2', memberId: 'member-3', platform: 'ios', status: 'in-progress' },
        { id: 'assign-4', module: 'mod-2', memberId: 'member-4', platform: 'android', status: 'in-progress' },
    ],
    modules: [
        { id: 'mod-1', name: 'Home & Dashboard', color: '#4f46e5', startDate: '2025-12-01', endDate: '2025-12-31', designLink: '' },
        { id: 'mod-2', name: 'Payments', color: '#10b981', startDate: '2026-01-01', endDate: '2026-01-31', designLink: '' },
        { id: 'mod-3', name: 'Cards', color: '#f59e0b', startDate: '2026-02-01', endDate: '2026-02-28', designLink: '' },
        { id: 'mod-4', name: 'Profile & Settings', color: '#c026d3', startDate: '2026-03-01', endDate: '2026-03-31', designLink: '' },
    ],
    apps: [
        { key: 'enbd_x', label: 'ENBD X' },
        { key: 'ei_plus', label: 'EI+' },
        { key: 'liv_x', label: 'LivX' },
    ],
};

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
    const [data, setData] = useState(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                return migrateData(parsed);
            }
        } catch (e) {
            console.error('Failed to load from localStorage:', e);
        }
        return INITIAL_DATA;
    });

    // Persist to localStorage on change
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error('Failed to save to localStorage:', e);
        }
    }, [data]);

    // ============ MEMBERS ============
    const addMember = useCallback((member) => {
        const newMember = { id: uuidv4(), ...member };
        setData(prev => ({ ...prev, members: [...prev.members, newMember] }));
        return newMember;
    }, []);

    const updateMember = useCallback((id, updates) => {
        setData(prev => ({
            ...prev,
            members: prev.members.map(m => m.id === id ? { ...m, ...updates } : m)
        }));
    }, []);

    const deleteMember = useCallback((id) => {
        setData(prev => ({
            ...prev,
            members: prev.members.filter(m => m.id !== id),
            assignments: prev.assignments.filter(a => a.memberId !== id),
            leaves: prev.leaves.filter(l => l.memberId !== id)
        }));
    }, []);

    // ============ LEAVES ============
    const addLeave = useCallback((leave) => {
        const newLeave = { id: uuidv4(), ...leave };
        setData(prev => ({ ...prev, leaves: [...prev.leaves, newLeave] }));
        return newLeave;
    }, []);

    const updateLeave = useCallback((id, updates) => {
        setData(prev => ({
            ...prev,
            leaves: prev.leaves.map(l => l.id === id ? { ...l, ...updates } : l)
        }));
    }, []);

    const deleteLeave = useCallback((id) => {
        setData(prev => ({
            ...prev,
            leaves: prev.leaves.filter(l => l.id !== id)
        }));
    }, []);

    // ============ FEATURES ============
    const addFeature = useCallback((feature) => {
        const newFeature = {
            id: uuidv4(),
            availability: {},
            estimations: {},
            ...feature
        };
        setData(prev => ({ ...prev, features: [...prev.features, newFeature] }));

        // Auto-create pending status
        const newStatus = { id: uuidv4(), featureId: newFeature.id, status: 'pending', notes: '' };
        setData(prev => ({ ...prev, featureStatus: [...prev.featureStatus, newStatus] }));

        return newFeature;
    }, []);

    const updateFeature = useCallback((id, updates) => {
        setData(prev => ({
            ...prev,
            features: prev.features.map(f => f.id === id ? { ...f, ...updates } : f)
        }));
    }, []);

    const deleteFeature = useCallback((id) => {
        setData(prev => ({
            ...prev,
            features: prev.features.filter(f => f.id !== id),
            featureStatus: prev.featureStatus.filter(s => s.featureId !== id)
        }));
    }, []);

    // ============ FEATURE STATUS ============
    const updateFeatureStatus = useCallback((featureId, updates) => {
        setData(prev => ({
            ...prev,
            featureStatus: prev.featureStatus.map(s =>
                s.featureId === featureId ? { ...s, ...updates } : s
            )
        }));
    }, []);

    // ============ RELEASES ============
    const addRelease = useCallback((release) => {
        const newRelease = { id: uuidv4(), ...release };
        setData(prev => ({ ...prev, releases: [...prev.releases, newRelease] }));
        return newRelease;
    }, []);

    const updateRelease = useCallback((id, updates) => {
        setData(prev => ({
            ...prev,
            releases: prev.releases.map(r => r.id === id ? { ...r, ...updates } : r)
        }));
    }, []);

    const deleteRelease = useCallback((id) => {
        setData(prev => ({
            ...prev,
            releases: prev.releases.filter(r => r.id !== id)
        }));
    }, []);

    // ============ ASSIGNMENTS ============
    const addAssignment = useCallback((assignment) => {
        const newAssignment = { id: uuidv4(), status: 'pending', ...assignment };
        setData(prev => ({ ...prev, assignments: [...prev.assignments, newAssignment] }));
        return newAssignment;
    }, []);

    const updateAssignment = useCallback((id, updates) => {
        setData(prev => ({
            ...prev,
            assignments: prev.assignments.map(a => a.id === id ? { ...a, ...updates } : a)
        }));
    }, []);

    const deleteAssignment = useCallback((id) => {
        setData(prev => ({
            ...prev,
            assignments: prev.assignments.filter(a => a.id !== id)
        }));
    }, []);

    // ============ MODULES ============
    const addModule = useCallback((module) => {
        const newModule = { id: uuidv4(), ...module };
        setData(prev => ({ ...prev, modules: [...prev.modules, newModule] }));
        return newModule;
    }, []);

    const updateModule = useCallback((id, updates) => {
        setData(prev => ({
            ...prev,
            modules: prev.modules.map(m => m.id === id ? { ...m, ...updates } : m)
        }));
    }, []);

    const deleteModule = useCallback((id) => {
        setData(prev => ({
            ...prev,
            modules: prev.modules.filter(m => m.id !== id),
            features: prev.features.map(f => f.module === id ? { ...f, module: null } : f),
            assignments: prev.assignments.filter(a => a.module !== id)
        }));
    }, []);

    // ============ APPS ============
    const addApp = useCallback((app) => {
        setData(prev => ({ ...prev, apps: [...prev.apps, app] }));
    }, []);

    const updateApp = useCallback((oldKey, newApp) => {
        setData(prev => {
            const newApps = prev.apps.map(a => a.key === oldKey ? newApp : a);
            // Update feature availability keys if app key changed
            let newFeatures = prev.features;
            if (oldKey !== newApp.key) {
                newFeatures = prev.features.map(f => {
                    const newAvailability = { ...f.availability };
                    const newEstimations = { ...f.estimations };
                    if (oldKey in newAvailability) {
                        newAvailability[newApp.key] = newAvailability[oldKey];
                        delete newAvailability[oldKey];
                    }
                    if (oldKey in newEstimations) {
                        newEstimations[newApp.key] = newEstimations[oldKey];
                        delete newEstimations[oldKey];
                    }
                    return { ...f, availability: newAvailability, estimations: newEstimations };
                });
            }
            return { ...prev, apps: newApps, features: newFeatures };
        });
    }, []);

    const deleteApp = useCallback((key) => {
        setData(prev => ({
            ...prev,
            apps: prev.apps.filter(a => a.key !== key),
            features: prev.features.map(f => {
                const newAvailability = { ...f.availability };
                const newEstimations = { ...f.estimations };
                delete newAvailability[key];
                delete newEstimations[key];
                return { ...f, availability: newAvailability, estimations: newEstimations };
            })
        }));
    }, []);

    // ============ DATA MANAGEMENT ============
    const exportData = useCallback(() => {
        return JSON.stringify(data, null, 2);
    }, [data]);

    const importData = useCallback((jsonData) => {
        const migrated = migrateData(jsonData);
        setData(migrated);
    }, []);

    const resetData = useCallback(() => {
        setData(INITIAL_DATA);
    }, []);

    // ============ COMPUTED VALUES ============
    const getModuleById = useCallback((id) => {
        return data.modules.find(m => m.id === id);
    }, [data.modules]);

    const getMemberById = useCallback((id) => {
        return data.members.find(m => m.id === id);
    }, [data.members]);

    const getFeatureById = useCallback((id) => {
        return data.features.find(f => f.id === id);
    }, [data.features]);

    const getFeatureStatusByFeatureId = useCallback((featureId) => {
        return data.featureStatus.find(s => s.featureId === featureId);
    }, [data.featureStatus]);

    const getAssignmentsByModule = useCallback((moduleId) => {
        return data.assignments.filter(a => a.module === moduleId);
    }, [data.assignments]);

    const getLeavesByMember = useCallback((memberId) => {
        return data.leaves.filter(l => l.memberId === memberId);
    }, [data.leaves]);

    const value = {
        // Data
        ...data,

        // Members
        addMember,
        updateMember,
        deleteMember,
        getMemberById,

        // Leaves
        addLeave,
        updateLeave,
        deleteLeave,
        getLeavesByMember,

        // Features
        addFeature,
        updateFeature,
        deleteFeature,
        getFeatureById,

        // Feature Status
        updateFeatureStatus,
        getFeatureStatusByFeatureId,

        // Releases
        addRelease,
        updateRelease,
        deleteRelease,

        // Assignments
        addAssignment,
        updateAssignment,
        deleteAssignment,
        getAssignmentsByModule,

        // Modules
        addModule,
        updateModule,
        deleteModule,
        getModuleById,

        // Apps
        addApp,
        updateApp,
        deleteApp,

        // Data Management
        exportData,
        importData,
        resetData,
    };

    return (
        <ProjectContext.Provider value={value}>
            {children}
        </ProjectContext.Provider>
    );
}

export function useProject() {
    const context = useContext(ProjectContext);
    if (!context) {
        throw new Error('useProject must be used within a ProjectProvider');
    }
    return context;
}
