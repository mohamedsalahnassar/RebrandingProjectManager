import React from 'react'
import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { loadData, saveData, resetData as resetStoredData, getDefaultData } from '../utils/migrations';
import { v4 as uuidv4 } from 'uuid';

// Action types
const ACTIONS = {
    SET_DATA: 'SET_DATA',
    RESET_DATA: 'RESET_DATA',
    // Members
    ADD_MEMBER: 'ADD_MEMBER',
    UPDATE_MEMBER: 'UPDATE_MEMBER',
    DELETE_MEMBER: 'DELETE_MEMBER',
    // Features
    ADD_FEATURE: 'ADD_FEATURE',
    UPDATE_FEATURE: 'UPDATE_FEATURE',
    DELETE_FEATURE: 'DELETE_FEATURE',
    UPDATE_FEATURE_AVAILABILITY: 'UPDATE_FEATURE_AVAILABILITY',
    UPDATE_FEATURE_ESTIMATION: 'UPDATE_FEATURE_ESTIMATION',
    // Feature Status
    ADD_FEATURE_STATUS: 'ADD_FEATURE_STATUS',
    UPDATE_FEATURE_STATUS: 'UPDATE_FEATURE_STATUS',
    DELETE_FEATURE_STATUS: 'DELETE_FEATURE_STATUS',
    // Releases
    ADD_RELEASE: 'ADD_RELEASE',
    UPDATE_RELEASE: 'UPDATE_RELEASE',
    DELETE_RELEASE: 'DELETE_RELEASE',
    // Assignments
    ADD_ASSIGNMENT: 'ADD_ASSIGNMENT',
    UPDATE_ASSIGNMENT: 'UPDATE_ASSIGNMENT',
    DELETE_ASSIGNMENT: 'DELETE_ASSIGNMENT',
    // Modules
    ADD_MODULE: 'ADD_MODULE',
    UPDATE_MODULE: 'UPDATE_MODULE',
    DELETE_MODULE: 'DELETE_MODULE',
    // Apps
    ADD_APP: 'ADD_APP',
    UPDATE_APP: 'UPDATE_APP',
    DELETE_APP: 'DELETE_APP',
};

