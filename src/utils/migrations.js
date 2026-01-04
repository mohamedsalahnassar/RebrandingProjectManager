// Data versioning and migration utilities
// Increment DATA_VERSION when making schema changes

export const DATA_VERSION = 5;
export const STORAGE_KEY = 'rebranding_project_manager_data';

// Default data structure
export const getDefaultData = () => ({
    version: DATA_VERSION,
    members: [
        { id: 'member-1', name: 'Ahmed Hassan', role: 'iOS Engineer', platform: 'ios' },
        { id: 'member-2', name: 'Sara Khan', role: 'iOS Engineer', platform: 'ios' },
        { id: 'member-3', name: 'Mohammed Ali', role: 'Android Engineer', platform: 'android' },
        { id: 'member-4', name: 'Fatima Noor', role: 'Android Engineer', platform: 'android' },
        { id: 'member-5', name: 'Omar Rashid', role: 'QA Engineer', platform: 'qa' },
    ],
    features: [
        { id: 'feature-1', name: 'Login & Authentication', description: 'User login with credentials', module: 'module-1', availability: { enbd_x: true, ei_plus: true, liv_x: true }, estimations: { enbd_x: 5, ei_plus: 3, liv_x: 3 } },
        { id: 'feature-2', name: 'Biometric Login', description: 'Face ID and Touch ID support', module: 'module-1', availability: { enbd_x: true, ei_plus: true, liv_x: false }, estimations: { enbd_x: 2, ei_plus: 2, liv_x: null } },
        { id: 'feature-3', name: 'Account Summary', description: 'View account balances and details', module: 'module-2', availability: { enbd_x: true, ei_plus: true, liv_x: true }, estimations: { enbd_x: 8, ei_plus: 5, liv_x: 5 } },
        { id: 'feature-4', name: 'Transaction History', description: 'View past transactions', module: 'module-2', availability: { enbd_x: true, ei_plus: false, liv_x: false }, estimations: { enbd_x: 10, ei_plus: null, liv_x: null } },
        { id: 'feature-5', name: 'Fund Transfer', description: 'Transfer money between accounts', module: 'module-3', availability: { enbd_x: true, ei_plus: true, liv_x: true }, estimations: { enbd_x: 15, ei_plus: 12, liv_x: 10 } },
    ],
    featureStatus: [
        { id: 'status-1', featureId: 'feature-1', status: 'in-progress', startDate: '2026-01-06', completedDate: null, notes: 'Working on UI migration' },
        { id: 'status-2', featureId: 'feature-3', status: 'pending', startDate: null, completedDate: null, notes: '' },
    ],
    releases: [
        { id: 'release-1', version: 'v2.0.0', uatStart: '2026-01-15', uatEnd: '2026-01-31', goLiveDate: '2026-02-15' },
        { id: 'release-2', version: 'v2.1.0', uatStart: '2026-02-15', uatEnd: '2026-02-28', goLiveDate: '2026-03-15' },
    ],
    assignments: [
        { id: 'assign-1', module: 'module-1', memberId: 'member-1', platform: 'ios', status: 'in-progress' },
        { id: 'assign-2', module: 'module-1', memberId: 'member-3', platform: 'android', status: 'in-progress' },
        { id: 'assign-3', module: 'module-2', memberId: 'member-2', platform: 'ios', status: 'pending' },
    ],
    modules: [
        { id: 'module-1', name: 'Authentication', icon: 'FiShield', color: '#3b82f6', designLink: '', startDate: '2026-01-06', endDate: '2026-01-25' },
        { id: 'module-2', name: 'Accounts', icon: 'FiCreditCard', color: '#10b981', designLink: '', startDate: '2026-01-20', endDate: '2026-02-10' },
        { id: 'module-3', name: 'Transfers', icon: 'FiSend', color: '#8b5cf6', designLink: '', startDate: '2026-02-01', endDate: '2026-02-20' },
        { id: 'module-4', name: 'Payments', icon: 'FiDollarSign', color: '#f59e0b', designLink: '', startDate: '2026-02-15', endDate: '2026-03-05' },
        { id: 'module-5', name: 'Cards', icon: 'FiCreditCard', color: '#ef4444', designLink: '', startDate: '2026-03-01', endDate: '2026-03-20' },
    ],
    apps: [
        { key: 'enbd_x', label: 'ENBD X' },
        { key: 'ei_plus', label: 'EI+' },
        { key: 'liv_x', label: 'LivX' },
    ],
});

