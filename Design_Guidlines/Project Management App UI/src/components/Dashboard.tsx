import { ProfileCard } from './ProfileCard';
import { ProgressCard } from './ProgressCard';
import { TimeTrackerCard } from './TimeTrackerCard';
import { OnboardingCard } from './OnboardingCard';
import { CalendarSection } from './CalendarSection';
import { SidebarSection } from './SidebarSection';
import { Header } from './Header';

interface DashboardProps {
  onNavigateToCalendar?: () => void;
}

export function Dashboard({ onNavigateToCalendar }: DashboardProps) {
  const handleTabChange = (tab: string) => {
    if (tab === 'Calendar' && onNavigateToCalendar) {
      onNavigateToCalendar();
    }
  };

  return (
    <div className="min-h-screen bg-[#a8adb5] p-6">
      <div className="max-w-[1440px] mx-auto bg-gradient-to-br from-[#f5f1e8] via-[#faf7f0] to-[#fef9e6] rounded-[40px] p-10 shadow-[0_20px_60px_rgba(0,0,0,0.15)] animate-fadeIn">
        {/* Header */}
        <Header activeTab="Dashboard" onTabChange={handleTabChange} />

        {/* Welcome Section */}
        <div className="mb-10 animate-slideDown">
          <h1 className="text-[40px] mb-10 text-[#1a1a1a] tracking-tight">Welcome in, Nixtio</h1>
          
          {/* Status Progress Bar */}
          <div className="mb-8">
            <div className="flex items-start mb-3">
              <div className="flex-1">
                <span className="text-xs text-gray-600 block mb-2 ml-4">Interviews</span>
              </div>
              <div className="flex-1">
                <span className="text-xs text-gray-600 block mb-2 ml-4">Hired</span>
              </div>
              <div className="flex-[3]">
                <span className="text-xs text-gray-600 block mb-2 ml-4">Project time</span>
              </div>
              <div className="flex-1">
                <span className="text-xs text-gray-600 block mb-2 ml-4">Output</span>
              </div>
            </div>
            
            <div className="flex items-center gap-0 h-11 rounded-full overflow-hidden shadow-sm">
              <div className="flex-1 bg-[#2c2c2c] text-white h-full flex items-center justify-center text-[13px] font-medium transition-all hover:scale-[1.02] duration-300">
                10%
              </div>
              <div className="flex-1 bg-[#f4d03f] text-[#1a1a1a] h-full flex items-center justify-center text-[13px] font-medium transition-all hover:scale-[1.02] duration-300">
                10%
              </div>
              <div className="flex-[3] h-full relative overflow-hidden" style={{ 
                backgroundImage: 'repeating-linear-gradient(45deg, #e8e9eb, #e8e9eb 12px, #d4d6d9 12px, #d4d6d9 24px)'
              }}>
                <div className="absolute inset-0 flex items-center justify-center text-[13px] text-gray-700 font-medium">
                  60%
                </div>
              </div>
              <div className="flex-1 bg-white border-2 border-gray-200 text-[#1a1a1a] h-full flex items-center justify-center text-[13px] font-medium transition-all hover:scale-[1.02] duration-300">
                10%
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-end gap-16">
            <div className="flex items-center gap-3 group cursor-pointer">
              <span className="text-3xl transition-transform group-hover:scale-110 duration-300">📊</span>
              <span className="text-[56px] text-[#1a1a1a] leading-none tracking-tight">78</span>
              <span className="text-sm text-gray-700 mt-auto mb-2">Employe</span>
            </div>
            <div className="flex items-center gap-3 group cursor-pointer">
              <span className="text-3xl transition-transform group-hover:scale-110 duration-300">👥</span>
              <span className="text-[56px] text-[#1a1a1a] leading-none tracking-tight">56</span>
              <span className="text-sm text-gray-700 mt-auto mb-2">Hirings</span>
            </div>
            <div className="flex items-center gap-3 group cursor-pointer">
              <span className="text-3xl transition-transform group-hover:scale-110 duration-300">📁</span>
              <span className="text-[56px] text-[#1a1a1a] leading-none tracking-tight">203</span>
              <span className="text-sm text-gray-700 mt-auto mb-2">Projects</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="col-span-3 space-y-5 animate-slideRight">
            <ProfileCard />
            <SidebarSection />
          </div>

          {/* Middle Column */}
          <div className="col-span-6 space-y-6 animate-slideUp" style={{ animationDelay: '0.1s' }}>
            <div className="grid grid-cols-2 gap-6">
              <ProgressCard />
              <TimeTrackerCard />
            </div>
            <CalendarSection />
          </div>

          {/* Right Column */}
          <div className="col-span-3 animate-slideLeft" style={{ animationDelay: '0.2s' }}>
            <OnboardingCard />
          </div>
        </div>
      </div>
    </div>
  );
}