// Reducer
function projectReducer(state, action) {
    switch (action.type) {
        case ACTIONS.SET_DATA:
            return { ...action.payload };

        case ACTIONS.RESET_DATA:
            return { ...getDefaultData() };

        // Members
        case ACTIONS.ADD_MEMBER:
            return {
                ...state,
                members: [...state.members, { id: uuidv4(), ...action.payload }],
            };

        case ACTIONS.UPDATE_MEMBER:
            return {
                ...state,
                members: state.members.map(m =>
                    m.id === action.payload.id ? { ...m, ...action.payload } : m
                ),
            };

        case ACTIONS.DELETE_MEMBER:
            return {
                ...state,
                members: state.members.filter(m => m.id !== action.payload),
                assignments: state.assignments.filter(a => a.memberId !== action.payload),
            };

        // Features
        case ACTIONS.ADD_FEATURE:
            return {
                ...state,
                features: [...state.features, { id: uuidv4(), ...action.payload }],
            };

        case ACTIONS.UPDATE_FEATURE:
            return {
                ...state,
                features: state.features.map(f =>
                    f.id === action.payload.id ? { ...f, ...action.payload } : f
                ),
            };

        case ACTIONS.DELETE_FEATURE:
            return {
                ...state,
                features: state.features.filter(f => f.id !== action.payload),
                featureStatus: state.featureStatus.filter(fs => fs.featureId !== action.payload),
            };

        case ACTIONS.UPDATE_FEATURE_AVAILABILITY:
            return {
                ...state,
                features: state.features.map(f =>
                    f.id === action.payload.featureId
                        ? { ...f, availability: { ...f.availability, [action.payload.appKey]: action.payload.enabled } }
                        : f
                ),
            };

        case ACTIONS.UPDATE_FEATURE_ESTIMATION:
            return {
                ...state,
                features: state.features.map(f =>
                    f.id === action.payload.featureId
                        ? {
                            ...f,
                            estimations: {
                                ...(f.estimations || {}),
                                [action.payload.appKey]: action.payload.value
                            }
                        }
                        : f
                ),
            };

        // Feature Status
        case ACTIONS.ADD_FEATURE_STATUS:
            return {
                ...state,
                featureStatus: [...state.featureStatus, { id: uuidv4(), ...action.payload }],
            };

        case ACTIONS.UPDATE_FEATURE_STATUS:
            return {
                ...state,
                featureStatus: state.featureStatus.map(fs =>
                    fs.id === action.payload.id ? { ...fs, ...action.payload } : fs
                ),
            };

        case ACTIONS.DELETE_FEATURE_STATUS:
            return {
                ...state,
                featureStatus: state.featureStatus.filter(fs => fs.id !== action.payload),
            };

        // Releases
        case ACTIONS.ADD_RELEASE:
            return {
                ...state,
                releases: [...state.releases, { id: uuidv4(), ...action.payload }],
            };

        case ACTIONS.UPDATE_RELEASE:
            return {
                ...state,
                releases: state.releases.map(r =>
                    r.id === action.payload.id ? { ...r, ...action.payload } : r
                ),
            };

        case ACTIONS.DELETE_RELEASE:
            return {
                ...state,
                releases: state.releases.filter(r => r.id !== action.payload),
            };

        // Assignments
        case ACTIONS.ADD_ASSIGNMENT:
            return {
                ...state,
                assignments: [...state.assignments, { id: uuidv4(), ...action.payload }],
            };

        case ACTIONS.UPDATE_ASSIGNMENT:
            return {
                ...state,
                assignments: state.assignments.map(a =>
                    a.id === action.payload.id ? { ...a, ...action.payload } : a
                ),
            };

        case ACTIONS.DELETE_ASSIGNMENT:
            return {
                ...state,
                assignments: state.assignments.filter(a => a.id !== action.payload),
            };

        // Modules
        case ACTIONS.ADD_MODULE:
            return {
                ...state,
                modules: [...state.modules, { id: uuidv4(), ...action.payload }],
            };

        case ACTIONS.UPDATE_MODULE:
            return {
                ...state,
                modules: state.modules.map(m =>
                    m.id === action.payload.id ? { ...m, ...action.payload } : m
                ),
            };

        case ACTIONS.DELETE_MODULE:
            return {
                ...state,
                modules: state.modules.filter(m => m.id !== action.payload),
                features: state.features.filter(f => f.module !== action.payload),
                assignments: state.assignments.filter(a => a.module !== action.payload),
            };

        // Apps
        case ACTIONS.ADD_APP:
            return {
                ...state,
                apps: [...state.apps, action.payload],
                features: state.features.map(f => ({
                    ...f,
                    availability: { ...f.availability, [action.payload.key]: false },
                })),
            };

        case ACTIONS.UPDATE_APP:
            return {
                ...state,
                apps: state.apps.map(a =>
                    a.key === action.payload.oldKey
                        ? { key: action.payload.key, label: action.payload.label }
                        : a
                ),
                features: action.payload.oldKey !== action.payload.key
                    ? state.features.map(f => {
                        const { [action.payload.oldKey]: oldValue, ...restAvailability } = f.availability;
                        return {
                            ...f,
                            availability: { ...restAvailability, [action.payload.key]: oldValue },
                        };
                    })
                    : state.features,
            };

        case ACTIONS.DELETE_APP:
            return {
                ...state,
                apps: state.apps.filter(a => a.key !== action.payload),
                features: state.features.map(f => {
                    const { [action.payload]: _, ...restAvailability } = f.availability;
                    return { ...f, availability: restAvailability };
                }),
            };

        default:
            return state;
    }
}

// Context
const ProjectContext = createContext(null);

