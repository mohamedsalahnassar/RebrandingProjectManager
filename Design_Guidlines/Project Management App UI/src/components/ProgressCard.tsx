import { ArrowUpRight } from 'lucide-react';

export function ProgressCard() {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const heights = [55, 75, 65, 85, 95, 45, 35];

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-[28px] p-7 shadow-md transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] border border-white/50">
      <div className="flex items-center justify-between mb-7">
        <h3 className="text-lg text-[#1a1a1a] font-medium">Progress</h3>
        <button className="p-2 hover:bg-gray-100 rounded-xl transition-all duration-300 hover:scale-110 hover:rotate-45">
          <ArrowUpRight className="w-4 h-4 text-gray-700" />
        </button>
      </div>

      <div className="mb-10">
        <div className="text-[40px] mb-1 text-[#1a1a1a] tracking-tight leading-none">6.1h</div>
        <div className="text-xs text-gray-600 mb-0.5">Work Time</div>
        <div className="text-xs text-gray-500">This week</div>
      </div>

      <div className="relative">
        <div className="flex items-end justify-between gap-2.5 h-32 mb-3">
          {days.map((day, index) => (
            <div key={index} className="flex flex-col items-center flex-1 relative group">
              <div className="w-full flex items-end h-full">
                {index === 4 && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#f4d03f] px-3 py-1.5 rounded-full text-[11px] whitespace-nowrap text-[#1a1a1a] font-medium shadow-lg animate-bounce">
                    oh 22m
                  </div>
                )}
                <div 
                  className={`w-full rounded-full transition-all duration-500 group-hover:scale-110 ${
                    index === 4 ? 'bg-[#f4d03f] shadow-lg' : 'bg-[#2c2c2c] group-hover:bg-[#3c3c3c]'
                  }`}
                  style={{ 
                    height: `${heights[index]}%`,
                    animationDelay: `${index * 0.1}s`
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          {days.map((day, index) => (
            <span key={index} className="text-xs text-gray-500 flex-1 text-center">{day}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
