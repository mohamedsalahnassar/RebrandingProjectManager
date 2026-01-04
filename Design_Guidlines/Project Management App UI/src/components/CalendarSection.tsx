export function CalendarSection() {
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dates = [22, 23, 24, 25, 26, 27];
  
  const events = [
    { 
      time: '8:00 am', 
      title: 'Weekly Team Sync', 
      subtitle: 'Discuss progress on projects', 
      color: '#2c2c2c', 
      attendees: 3, 
      day: 1 
    },
    { 
      time: '10:00 am', 
      title: 'Onboarding Session', 
      subtitle: 'Introduction for new hires', 
      color: 'white', 
      attendees: 2, 
      day: 3 
    },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-[28px] p-7 shadow-md transition-all duration-500 hover:shadow-2xl border border-white/50">
      {/* Calendar Header */}
      <div className="flex items-center justify-center gap-20 mb-8">
        <button className="text-sm text-gray-400 hover:text-gray-700 transition-all duration-300 hover:scale-105">
          August
        </button>
        <h3 className="text-base text-[#1a1a1a] font-medium">September 2024</h3>
        <button className="text-sm text-gray-400 hover:text-gray-700 transition-all duration-300 hover:scale-105">
          October
        </button>
      </div>

      {/* Week Days */}
      <div className="grid grid-cols-6 gap-3 mb-7 pb-5 border-b border-gray-100">
        {weekDays.map((day, index) => (
          <div key={index} className="text-center group cursor-pointer">
            <div className="text-xs text-gray-500 mb-2 transition-colors group-hover:text-gray-700">{day}</div>
            <div className={`text-sm transition-all duration-300 ${
              index === 2 
                ? 'bg-[#2c2c2c] text-white rounded-xl py-2 shadow-md scale-105' 
                : 'text-gray-900 group-hover:bg-gray-100 rounded-xl py-2'
            }`}>
              {dates[index]}
            </div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {['8:00 am', '9:00 am', '10:00 am', '11:00 am'].map((time, index) => {
          const event = events.find(e => e.time === time);
          
          return (
            <div key={index} className="flex items-start gap-4">
              <div className="w-16 text-xs text-gray-500 pt-4 font-medium">{time}</div>
              {event ? (
                <div 
                  className={`flex-1 rounded-[20px] p-4 transition-all duration-300 hover:scale-[1.02] cursor-pointer ${
                    event.color === '#2c2c2c' 
                      ? 'bg-[#2c2c2c] text-white shadow-lg hover:shadow-2xl' 
                      : 'bg-white border-2 border-gray-200 text-gray-900 shadow-md hover:shadow-xl'
                  }`}
                  style={{
                    animation: `slideIn 0.4s ease-out ${index * 0.1}s both`
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-sm font-medium mb-1">{event.title}</div>
                      <div className={`text-xs ${event.color === '#2c2c2c' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {event.subtitle}
                      </div>
                    </div>
                    <div className="flex -space-x-2 ml-3">
                      {Array.from({ length: event.attendees || 0 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-7 h-7 rounded-full bg-gray-300 border-2 border-white overflow-hidden transition-all duration-300 hover:scale-125 hover:z-10 shadow-md"
                        >
                          <img
                            src={`https://i.pravatar.cc/150?img=${i + 20}`}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1"></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
