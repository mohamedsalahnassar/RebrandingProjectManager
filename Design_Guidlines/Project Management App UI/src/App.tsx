import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';

export default function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'calendar'>('dashboard');

  return (
    <>
      {currentView === 'dashboard' ? (
        <Dashboard onNavigateToCalendar={() => setCurrentView('calendar')} />
      ) : (
        <CalendarView onNavigateToDashboard={() => setCurrentView('dashboard')} />
      )}
    </>
  );
}