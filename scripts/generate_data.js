import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { addDays, format, subDays } from 'date-fns';

const ENGINEERS = [
    // iOS Team (10)
    { name: 'Ahmed Hassan', role: 'iOS Lead', platform: 'iOS' },
    { name: 'Mohammed Nasser', role: 'Senior iOS Dev', platform: 'iOS' },
    { name: 'Omar Youssef', role: 'iOS Developer', platform: 'iOS' },
    { name: 'Ibrahim Ali', role: 'iOS Developer', platform: 'iOS' },
    { name: 'Youssef Kamal', role: 'iOS Developer', platform: 'iOS' },
    { name: 'Hassan Mahmoud', role: 'Senior iOS Dev', platform: 'iOS' },
    { name: 'Kareem Tarek', role: 'iOS Developer', platform: 'iOS' },
    { name: 'Mostafa Said', role: 'iOS Developer', platform: 'iOS' },
    { name: 'Amr Diab', role: 'iOS Developer', platform: 'iOS' },
    { name: 'Tamer Hosny', role: 'iOS Developer', platform: 'iOS' },

    // Android Team (10)
    { name: 'Sara Ali', role: 'Android Lead', platform: 'Android' },
    { name: 'Fatima Khan', role: 'Senior Android Dev', platform: 'Android' },
    { name: 'Mona Zaki', role: 'Android Developer', platform: 'Android' },
    { name: 'Layla Ahmed', role: 'Android Developer', platform: 'Android' },
    { name: 'Nour El Sherif', role: 'Android Developer', platform: 'Android' },
    { name: 'Hoda Ezzat', role: 'Senior Android Dev', platform: 'Android' },
    { name: 'Yasmine Sabri', role: 'Android Developer', platform: 'Android' },
    { name: 'Dina El Sherbiny', role: 'Android Developer', platform: 'Android' },
    { name: 'Menna Shalaby', role: 'Android Developer', platform: 'Android' },
    { name: 'Hend Sabry', role: 'Android Developer', platform: 'Android' }
];

const MODULES = [
    { name: 'Accounts', icon: '💳', color: '#4f46e5' },
    { name: 'Transfers', icon: '💸', color: '#10b981' },
    { name: 'Dashboard', icon: '📊', color: '#f59e0b' },
    { name: 'Cards', icon: '💳', color: '#8b5cf6' },
    { name: 'Payments', icon: '💵', color: '#ec4899' },
    { name: 'Loans', icon: '💰', color: '#ef4444' },
    { name: 'Insurance', icon: '🛡️', color: '#3b82f6' },
    { name: 'Investments', icon: '📈', color: '#6366f1' },
    { name: 'Profile', icon: '👤', color: '#14b8a6' },
    { name: 'Settings', icon: '⚙️', color: '#64748b' },
    { name: 'Notifications', icon: '🔔', color: '#f97316' },
    { name: 'Support', icon: '🎧', color: '#d946ef' }
];

const FEAT_NAMES = [
    'UI Update', 'API Integration', 'Unit Tests', 'Analytics', 'Error Handling',
    'Accessibility', 'Dark Mode Support', 'Localization', 'Performance Opt', 'Refactoring',
    'Validation', 'Animation', 'Caching', 'Security', 'Logging', 'Navigation'
];

