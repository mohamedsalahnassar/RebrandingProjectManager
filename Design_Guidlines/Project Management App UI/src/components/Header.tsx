import { Settings, Bell, User } from 'lucide-react';

interface HeaderProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export function Header({ activeTab = 'Dashboard', onTabChange }: HeaderProps) {
  const tabs = ['Dashboard', 'People', 'Hiring', 'Devices', 'Apps', 'Salary', 'Calendar', 'Reviews'];

  const handleTabClick = (tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  return (
    <header className="flex items-center justify-between mb-12">
      <div className="flex items-center gap-2 px-6 py-2.5 bg-white/80 backdrop-blur-sm rounded-full border border-gray-200/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02] duration-300">
        <span className="text-[17px] text-[#1a1a1a]">Crextio</span>
      </div>
      
      <nav className="flex items-center gap-1 bg-white/40 backdrop-blur-sm rounded-full p-1 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabClick(tab)}
            className={`px-5 py-2 rounded-full transition-all duration-300 text-[13px] ${
              activeTab === tab
                ? 'bg-[#2c2c2c] text-white shadow-md scale-[1.02]'
                : 'hover:bg-white/60 text-gray-800 hover:scale-[1.02]'
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button className="p-2.5 hover:bg-white/60 rounded-full transition-all duration-300 hover:scale-110">
          <Settings className="w-5 h-5 text-gray-700" />
        </button>
        <button className="p-2.5 hover:bg-white/60 rounded-full transition-all duration-300 hover:scale-110 relative">
          <Bell className="w-5 h-5 text-gray-700" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
        </button>
        <button className="p-2.5 hover:bg-white/60 rounded-full transition-all duration-300 hover:scale-110">
          <User className="w-5 h-5 text-gray-700" />
        </button>
      </div>
    </header>
  );
}