// Migration functions - add new migrations here when changing schema
const migrations = {
    // Migration from v3 to v4
    3: (data) => {
        // Convert feature status to availability
        const features = (data.features || []).map(feature => {
            const availability = {};
            const oldStatus = feature.status || {};

            // Convert status to availability (any status except 'na' means enabled)
            Object.keys(oldStatus).forEach(appKey => {
                availability[appKey] = oldStatus[appKey] !== 'na';
            });

            return {
                id: feature.id,
                name: feature.name,
                description: feature.description || '',
                module: feature.module,
                availability,
            };
        });

        // Create featureStatus entries for features that were in progress
        const featureStatus = [];
        (data.features || []).forEach(feature => {
            const oldStatus = feature.status || {};
            const hasProgress = Object.values(oldStatus).some(s => s === 'dev' || s === 'testing' || s === 'done');

            if (hasProgress) {
                const allDone = Object.values(oldStatus).every(s => s === 'done' || s === 'na');
                const anyTesting = Object.values(oldStatus).some(s => s === 'testing');

                let status = 'pending';
                if (allDone) status = 'completed';
                else if (anyTesting) status = 'testing';
                else status = 'in-progress';

                featureStatus.push({
                    id: `status-${feature.id}`,
                    featureId: feature.id,
                    status,
                    startDate: null,
                    completedDate: allDone ? new Date().toISOString().split('T')[0] : null,
                    notes: '',
                });
            }
        });

        // Add dates to modules
        const modules = (data.modules || []).map((module, index) => ({
            ...module,
            startDate: module.startDate || new Date().toISOString().split('T')[0],
            endDate: module.endDate || new Date(Date.now() + (14 + index * 7) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        }));

        // Add platform to members
        const members = (data.members || []).map(member => {
            let platform = 'both';
            const role = (member.role || '').toLowerCase();
            if (role.includes('ios')) platform = 'ios';
            else if (role.includes('android')) platform = 'android';
            else if (role.includes('qa')) platform = 'qa';

            return { ...member, platform };
        });

        // Simplify assignments (remove dates, they come from modules now)
        const assignments = (data.assignments || []).map(a => ({
            id: a.id,
            module: a.module,
            memberId: a.memberId,
            platform: a.platform,
            status: a.status || 'pending',
        }));

        return {
            ...data,
            version: 4,
            members,
            features,
            featureStatus,
            releases: data.releases || [],
            assignments,
            modules,
            apps: data.apps || [],
        };
    },

    // Migration from v4 to v5 - Add estimations to features
    4: (data) => {
        const features = (data.features || []).map(feature => ({
            ...feature,
            estimations: feature.estimations || {},
        }));

        return {
            ...data,
            version: 5,
            features,
        };
    },
};

/**
 * Load data from localStorage with automatic migration
 */
export const loadData = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) {
            const defaultData = getDefaultData();
            saveData(defaultData);
            return defaultData;
        }

        let data = JSON.parse(stored);

        // Run migrations if needed
        if (data.version < DATA_VERSION) {
            data = migrateData(data);
            saveData(data);
        }

        // Ensure all required fields exist
        data = ensureDataIntegrity(data);

        return data;
    } catch (error) {
        console.error('Error loading data:', error);
        const defaultData = getDefaultData();
        saveData(defaultData);
        return defaultData;
    }
};

/**
 * Save data to localStorage
 */
export const saveData = (data) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving data:', error);
        return false;
    }
};

/**
 * Run all necessary migrations to bring data to current version
 */
export const migrateData = (data) => {
    let currentData = { ...data };

    // Run each migration in sequence
    for (let version = data.version; version < DATA_VERSION; version++) {
        if (migrations[version]) {
            console.log(`Migrating data from v${version} to v${version + 1}`);
            currentData = migrations[version](currentData);
        } else {
            // If no migration function exists, just bump the version
            currentData = { ...currentData, version: version + 1 };
        }
    }

    return currentData;
};

/**
 * Ensure all required fields exist in the data
 */
export const ensureDataIntegrity = (data) => {
    const defaults = getDefaultData();

    return {
        version: data.version || DATA_VERSION,
        members: Array.isArray(data.members) ? data.members : defaults.members,
        features: Array.isArray(data.features) ? data.features : defaults.features,
        featureStatus: Array.isArray(data.featureStatus) ? data.featureStatus : [],
        releases: Array.isArray(data.releases) ? data.releases : defaults.releases,
        assignments: Array.isArray(data.assignments) ? data.assignments : defaults.assignments,
        modules: Array.isArray(data.modules) ? data.modules : defaults.modules,
        apps: Array.isArray(data.apps) ? data.apps : defaults.apps,
    };
};

/**
 * Export data as JSON file
 */
export const exportData = () => {
    try {
        const data = loadData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rebranding-project-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return true;
    } catch (error) {
        console.error('Error exporting data:', error);
        return false;
    }
};

/**
 * Import data from JSON file
 */
export const importData = (jsonString) => {
    try {
        const data = JSON.parse(jsonString);

        // Validate basic structure
        if (!data.version || typeof data.version !== 'number') {
            throw new Error('Invalid data format: missing version');
        }

        // Run migrations if needed
        let migratedData = data;
        if (data.version < DATA_VERSION) {
            migratedData = migrateData(data);
        }

        // Ensure integrity
        migratedData = ensureDataIntegrity(migratedData);

        saveData(migratedData);
        return { success: true, data: migratedData };
    } catch (error) {
        console.error('Error importing data:', error);
        return { success: false, error: error.message };
    }
};

/**
 * Reset all data to defaults
 */
export const resetData = () => {
    const defaultData = getDefaultData();
    saveData(defaultData);
    return defaultData;
};