function generateData() {
    const db = {
        members: [],
        leaves: [],
        features: [],
        featureStatus: [],
        releases: [],
        assignments: [],
        modules: [],
        apps: [
            { key: 'enbdx', label: 'ENBD X' },
            { key: 'eiplus', label: 'EI+' },
            { key: 'livx', label: 'LivX' }
        ]
    };

    // 1. Generate Members
    db.members = ENGINEERS.map(e => ({
        id: uuidv4(),
        ...e,
        email: `${e.name.toLowerCase().replace(' ', '.')}@enbd.com`
    }));

    // 2. Generate Modules (staggered over time)
    let currentDate = new Date('2025-01-01');
    db.modules = MODULES.map((m, i) => {
        const startDate = format(addDays(currentDate, i * 14), 'yyyy-MM-dd');
        const endDate = format(addDays(currentDate, (i * 14) + 45), 'yyyy-MM-dd');
        return {
            id: uuidv4(),
            ...m,
            designLink: null,
            startDate,
            endDate
        };
    });

    // 3. Generate Features (~500)
    db.modules.forEach(mod => {
        const featureCount = Math.floor(Math.random() * 20) + 30; // 30-50 features per module
        for (let i = 0; i < featureCount; i++) {
            const featName = `${mod.name} - ${FEAT_NAMES[i % FEAT_NAMES.length]} ${Math.ceil((i + 1) / FEAT_NAMES.length)}`;
            const featId = uuidv4();

            const feature = {
                id: featId,
                name: featName,
                description: `Implementation of ${featName}`,
                module: mod.id,
                availability: { enbdx: true, eiplus: Math.random() > 0.5, livx: Math.random() > 0.5 },
                estimations: { enbdx: Math.floor(Math.random() * 8) + 1, eiplus: null, livx: null }
            };
            db.features.push(feature);

            // Feature Status
            const statusOpts = ['pending', 'in-progress', 'completed', 'testing'];
            const status = statusOpts[Math.floor(Math.random() * statusOpts.length)];
            db.featureStatus.push({
                id: uuidv4(),
                featureId: featId,
                status,
                startDate: status !== 'pending' ? mod.startDate : null,
                completedDate: status === 'completed' ? mod.endDate : null,
                notes: ''
            });
        }
    });

    // 4. Generate Releases
    db.releases = [
        { id: uuidv4(), version: 'v1.5.0', uatStart: '2024-12-15', uatEnd: '2024-12-30', goLiveDate: '2025-01-05' },
        { id: uuidv4(), version: 'v2.0.0', uatStart: '2025-01-15', uatEnd: '2025-01-31', goLiveDate: '2025-02-10' },
        { id: uuidv4(), version: 'v2.1.0', uatStart: '2025-03-01', uatEnd: '2025-03-15', goLiveDate: '2025-03-25' },
        { id: uuidv4(), version: 'v2.2.0', uatStart: '2025-04-10', uatEnd: '2025-04-25', goLiveDate: '2025-05-05' }
    ];

    // 5. Generate Assignments (Randomly assign engineers)
    db.modules.forEach(mod => {
        // Assign 2-3 iOS
        const iosEngineers = db.members.filter(m => m.platform === 'iOS');
        const assignedIOS = iosEngineers.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 2) + 2);
        assignedIOS.forEach(m => {
            db.assignments.push({
                id: uuidv4(),
                module: mod.id,
                memberId: m.id,
                platform: 'iOS',
                status: 'active'
            });
        });

        // Assign 2-3 Android
        const androidEngineers = db.members.filter(m => m.platform === 'Android');
        const assignedAndroid = androidEngineers.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 2) + 2);
        assignedAndroid.forEach(m => {
            db.assignments.push({
                id: uuidv4(),
                module: mod.id,
                memberId: m.id,
                platform: 'Android',
                status: 'active'
            });
        });
    });

    // 6. Generate Leaves
    db.members.forEach(m => {
        if (Math.random() > 0.7) {
            const start = format(addDays(new Date('2025-01-01'), Math.floor(Math.random() * 90)), 'yyyy-MM-dd');
            db.leaves.push({
                id: uuidv4(),
                memberId: m.id,
                startDate: start,
                endDate: format(addDays(new Date(start), 3), 'yyyy-MM-dd'),
                reason: 'Annual Leave',
                type: 'annual'
            });
        }
    });

    fs.writeFileSync('db.json', JSON.stringify(db, null, 2));
    console.log('✅ Generated realistic db.json with 20 engineers, 12 modules, and ' + db.features.length + ' features.');
}

generateData();
