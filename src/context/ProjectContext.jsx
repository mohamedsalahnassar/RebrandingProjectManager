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
    UPDATE_FEATURE_STATUS: 'UPDATE_FEATURE_STATUS',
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
                // Also remove assignments for this member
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
            };

        case ACTIONS.UPDATE_FEATURE_STATUS:
            return {
                ...state,
                features: state.features.map(f =>
                    f.id === action.payload.featureId
                        ? { ...f, status: { ...f.status, [action.payload.appKey]: action.payload.status } }
                        : f
                ),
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
                // Also remove features and assignments for this module
                features: state.features.filter(f => f.module !== action.payload),
                assignments: state.assignments.filter(a => a.module !== action.payload),
            };

        // Apps
        case ACTIONS.ADD_APP:
            return {
                ...state,
                apps: [...state.apps, action.payload],
                // Initialize all features with 'pending' status for new app
                features: state.features.map(f => ({
                    ...f,
                    status: { ...f.status, [action.payload.key]: 'pending' },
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
                // Update feature status keys if app key changed
                features: action.payload.oldKey !== action.payload.key
                    ? state.features.map(f => {
                        const { [action.payload.oldKey]: oldStatus, ...restStatus } = f.status;
                        return {
                            ...f,
                            status: { ...restStatus, [action.payload.key]: oldStatus },
                        };
                    })
                    : state.features,
            };

        case ACTIONS.DELETE_APP:
            return {
                ...state,
                apps: state.apps.filter(a => a.key !== action.payload),
                // Remove app status from all features
                features: state.features.map(f => {
                    const { [action.payload]: _, ...restStatus } = f.status;
                    return { ...f, status: restStatus };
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
        updateFeatureStatus: useCallback((featureId, appKey, status) =>
            dispatch({ type: ACTIONS.UPDATE_FEATURE_STATUS, payload: { featureId, appKey, status } }), []),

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

        // Get features by module
        getFeaturesByModule: useCallback((moduleId) =>
            state.features.filter(f => f.module === moduleId), [state.features]),

        // Get assignments by member
        getAssignmentsByMember: useCallback((memberId) =>
            state.assignments.filter(a => a.memberId === memberId), [state.assignments]),

        // Get assignments by module
        getAssignmentsByModule: useCallback((moduleId) =>
            state.assignments.filter(a => a.module === moduleId), [state.assignments]),

        // Check if member is available for a date range
        isMemberAvailable: useCallback((memberId, startDate, endDate, excludeAssignmentId = null) => {
            const memberAssignments = state.assignments.filter(a =>
                a.memberId === memberId &&
                a.id !== excludeAssignmentId
            );

            const start = new Date(startDate);
            const end = new Date(endDate);

            return !memberAssignments.some(a => {
                const aStart = new Date(a.startDate);
                const aEnd = new Date(a.dueDate);
                // Check for overlap
                return start <= aEnd && end >= aStart;
            });
        }, [state.assignments]),

        // Get members by role
        getMembersByRole: useCallback((role) =>
            state.members.filter(m => m.role.toLowerCase().includes(role.toLowerCase())), [state.members]),

        // Get app by key
        getAppByKey: useCallback((key) => state.apps.find(a => a.key === key), [state.apps]),
    };

    // Computed statistics
    const stats = {
        // Total counts
        totalMembers: state.members.length,
        totalFeatures: state.features.length,
        totalModules: state.modules.length,
        totalReleases: state.releases.length,
        totalAssignments: state.assignments.length,

        // Assignment statistics
        assignmentsByStatus: state.assignments.reduce((acc, a) => {
            acc[a.status] = (acc[a.status] || 0) + 1;
            return acc;
        }, {}),

        // Feature completion statistics
        featureProgress: state.apps.reduce((acc, app) => {
            const statuses = state.features.map(f => f.status[app.key]).filter(Boolean);
            const done = statuses.filter(s => s === 'done').length;
            const total = statuses.filter(s => s !== 'na').length;
            acc[app.key] = total > 0 ? Math.round((done / total) * 100) : 0;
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
