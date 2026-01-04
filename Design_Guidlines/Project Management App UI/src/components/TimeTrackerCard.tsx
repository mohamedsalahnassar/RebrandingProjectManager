import { ArrowUpRight, Play, Pause } from 'lucide-react';

export function TimeTrackerCard() {
  const percentage = (2.35 / 8) * 100; // 29.375%
  const circumference = 2 * Math.PI * 64;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-[28px] p-7 shadow-md transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] border border-white/50">
      <div className="flex items-center justify-between mb-7">
        <h3 className="text-lg text-[#1a1a1a] font-medium">Time tracker</h3>
        <button className="p-2 hover:bg-gray-100 rounded-xl transition-all duration-300 hover:scale-110 hover:rotate-45">
          <ArrowUpRight className="w-4 h-4 text-gray-700" />
        </button>
      </div>

      <div className="flex items-center justify-center mb-9">
        <div className="relative w-40 h-40">
          {/* Background circle */}
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="64"
              stroke="#e8eaed"
              strokeWidth="7"
              fill="none"
            />
            <circle
              cx="80"
              cy="80"
              r="64"
              stroke="#f4d03f"
              strokeWidth="7"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
              style={{
                filter: 'drop-shadow(0 4px 8px rgba(244, 208, 63, 0.3))'
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-[32px] text-[#1a1a1a] mb-1 tracking-tight leading-none font-medium">02:35</div>
            <div className="text-xs text-gray-500">Work Time</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button className="p-3 hover:bg-gray-100 rounded-full transition-all duration-300 hover:scale-110 group">
          <Play className="w-4 h-4 text-gray-700 fill-gray-700 transition-transform group-hover:scale-125" />
        </button>
        <button className="p-3 hover:bg-gray-100 rounded-full transition-all duration-300 hover:scale-110 group">
          <Pause className="w-4 h-4 text-gray-700 fill-gray-700 transition-transform group-hover:scale-125" />
        </button>
        <button className="p-4 bg-[#2c2c2c] text-white rounded-full ml-2 transition-all duration-300 hover:scale-110 hover:bg-[#1a1a1a] shadow-lg hover:shadow-xl group">
          <div className="w-3.5 h-3.5 bg-white rounded-sm transition-transform group-hover:rotate-90 duration-300" />
        </button>
      </div>
    </div>
  );
}
