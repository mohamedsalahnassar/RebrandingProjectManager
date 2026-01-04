import { Check } from 'lucide-react';

export function OnboardingCard() {
  const tasks = [
    { title: 'Interview', time: 'Sep 5, 08:30', completed: true },
    { title: 'Team Meeting', time: 'Sep 5, 10:00', completed: true },
    { title: 'Project Update', time: 'Sep 5, 14:00', completed: false },
    { title: 'Discuss UX Goals', time: 'Sep 5, 16:45', completed: false },
    { title: 'HR Policy Review', time: 'Sep 5, 16:45', completed: false },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-[28px] p-7 shadow-md transition-all duration-500 hover:shadow-2xl border border-white/50">
      <div className="flex items-center justify-between mb-7">
        <h3 className="text-lg text-[#1a1a1a] font-medium">Onboarding</h3>
        <span className="text-[28px] text-[#1a1a1a] font-medium tracking-tight">18%</span>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-[11px] text-gray-500 mb-2.5 px-1">
          <span>30%</span>
          <span>25%</span>
          <span>0%</span>
        </div>
        <div className="flex gap-1.5 h-10">
          <div className="flex-[30] bg-[#f4d03f] rounded-full flex items-center justify-center text-xs text-[#1a1a1a] font-medium shadow-md transition-all duration-300 hover:scale-[1.02]">
            Task
          </div>
          <div className="flex-[25] bg-[#2c2c2c] rounded-full shadow-md transition-all duration-300 hover:scale-[1.02]"></div>
          <div className="flex-[45] bg-gray-200 rounded-full shadow-sm transition-all duration-300 hover:scale-[1.02]"></div>
        </div>
      </div>

      {/* Task Card */}
      <div className="bg-[#2c2c2c] rounded-[24px] p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6 text-white">
          <span className="text-sm font-medium">Onboarding Task</span>
          <span className="text-[24px] font-medium tracking-tight">2/8</span>
        </div>

        <div className="space-y-3.5">
          {tasks.map((task, index) => (
            <div 
              key={index} 
              className="flex items-center gap-3 group cursor-pointer transition-all duration-300 hover:translate-x-1"
              style={{
                animation: `slideIn 0.3s ease-out ${index * 0.1}s both`
              }}
            >
              <button className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                task.completed 
                  ? 'bg-[#f4d03f] text-black shadow-lg scale-100 hover:scale-110' 
                  : 'bg-white/10 border border-white/20 hover:bg-white/20 hover:scale-110'
              }`}>
                {task.completed ? (
                  <Check className="w-4 h-4" strokeWidth={3} />
                ) : (
                  <span className="text-white text-xs font-medium">{index + 1}</span>
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className={`text-sm transition-all duration-300 ${task.completed ? 'text-white/90' : 'text-white'}`}>
                  {task.title}
                </div>
                <div className="text-gray-400 text-xs">{task.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
