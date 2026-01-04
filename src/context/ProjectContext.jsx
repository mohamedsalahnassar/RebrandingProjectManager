import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
    membersAPI,
    leavesAPI,
    featuresAPI,
    featureStatusAPI,
    releasesAPI,
    assignmentsAPI,
    modulesAPI,
    appsAPI,
    loadAllData
} from '../services/api';

const ProjectContext = createContext(null);

export function useProject() {
    const context = useContext(ProjectContext);
    if (!context) {
        throw new Error('useProject must be used within a ProjectProvider');
    }
    return context;
}

export function ProjectProvider({ children }) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('darkMode');
        return saved ? JSON.parse(saved) : false;
    });

    // Data state
    const [members, setMembers] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [features, setFeatures] = useState([]);
    const [featureStatus, setFeatureStatus] = useState([]);
    const [releases, setReleases] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [modules, setModules] = useState([]);
    const [apps, setApps] = useState([]);

    // Load all data on mount
    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                const data = await loadAllData();
                setMembers(data.members);
                setLeaves(data.leaves);
                setFeatures(data.features);
                setFeatureStatus(data.featureStatus);
                setReleases(data.releases);
                setAssignments(data.assignments);
                setModules(data.modules);
                setApps(data.apps);
                setError(null);
            } catch (err) {
                console.error('Failed to load data:', err);
                setError('Failed to connect to server. Make sure JSON Server is running on port 3001.');
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // Dark mode toggle
    const toggleDarkMode = useCallback(() => {
        setDarkMode(prev => {
            const newValue = !prev;
            localStorage.setItem('darkMode', JSON.stringify(newValue));
            return newValue;
        });
    }, []);

    // Apply dark mode class to document
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    // =====================
    // MEMBERS CRUD
    // =====================
    const addMember = useCallback(async (memberData) => {
        const newMember = { id: uuidv4(), ...memberData };
        const created = await membersAPI.create(newMember);
        setMembers(prev => [...prev, created]);
        return created;
    }, []);

    const updateMember = useCallback(async (id, updates) => {
        const updated = await membersAPI.update(id, updates);
        setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updated } : m));
        return updated;
    }, []);

    const deleteMember = useCallback(async (id) => {
        await membersAPI.delete(id);
        setMembers(prev => prev.filter(m => m.id !== id));
        // Also delete related leaves and assignments
        const memberLeaves = leaves.filter(l => l.memberId === id);
        for (const leave of memberLeaves) {
            await leavesAPI.delete(leave.id);
        }
        setLeaves(prev => prev.filter(l => l.memberId !== id));
        const memberAssigns = assignments.filter(a => a.memberId === id);
        for (const assign of memberAssigns) {
            await assignmentsAPI.delete(assign.id);
        }
        setAssignments(prev => prev.filter(a => a.memberId !== id));
    }, [leaves, assignments]);

    // =====================
    // LEAVES CRUD
    // =====================
    const addLeave = useCallback(async (leaveData) => {
        const newLeave = { id: uuidv4(), ...leaveData };
        const created = await leavesAPI.create(newLeave);
        setLeaves(prev => [...prev, created]);
        return created;
    }, []);

    const updateLeave = useCallback(async (id, updates) => {
        const updated = await leavesAPI.update(id, updates);
        setLeaves(prev => prev.map(l => l.id === id ? { ...l, ...updated } : l));
        return updated;
    }, []);

    const deleteLeave = useCallback(async (id) => {
        await leavesAPI.delete(id);
        setLeaves(prev => prev.filter(l => l.id !== id));
    }, []);

    // =====================
    // FEATURES CRUD
    // =====================
    const addFeature = useCallback(async (featureData) => {
        const newFeature = { id: uuidv4(), ...featureData };
        const created = await featuresAPI.create(newFeature);
        setFeatures(prev => [...prev, created]);
        // Create initial status
        const newStatus = { id: uuidv4(), featureId: created.id, status: 'pending', startDate: null, completedDate: null, notes: '' };
        const createdStatus = await featureStatusAPI.create(newStatus);
        setFeatureStatus(prev => [...prev, createdStatus]);
        return created;
    }, []);

    const updateFeature = useCallback(async (id, updates) => {
        const updated = await featuresAPI.update(id, updates);
        setFeatures(prev => prev.map(f => f.id === id ? { ...f, ...updated } : f));
        return updated;
    }, []);

    const deleteFeature = useCallback(async (id) => {
        await featuresAPI.delete(id);
        setFeatures(prev => prev.filter(f => f.id !== id));
        // Delete related status
        const relatedStatus = featureStatus.find(fs => fs.featureId === id);
        if (relatedStatus) {
            await featureStatusAPI.delete(relatedStatus.id);
            setFeatureStatus(prev => prev.filter(fs => fs.featureId !== id));
        }
    }, [featureStatus]);

    // =====================
    // FEATURE STATUS CRUD
    // =====================
    const updateFeatureStatus = useCallback(async (featureId, updates) => {
        const existing = featureStatus.find(fs => fs.featureId === featureId);
        if (existing) {
            const updated = await featureStatusAPI.update(existing.id, updates);
            setFeatureStatus(prev => prev.map(fs => fs.featureId === featureId ? { ...fs, ...updated } : fs));
            return updated;
        }
        return null;
    }, [featureStatus]);

    // =====================
    // RELEASES CRUD
    // =====================
    const addRelease = useCallback(async (releaseData) => {
        const newRelease = { id: uuidv4(), ...releaseData };
        const created = await releasesAPI.create(newRelease);
        setReleases(prev => [...prev, created]);
        return created;
    }, []);

    const updateRelease = useCallback(async (id, updates) => {
        const updated = await releasesAPI.update(id, updates);
        setReleases(prev => prev.map(r => r.id === id ? { ...r, ...updated } : r));
        return updated;
    }, []);

    const deleteRelease = useCallback(async (id) => {
        await releasesAPI.delete(id);
        setReleases(prev => prev.filter(r => r.id !== id));
    }, []);

    // =====================
    // ASSIGNMENTS CRUD
    // =====================
    const addAssignment = useCallback(async (assignmentData) => {
        const newAssignment = { id: uuidv4(), ...assignmentData };
        const created = await assignmentsAPI.create(newAssignment);
        setAssignments(prev => [...prev, created]);
        return created;
    }, []);

    const updateAssignment = useCallback(async (id, updates) => {
        const updated = await assignmentsAPI.update(id, updates);
        setAssignments(prev => prev.map(a => a.id === id ? { ...a, ...updated } : a));
        return updated;
    }, []);

    const deleteAssignment = useCallback(async (id) => {
        await assignmentsAPI.delete(id);
        setAssignments(prev => prev.filter(a => a.id !== id));
    }, []);

    const getAssignmentsByModule = useCallback((moduleId) => {
        return assignments.filter(a => a.module === moduleId);
    }, [assignments]);

    // =====================
    // MODULES CRUD
    // =====================
    const addModule = useCallback(async (moduleData) => {
        const newModule = { id: uuidv4(), ...moduleData };
        const created = await modulesAPI.create(newModule);
        setModules(prev => [...prev, created]);
        return created;
    }, []);

    const updateModule = useCallback(async (id, updates) => {
        const updated = await modulesAPI.update(id, updates);
        setModules(prev => prev.map(m => m.id === id ? { ...m, ...updated } : m));
        return updated;
    }, []);

    const deleteModule = useCallback(async (id) => {
        await modulesAPI.delete(id);
        setModules(prev => prev.filter(m => m.id !== id));
    }, []);

    // =====================
    // APPS CRUD
    // =====================
    const addApp = useCallback(async (appData) => {
        const created = await appsAPI.create(appData);
        setApps(prev => [...prev, created]);
        return created;
    }, []);

    const updateApp = useCallback(async (key, updates) => {
        const updated = await appsAPI.update(key, updates);
        setApps(prev => prev.map(a => a.key === key ? { ...a, ...updated } : a));
        return updated;
    }, []);

    const deleteApp = useCallback(async (key) => {
        await appsAPI.delete(key);
        setApps(prev => prev.filter(a => a.key !== key));
    }, []);

    // =====================
    // UTILITY FUNCTIONS
    // =====================
    const getMemberById = useCallback((id) => members.find(m => m.id === id), [members]);
    const getModuleById = useCallback((id) => modules.find(m => m.id === id), [modules]);
    const getFeatureById = useCallback((id) => features.find(f => f.id === id), [features]);
    const getFeatureStatusByFeatureId = useCallback((featureId) => featureStatus.find(fs => fs.featureId === featureId), [featureStatus]);
    const getLeavesByMember = useCallback((memberId) => leaves.filter(l => l.memberId === memberId), [leaves]);

    const value = {
        // State
        loading,
        error,
        darkMode,
        toggleDarkMode,
        members,
        leaves,
        features,
        featureStatus,
        releases,
        assignments,
        modules,
        apps,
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
        getFeatureStatusByFeatureId,
        // Feature Status
        updateFeatureStatus,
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
    };

    return (
        <ProjectContext.Provider value={value}>
            {children}
        </ProjectContext.Provider>
    );
}
