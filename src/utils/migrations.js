/**
 * Data migration utilities
 * Handles version upgrades for localStorage data
 */

const CURRENT_VERSION = 5;

/**
 * Migrate data from older versions to current version
 * @param {Object} data - Stored data
 * @returns {Object} Migrated data
 */
export function migrateData(data) {
    if (!data) return null;

    let version = data.version || 1;
    let migratedData = { ...data };

    // Version 1 -> 2: Add modules array
    if (version < 2) {
        migratedData.modules = migratedData.modules || [];
        version = 2;
    }

    // Version 2 -> 3: Add apps array
    if (version < 3) {
        migratedData.apps = migratedData.apps || [
            { key: 'enbd_x', label: 'ENBD X' },
            { key: 'ei_plus', label: 'EI+' },
            { key: 'liv_x', label: 'LivX' }
        ];
        version = 3;
    }

    // Version 3 -> 4: Add leaves array
    if (version < 4) {
        migratedData.leaves = migratedData.leaves || [];
        version = 4;
    }

    // Version 4 -> 5: Add estimations to features
    if (version < 5) {
        migratedData.features = (migratedData.features || []).map(feature => ({
            ...feature,
            estimations: feature.estimations || {}
        }));
        version = 5;
    }

    migratedData.version = CURRENT_VERSION;
    return migratedData;
}

/**
 * Validate imported data structure
 * @param {Object} data - Data to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateImportData(data) {
    const errors = [];

    if (!data || typeof data !== 'object') {
        return { valid: false, errors: ['Invalid data format'] };
    }

    // Check required arrays
    const requiredArrays = ['members', 'features', 'featureStatus', 'releases', 'assignments', 'modules', 'apps'];
    for (const key of requiredArrays) {
        if (!Array.isArray(data[key])) {
            errors.push(`Missing or invalid array: ${key}`);
        }
    }

    // Validate member references in assignments
    const memberIds = new Set((data.members || []).map(m => m.id));
    for (const assignment of (data.assignments || [])) {
        if (assignment.memberId && !memberIds.has(assignment.memberId)) {
            errors.push(`Assignment references unknown member: ${assignment.memberId}`);
        }
    }

    // Validate module references in features
    const moduleIds = new Set((data.modules || []).map(m => m.id));
    for (const feature of (data.features || [])) {
        if (feature.module && !moduleIds.has(feature.module)) {
            errors.push(`Feature "${feature.name}" references unknown module: ${feature.module}`);
        }
    }

    // Validate feature references in featureStatus
    const featureIds = new Set((data.features || []).map(f => f.id));
    for (const status of (data.featureStatus || [])) {
        if (status.featureId && !featureIds.has(status.featureId)) {
            errors.push(`Feature status references unknown feature: ${status.featureId}`);
        }
    }

    // Validate leaves
    if (data.leaves) {
        for (const leave of data.leaves) {
            if (leave.memberId && !memberIds.has(leave.memberId)) {
                errors.push(`Leave references unknown member: ${leave.memberId}`);
            }
        }
    }

    return { valid: errors.length === 0, errors };
}

/**
 * Get current data version
 * @returns {number}
 */
export function getCurrentVersion() {
    return CURRENT_VERSION;
}
