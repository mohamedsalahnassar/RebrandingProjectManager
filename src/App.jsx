import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './modules/Dashboard/Dashboard';
import FeaturesCatalog from './modules/FeaturesCatalog/FeaturesCatalog';
import FeatureStatus from './modules/FeatureStatus/FeatureStatus';
import Assignments from './modules/Assignments/Assignments';
import TeamManager from './modules/TeamManager/TeamManager';
import ReleaseManager from './modules/ReleaseManager/ReleaseManager';
import Estimations from './modules/Estimations/Estimations';
import Settings from './modules/Settings/Settings';

function App() {
    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main-content">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/features" element={<FeaturesCatalog />} />
                    <Route path="/status" element={<FeatureStatus />} />
                    <Route path="/assignments" element={<Assignments />} />
                    <Route path="/team" element={<TeamManager />} />
                    <Route path="/releases" element={<ReleaseManager />} />
                    <Route path="/estimations" element={<Estimations />} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
