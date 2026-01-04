// API Service for JSON Server
const API_BASE = 'http://localhost:3001';

// Generic fetch helper
async function fetchAPI(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const response = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
        },
        ...options,
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

// Members
export const membersAPI = {
    getAll: () => fetchAPI('/members'),
    create: (member) => fetchAPI('/members', { method: 'POST', body: JSON.stringify(member) }),
    update: (id, data) => fetchAPI(`/members/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/members/${id}`, { method: 'DELETE' }),
};

// Leaves
export const leavesAPI = {
    getAll: () => fetchAPI('/leaves'),
    create: (leave) => fetchAPI('/leaves', { method: 'POST', body: JSON.stringify(leave) }),
    update: (id, data) => fetchAPI(`/leaves/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/leaves/${id}`, { method: 'DELETE' }),
};

// Features
export const featuresAPI = {
    getAll: () => fetchAPI('/features'),
    create: (feature) => fetchAPI('/features', { method: 'POST', body: JSON.stringify(feature) }),
    update: (id, data) => fetchAPI(`/features/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/features/${id}`, { method: 'DELETE' }),
};

// Feature Status
export const featureStatusAPI = {
    getAll: () => fetchAPI('/featureStatus'),
    create: (status) => fetchAPI('/featureStatus', { method: 'POST', body: JSON.stringify(status) }),
    update: (id, data) => fetchAPI(`/featureStatus/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/featureStatus/${id}`, { method: 'DELETE' }),
};

// Releases
export const releasesAPI = {
    getAll: () => fetchAPI('/releases'),
    create: (release) => fetchAPI('/releases', { method: 'POST', body: JSON.stringify(release) }),
    update: (id, data) => fetchAPI(`/releases/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/releases/${id}`, { method: 'DELETE' }),
};

// Assignments
export const assignmentsAPI = {
    getAll: () => fetchAPI('/assignments'),
    create: (assignment) => fetchAPI('/assignments', { method: 'POST', body: JSON.stringify(assignment) }),
    update: (id, data) => fetchAPI(`/assignments/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/assignments/${id}`, { method: 'DELETE' }),
};

// Modules
export const modulesAPI = {
    getAll: () => fetchAPI('/modules'),
    create: (module) => fetchAPI('/modules', { method: 'POST', body: JSON.stringify(module) }),
    update: (id, data) => fetchAPI(`/modules/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/modules/${id}`, { method: 'DELETE' }),
};

// Apps
export const appsAPI = {
    getAll: () => fetchAPI('/apps'),
    create: (app) => fetchAPI('/apps', { method: 'POST', body: JSON.stringify(app) }),
    update: (key, data) => fetchAPI(`/apps/${key}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (key) => fetchAPI(`/apps/${key}`, { method: 'DELETE' }),
};

// Load all data at once
export async function loadAllData() {
    const [members, leaves, features, featureStatus, releases, assignments, modules, apps] = await Promise.all([
        membersAPI.getAll(),
        leavesAPI.getAll(),
        featuresAPI.getAll(),
        featureStatusAPI.getAll(),
        releasesAPI.getAll(),
        assignmentsAPI.getAll(),
        modulesAPI.getAll(),
        appsAPI.getAll(),
    ]);

    return { members, leaves, features, featureStatus, releases, assignments, modules, apps };
}