// Provider
export function ProjectProvider({ children }) {
    const [state, dispatch] = useReducer(projectReducer, null, loadData);

    // Persist to localStorage on every state change
    useEffect(() => {
        if (state) {
            saveData(state);
        }
    }, [state]);

    // Action creators
    const actions = {
        // Data management
        setData: useCallback((data) => dispatch({ type: ACTIONS.SET_DATA, payload: data }), []),
        resetData: useCallback(() => {
            resetStoredData();
            dispatch({ type: ACTIONS.RESET_DATA });
        }, []),

        // Members
        addMember: useCallback((member) => dispatch({ type: ACTIONS.ADD_MEMBER, payload: member }), []),
        updateMember: useCallback((member) => dispatch({ type: ACTIONS.UPDATE_MEMBER, payload: member }), []),
        deleteMember: useCallback((id) => dispatch({ type: ACTIONS.DELETE_MEMBER, payload: id }), []),

        // Features
        addFeature: useCallback((feature) => dispatch({ type: ACTIONS.ADD_FEATURE, payload: feature }), []),
        updateFeature: useCallback((feature) => dispatch({ type: ACTIONS.UPDATE_FEATURE, payload: feature }), []),
        deleteFeature: useCallback((id) => dispatch({ type: ACTIONS.DELETE_FEATURE, payload: id }), []),
        updateFeatureAvailability: useCallback((featureId, appKey, enabled) =>
            dispatch({ type: ACTIONS.UPDATE_FEATURE_AVAILABILITY, payload: { featureId, appKey, enabled } }), []),
        updateFeatureEstimation: useCallback((featureId, appKey, value) =>
            dispatch({ type: ACTIONS.UPDATE_FEATURE_ESTIMATION, payload: { featureId, appKey, value } }), []),

        // Feature Status
        addFeatureStatus: useCallback((status) => dispatch({ type: ACTIONS.ADD_FEATURE_STATUS, payload: status }), []),
        updateFeatureStatus: useCallback((status) => dispatch({ type: ACTIONS.UPDATE_FEATURE_STATUS, payload: status }), []),
        deleteFeatureStatus: useCallback((id) => dispatch({ type: ACTIONS.DELETE_FEATURE_STATUS, payload: id }), []),

        // Releases
        addRelease: useCallback((release) => dispatch({ type: ACTIONS.ADD_RELEASE, payload: release }), []),
        updateRelease: useCallback((release) => dispatch({ type: ACTIONS.UPDATE_RELEASE, payload: release }), []),
        deleteRelease: useCallback((id) => dispatch({ type: ACTIONS.DELETE_RELEASE, payload: id }), []),

        // Assignments
        addAssignment: useCallback((assignment) => dispatch({ type: ACTIONS.ADD_ASSIGNMENT, payload: assignment }), []),
        updateAssignment: useCallback((assignment) => dispatch({ type: ACTIONS.UPDATE_ASSIGNMENT, payload: assignment }), []),
        deleteAssignment: useCallback((id) => dispatch({ type: ACTIONS.DELETE_ASSIGNMENT, payload: id }), []),

        // Modules
        addModule: useCallback((module) => dispatch({ type: ACTIONS.ADD_MODULE, payload: module }), []),
        updateModule: useCallback((module) => dispatch({ type: ACTIONS.UPDATE_MODULE, payload: module }), []),
        deleteModule: useCallback((id) => dispatch({ type: ACTIONS.DELETE_MODULE, payload: id }), []),

        // Apps
        addApp: useCallback((app) => dispatch({ type: ACTIONS.ADD_APP, payload: app }), []),
        updateApp: useCallback((oldKey, app) => dispatch({ type: ACTIONS.UPDATE_APP, payload: { oldKey, ...app } }), []),
        deleteApp: useCallback((key) => dispatch({ type: ACTIONS.DELETE_APP, payload: key }), []),
    };

    // Helper selectors
    const selectors = {
        // Get member by ID
        getMemberById: useCallback((id) => state.members.find(m => m.id === id), [state.members]),

        // Get module by ID
        getModuleById: useCallback((id) => state.modules.find(m => m.id === id), [state.modules]),

        // Get feature by ID
        getFeatureById: useCallback((id) => state.features.find(f => f.id === id), [state.features]),

        // Get features by module
        getFeaturesByModule: useCallback((moduleId) =>
            state.features.filter(f => f.module === moduleId), [state.features]),

        // Get assignments by member
        getAssignmentsByMember: useCallback((memberId) =>
            state.assignments.filter(a => a.memberId === memberId), [state.assignments]),

        // Get assignments by module
        getAssignmentsByModule: useCallback((moduleId) =>
            state.assignments.filter(a => a.module === moduleId), [state.assignments]),

        // Get feature status by feature ID
        getFeatureStatusByFeatureId: useCallback((featureId) =>
            state.featureStatus.find(fs => fs.featureId === featureId), [state.featureStatus]),

        // Check if member is available for a module's date range
        isMemberAvailableForModule: useCallback((memberId, moduleId, excludeAssignmentId = null) => {
            const module = state.modules.find(m => m.id === moduleId);
            if (!module || !module.startDate || !module.endDate) return 'available';

            const moduleStart = new Date(module.startDate);
            const moduleEnd = new Date(module.endDate);

            const memberAssignments = state.assignments.filter(a =>
                a.memberId === memberId &&
                a.id !== excludeAssignmentId
            );

            let conflictCount = 0;

            memberAssignments.forEach(a => {
                const assignedModule = state.modules.find(m => m.id === a.module);
                if (!assignedModule || !assignedModule.startDate || !assignedModule.endDate) return;

                const aStart = new Date(assignedModule.startDate);
                const aEnd = new Date(assignedModule.endDate);

                // Check for overlap
                if (moduleStart <= aEnd && moduleEnd >= aStart) {
                    conflictCount++;
                }
            });

            if (conflictCount === 0) return 'available';
            if (conflictCount >= 2) return 'busy';
            return 'partial';
        }, [state.assignments, state.modules]),

        // Get members by platform
        getMembersByPlatform: useCallback((platform) => {
            if (platform === 'ios') {
                return state.members.filter(m => m.platform === 'ios' || m.platform === 'both');
            }
            if (platform === 'android') {
                return state.members.filter(m => m.platform === 'android' || m.platform === 'both');
            }
            return state.members;
        }, [state.members]),

        // Get app by key
        getAppByKey: useCallback((key) => state.apps.find(a => a.key === key), [state.apps]),

        // Get member's conflicting assignments for a module
        getMemberConflicts: useCallback((memberId, moduleId) => {
            const module = state.modules.find(m => m.id === moduleId);
            if (!module || !module.startDate || !module.endDate) return [];

            const moduleStart = new Date(module.startDate);
            const moduleEnd = new Date(module.endDate);

            return state.assignments
                .filter(a => a.memberId === memberId)
                .map(a => {
                    const assignedModule = state.modules.find(m => m.id === a.module);
                    if (!assignedModule || !assignedModule.startDate || !assignedModule.endDate) return null;

                    const aStart = new Date(assignedModule.startDate);
                    const aEnd = new Date(assignedModule.endDate);

                    // Check for overlap
                    if (moduleStart <= aEnd && moduleEnd >= aStart) {
                        return {
                            moduleName: assignedModule.name,
                            moduleColor: assignedModule.color,
                            startDate: assignedModule.startDate,
                            endDate: assignedModule.endDate,
                        };
                    }
                    return null;
                })
                .filter(Boolean);
        }, [state.assignments, state.modules]),
    };

    // Computed statistics
    const stats = {
        // Total counts
        totalMembers: state.members.length,
        totalFeatures: state.features.length,
        totalModules: state.modules.length,
        totalReleases: state.releases.length,
        totalAssignments: state.assignments.length,

        // Feature status counts
        featureStatusCounts: state.featureStatus.reduce((acc, fs) => {
            acc[fs.status] = (acc[fs.status] || 0) + 1;
            return acc;
        }, {}),

        // Assignment statistics
        assignmentsByStatus: state.assignments.reduce((acc, a) => {
            acc[a.status] = (acc[a.status] || 0) + 1;
            return acc;
        }, {}),
    };

    return (
        <ProjectContext.Provider value={{ state, actions, selectors, stats }}>
            {children}
        </ProjectContext.Provider>
    );
}

// Hook
export function useProject() {
    const context = useContext(ProjectContext);
    if (!context) {
        throw new Error('useProject must be used within a ProjectProvider');
    }
    return context;
}

export default ProjectContext;
