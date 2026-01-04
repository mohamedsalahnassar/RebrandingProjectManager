// Data versioning and migration utilities
// Increment DATA_VERSION when making schema changes

export const DATA_VERSION = 3;
export const STORAGE_KEY = 'rebranding_project_manager_data';

// Default data structure
export const getDefaultData = () => ({
    version: DATA_VERSION,
    members: [
        { id: 'member-1', name: 'Ahmed Hassan', role: 'iOS Engineer' },
        { id: 'member-2', name: 'Sara Khan', role: 'iOS Engineer' },
        { id: 'member-3', name: 'Mohammed Ali', role: 'Android Engineer' },
        { id: 'member-4', name: 'Fatima Noor', role: 'Android Engineer' },
        { id: 'member-5', name: 'Omar Rashid', role: 'QA Engineer' },
    ],
    features: [
        { id: 'feature-1', name: 'Login & Authentication', module: 'module-1', status: { enbd_x: 'done', ei_plus: 'testing', liv_x: 'dev' } },
        { id: 'feature-2', name: 'Biometric Login', module: 'module-1', status: { enbd_x: 'done', ei_plus: 'done', liv_x: 'pending' } },
        { id: 'feature-3', name: 'Account Summary', module: 'module-2', status: { enbd_x: 'testing', ei_plus: 'dev', liv_x: 'pending' } },
        { id: 'feature-4', name: 'Transaction History', module: 'module-2', status: { enbd_x: 'dev', ei_plus: 'pending', liv_x: 'na' } },
        { id: 'feature-5', name: 'Fund Transfer', module: 'module-3', status: { enbd_x: 'pending', ei_plus: 'pending', liv_x: 'pending' } },
    ],
    releases: [
        { id: 'release-1', version: 'v2.0.0', uatStart: '2026-01-15', uatEnd: '2026-01-31', goLiveDate: '2026-02-15' },
        { id: 'release-2', version: 'v2.1.0', uatStart: '2026-02-15', uatEnd: '2026-02-28', goLiveDate: '2026-03-15' },
    ],
    assignments: [
        { id: 'assign-1', module: 'module-1', memberId: 'member-1', startDate: '2026-01-06', dueDate: '2026-01-20', testDueDate: '2026-01-25', status: 'in-progress', platform: 'ios' },
        { id: 'assign-2', module: 'module-1', memberId: 'member-3', startDate: '2026-01-06', dueDate: '2026-01-22', testDueDate: '2026-01-27', status: 'in-progress', platform: 'android' },
        { id: 'assign-3', module: 'module-2', memberId: 'member-2', startDate: '2026-01-20', dueDate: '2026-02-05', testDueDate: '2026-02-10', status: 'pending', platform: 'ios' },
    ],
    modules: [
        { id: 'module-1', name: 'Authentication', icon: 'FiShield', color: '#3b82f6', designLink: '' },
        { id: 'module-2', name: 'Accounts', icon: 'FiCreditCard', color: '#10b981', designLink: '' },
        { id: 'module-3', name: 'Transfers', icon: 'FiSend', color: '#8b5cf6', designLink: '' },
        { id: 'module-4', name: 'Payments', icon: 'FiDollarSign', color: '#f59e0b', designLink: '' },
        { id: 'module-5', name: 'Cards', icon: 'FiCreditCard', color: '#ef4444', designLink: '' },
    ],
    apps: [
        { key: 'enbd_x', label: 'ENBD X' },
        { key: 'ei_plus', label: 'EI+' },
        { key: 'liv_x', label: 'LivX' },
    ],
});

// Migration functions - add new migrations here when changing schema
const migrations = {
    // Example migration from v1 to v2:
    // 1: (data) => {
    //   return { ...data, newField: 'default', version: 2 };
    // },
    // 2: (data) => {
    //   return { ...data, anotherField: [], version: 3 };
    // },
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
