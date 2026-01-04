import { ChevronDown, ChevronUp, MoreVertical } from 'lucide-react';

export function SidebarSection() {
  return (
    <div className="space-y-4">
      {/* Pension contributions */}
      <div className="bg-white/90 backdrop-blur-sm rounded-[20px] p-4 shadow-sm transition-all duration-300 hover:shadow-lg hover:scale-[1.02] border border-white/50">
        <button className="flex items-center justify-between w-full group">
          <span className="text-sm text-[#1a1a1a] font-medium">Pension contributions</span>
          <ChevronDown className="w-4 h-4 text-gray-600 transition-transform group-hover:translate-y-1 duration-300" />
        </button>
      </div>

      {/* Devices */}
      <div className="bg-white/90 backdrop-blur-sm rounded-[20px] p-4 shadow-sm transition-all duration-300 hover:shadow-lg border border-white/50">
        <button className="flex items-center justify-between w-full mb-4 group">
          <span className="text-sm text-[#1a1a1a] font-medium">Devices</span>
          <ChevronUp className="w-4 h-4 text-gray-600 transition-transform group-hover:translate-y-[-4px] duration-300" />
        </button>
        
        <div className="flex items-center gap-3 p-2 rounded-xl transition-all duration-300 hover:bg-gray-50 cursor-pointer group">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 rounded-xl flex-shrink-0 shadow-md transition-all duration-500 group-hover:scale-110 group-hover:rotate-6" />
          <div className="flex-1 min-w-0">
            <div className="text-sm text-[#1a1a1a] font-medium">MacBook Air</div>
            <div className="text-xs text-gray-500">Version M1</div>
          </div>
          <button className="p-1.5 hover:bg-gray-200 rounded-lg transition-all duration-300 hover:scale-110">
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Compensation Summary */}
      <div className="bg-white/90 backdrop-blur-sm rounded-[20px] p-4 shadow-sm transition-all duration-300 hover:shadow-lg hover:scale-[1.02] border border-white/50">
        <button className="flex items-center justify-between w-full group">
          <span className="text-sm text-[#1a1a1a] font-medium">Compensation Summary</span>
          <ChevronDown className="w-4 h-4 text-gray-600 transition-transform group-hover:translate-y-1 duration-300" />
        </button>
      </div>

      {/* Employee Benefits */}
      <div className="bg-white/90 backdrop-blur-sm rounded-[20px] p-4 shadow-sm transition-all duration-300 hover:shadow-lg hover:scale-[1.02] border border-white/50">
        <button className="flex items-center justify-between w-full group">
          <span className="text-sm text-[#1a1a1a] font-medium">Employee Benefits</span>
          <ChevronDown className="w-4 h-4 text-gray-600 transition-transform group-hover:translate-y-1 duration-300" />
        </button>
      </div>
    </div>
  );
}
